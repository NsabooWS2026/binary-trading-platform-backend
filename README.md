# Binary Trading Platform Backend

A backend system for a Binary Trading Platform built using Node.js, Express.js and MongoDB.

The project consists of three main engines that work together to process platform exposure, market data and simulated forecast candles.

## Core Engines

### Engine 1 – Platform Exposure Engine
- Calculates total BUY and SELL investments.
- Calculates potential payouts using an 80% payout rate.
- Calculates the platform's net position under both possible outcomes.
- Calculates the difference between BUY and SELL exposure.
- Processes active investments for each asset.

### Engine 2 – Market Data Processing Engine
- Fetches actual market OHLC data using Twelve Data API.
- Validates and processes market candles.
- Calculates candle body, upper wick, lower wick and direction.
- Calculates technical indicators including RSI and EMA.
- Generates rule-based market predictions.
- Receives exposure information from Engine 1 separately from actual market prices.

### Engine 3 – Candle Generation Engine
- Uses processed market data and prediction results.
- Generates simulated forecast candles.
- Provides Open, High, Low and Close values.
- Clearly identifies generated candles as `SIMULATED_FORECAST`.

**Note:** Forecast candles are simulated projections. They are not actual market prices or guaranteed predictions and must remain separate from genuine market data.

## Additional Features

- Wallet management
- Wallet transactions
- Investment creation and activation
- Trading round management
- Market data processing
- Prediction history
- Backtesting
- Trading round settlement using actual market data

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Axios
- Twelve Data API
- Helmet
- CORS
- dotenv

## Project Structure

```text
binary-trading-platform-backend/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── engines/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── demoBinaryTrading.js
├── demoEngine1.js
├── demoEngine2And3.js
├── testBacktesting.js
├── testCandleEngine.js
├── testExposure.js
├── testMarketData.js
├── testMarketSettlement.js
├── testPrediction.js
├── checkMarketTimestamps.js
│
├── .env.example
├── .gitignore
├── package.json
└── package-lock.json
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/NsabooWS2026/binary-trading-platform-backend.git
```

### 2. Navigate to the project

```bash
cd binary-trading-platform-backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure your MongoDB connection string and Twelve Data API key in `.env`.

Never upload your actual `.env` file or API credentials to GitHub.

### 5. Start the backend

Development mode:

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

Default server port: `5000`

Health check:

```text
GET http://localhost:5000/health
```

## API Endpoints

Base URL:

```text
http://localhost:5000
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/exposure/:asset` | Calculate asset exposure |
| POST | `/api/investments` | Create investment |
| GET | `/api/investments` | Retrieve investments |
| POST | `/api/trading-rounds` | Create trading round |
| GET | `/api/trading-rounds` | Retrieve trading rounds |
| POST | `/api/wallets` | Create wallet |
| GET | `/api/wallets/:userId` | Retrieve wallet |
| POST | `/api/wallets/test-fund` | Development test funding |
| GET | `/api/wallet-transactions/:userId` | Retrieve wallet transactions |
| GET | `/api/market-data/candles` | Retrieve actual market candles |
| GET | `/api/market-data/processed` | Retrieve processed market data |
| GET | `/api/predictions` | Generate market prediction |
| GET | `/api/prediction-history` | Retrieve prediction history |
| GET | `/api/candles/forecast` | Generate simulated forecast candles |
| POST | `/api/settlement/:roundId/settle` | Settle an ended trading round |

### Market Data Parameters

Market data endpoints accept:

- `symbol`
- `interval`
- `outputsize`

Supported market-data intervals include `1min`, `3min`, `5min`, `15min`, `30min`, `1h`, `4h` and `1day`.

### Forecast Candle Parameters

`GET /api/candles/forecast`

- `symbol` – market symbol, default `XAU/USD`
- `interval` – candle interval, default `1min`
- `outputsize` – actual candles to process, default `20`
- `count` – number of simulated forecast candles, default `5`

### Important Integration Notes

- Investment amounts and wallet balances are stored in paise.
- Trading-round timeframes use values such as `1m`, `5m` and `15m`; market-data intervals use values such as `1min`, `5min` and `15min`.
- The frontend should display actual candles separately from simulated forecast candles.
- The current backend does not yet implement authentication and authorization middleware.
- Test wallet funding is intended only for isolated development testing.
- Settlement and financial operations require additional access controls and production safeguards before real-money use.

## Demo and Testing

The repository contains scripts for testing the engines and the complete demo flow.

The two-user demo exercises:

1. Demo wallet creation.
2. Trading round creation.
3. BUY and SELL investment placement.
4. Engine 1 exposure calculation.
5. Engine 2 market-data processing.
6. Engine 3 simulated forecast generation.
7. Settlement using actual market data.
8. Final wallet balance verification.

Run the end-to-end demo only against an isolated development database after reviewing its safety checks. It creates database records that are not automatically cleaned up.

## Future Integration

The next development stage is frontend-backend integration, connecting the frontend trading interface, charts, wallet, investment flow and settlement screens to these backend APIs.

## License

No open-source license has been specified yet.
