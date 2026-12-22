const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const investmentRoutes = require("./routes/investmentRoutes");
const tradingRoundRoutes = require("./routes/tradingRoundRoutes");
const walletRoutes = require("./routes/walletRoutes");
const walletTransactionRoutes = require("./routes/walletTransactionRoutes");
const marketDataRoutes = require("./routes/marketDataRoutes");
const processedMarketDataRoutes = require("./routes/processedMarketDataRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const predictionHistoryRoutes = require("./routes/predictionHistoryRoutes");
const candleRoutes = require("./routes/candleRoutes");
const settlementRoutes = require("./routes/settlementRoutes");
const exposureRoutes = require("./routes/exposureRoutes");

const app = express();

// Load Swagger documentation
const swaggerDocument = YAML.load(
  path.join(__dirname, "../swagger.yaml")
);

// Middleware
app.use(cors());

// Swagger UI
// Mounted before Helmet to avoid its default CSP blocking Swagger UI.
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);

// Security and body parsing
app.use(helmet());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Binary Trading Backend is running",
  });
});

// Engine 1 - Platform Exposure
app.use("/api/exposure", exposureRoutes);

// Investments
app.use("/api/investments", investmentRoutes);

// Trading Rounds
app.use("/api/trading-rounds", tradingRoundRoutes);

// Wallets
app.use("/api/wallets", walletRoutes);

// Wallet Transactions
app.use("/api/wallet-transactions", walletTransactionRoutes);

// Engine 2 - Market Data Processing
app.use("/api/market-data", marketDataRoutes);
app.use("/api/market-data/processed", processedMarketDataRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/prediction-history", predictionHistoryRoutes);

// Engine 3 - Candle Generation
app.use("/api/candles", candleRoutes);

// Trading Settlement
app.use("/api/settlement", settlementRoutes);

module.exports = app;





