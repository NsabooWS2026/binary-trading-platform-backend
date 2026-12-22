
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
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

// Security and middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Binary Trading Backend is running",
  });
});

// API routes
app.use("/api/exposure", exposureRoutes);

app.use("/api/investments", investmentRoutes);

app.use("/api/trading-rounds", tradingRoundRoutes);

app.use("/api/wallets", walletRoutes);

app.use("/api/wallet-transactions", walletTransactionRoutes);

// Engine 2
app.use("/api/market-data", marketDataRoutes);

app.use("/api/market-data/processed", processedMarketDataRoutes);

app.use("/api/predictions", predictionRoutes);

app.use("/api/prediction-history", predictionHistoryRoutes);

// Engine 3 – Candle Generation
app.use("/api/candles", candleRoutes);

app.use("/api/settlement", settlementRoutes);

module.exports = app;
