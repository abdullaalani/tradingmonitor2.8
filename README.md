# Trading Monitor v2.8

A real-time cryptocurrency trading signal monitor for Binance Spot market using the MA Reclaim Strategy.

## Features

- **MA Reclaim Strategy**: Detects when price LOW dips below 50 EMA and CLOSE reclaims above
- **Multi-Timeframe Support**: 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w
- **Configurable Settings**: Scan mode, coin count, MA type/period, R:R ratio
- **Telegram Alerts**: User-specific local storage for credentials
- **ATR-based Stop Loss**: Dynamic risk management
- **Top Gainers Scanner**: Scan top gainers or all coins on Binance

## Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Vercel will auto-detect Next.js and configure the build
4. Deploy!

### Region Configuration

The `vercel.json` file configures the deployment to use European regions (`bru1` - Brussels). This ensures Binance API access from Europe.

## Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## Environment Variables

No environment variables required. All configuration is done in the browser.

## Strategy Details

- **Entry**: Candle LOW < 50 EMA AND Candle CLOSE >= 50 EMA
- **Stop Loss**: Candle Low - (ATR × 0.5)
- **Take Profit**: Entry + (Risk × R:R Ratio)

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS
- shadcn/ui components
- Binance REST API

## License

MIT
