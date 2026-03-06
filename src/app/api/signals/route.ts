import { NextResponse } from 'next/server';
import { MASignal, DEFAULT_CONFIG, StrategyConfig, scanForSignals, detectMAReclaimSignal } from '@/lib/strategy';
import { getTopGainers, getKlines, get24HTickers, getExchangeInfo } from '@/lib/binance';

// Cache for signals per timeframe + config
interface SignalsCache {
  [key: string]: {
    signals: MASignal[];
    timestamp: number;
  };
}

const signalsCache: SignalsCache = {};
const CACHE_TTL = 300000; // 5 minutes

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const timeframe = searchParams.get('timeframe') || '5m';
    const riskReward = parseFloat(searchParams.get('riskReward') || '2.0');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    // Scan parameters
    const scanMode = searchParams.get('scanMode') || 'gainers';
    const scanCount = parseInt(searchParams.get('scanCount') || '20');
    const maType = (searchParams.get('maType') || 'EMA') as 'EMA' | 'SMA';
    const maPeriod = parseInt(searchParams.get('maPeriod') || '50');

    const config: StrategyConfig = {
      ...DEFAULT_CONFIG,
      riskRewardRatio: riskReward,
      maType,
      maPeriod,
    };

    // Valid timeframes - expanded list
    const validTimeframes = ['1m', '5m', '15m', '30m', '1h', '4h', '1d', '1w'];
    const tf = validTimeframes.includes(timeframe) ? timeframe : '5m';

    // If specific symbol requested
    if (symbol) {
      const klines = await getKlines(symbol, tf, 100);
      
      if (klines.length < config.maPeriod + 1) {
        return NextResponse.json({
          success: true,
          data: null,
          message: 'Not enough data for analysis',
        });
      }
      
      const signal = detectMAReclaimSignal(symbol, klines, tf, config);
      
      return NextResponse.json({
        success: true,
        data: signal ? [signal] : [],
        timeframe: tf,
        timestamp: Date.now(),
        config: { maType, maPeriod },
      });
    }

    // Check cache with config in key
    const cacheKey = `${tf}-${scanMode}-${scanCount}-${maType}-${maPeriod}`;
    const now = Date.now();
    
    if (signalsCache[cacheKey] && (now - signalsCache[cacheKey].timestamp) < CACHE_TTL) {
      return NextResponse.json({
        success: true,
        data: signalsCache[cacheKey].signals.slice(0, limit),
        cached: true,
        timeframe: tf,
        timestamp: signalsCache[cacheKey].timestamp,
        config: { maType, maPeriod },
      });
    }

    // Get symbols to scan based on mode
    let symbols: string[] = [];
    
    if (scanMode === 'all') {
      // Get all valid USDT trading pairs
      const exchangeInfo = await getExchangeInfo();
      const tickers = await get24HTickers();
      
      // Filter to only actively trading symbols with minimum volume
      const validSymbols = new Set(exchangeInfo.map(s => s.symbol));
      symbols = tickers
        .filter(t => {
          if (!validSymbols.has(t.symbol)) return false;
          if (parseFloat(t.quoteVolume) < 100000) return false; // Min $100k volume
          return true;
        })
        .slice(0, scanCount)
        .map(t => t.symbol);
    } else {
      // Get top gainers
      const gainers = await getTopGainers(scanCount);
      symbols = gainers.map(g => g.symbol);
    }

    // Scan for MA Reclaim signals
    const signals = await scanForSignals(symbols, tf, config);

    // Sort by confidence
    signals.sort((a, b) => b.confidence - a.confidence);

    // Store in cache
    signalsCache[cacheKey] = {
      signals,
      timestamp: now,
    };

    return NextResponse.json({
      success: true,
      data: signals.slice(0, limit),
      cached: false,
      timeframe: tf,
      timestamp: now,
      scannedSymbols: symbols.length,
      config: { maType, maPeriod },
    });
  } catch (error) {
    console.error('Error generating signals:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate signals' },
      { status: 500 }
    );
  }
}
