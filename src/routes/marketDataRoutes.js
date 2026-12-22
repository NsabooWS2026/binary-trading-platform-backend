
const express = require("express");

const {
  getMarketCandles,
} = require("../controllers/marketDataController");

const router = express.Router();

// Fetch market candles
router.get("/candles", getMarketCandles);

module.exports = router;
