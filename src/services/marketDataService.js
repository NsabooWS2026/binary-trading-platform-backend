

const axios = require("axios");
const { processCandles } = require("../utils/candleProcessor");

const TWELVE_DATA_BASE_URL = "https://api.twelvedata.com";

const fetchMarketCandles = async (
  symbol,
  interval = "1min",
  outputsize = 10
) => {
  try {
    if (!process.env.TWELVE_DATA_API_KEY) {
      throw new Error("Twelve Data API key is missing");
    }

    if (typeof symbol !== "string" || !symbol.trim()) {
      throw new Error("A valid market symbol is required");
    }

    const allowedIntervals = [
      "1min",
      "3min",
      "5min",
      "15min",
      "30min",
      "1h",
      "4h",
      "1day",
    ];

    if (!allowedIntervals.includes(interval)) {
      throw new Error("Unsupported candle interval");
    }

    if (
      !Number.isInteger(outputsize) ||
      outputsize < 1 ||
      outputsize > 5000
    ) {
      throw new Error("Output size must be between 1 and 5000");
    }

    const response = await axios.get(
      `${TWELVE_DATA_BASE_URL}/time_series`,
      {
        params: {
  symbol: symbol.trim(),
  interval,
  outputsize,
  timezone: "UTC",
  apikey: process.env.TWELVE_DATA_API_KEY,
  format: "JSON",
},
        timeout: 15000,
      }
    );

    if (response.data.status === "error") {
      throw new Error(
        response.data.message || "Twelve Data API error"
      );
    }

    if (!Array.isArray(response.data.values)) {
      throw new Error("Invalid candle data received from Twelve Data");
    }

    const rawCandles = response.data.values.map((item) => ({
      datetime: item.datetime,
      open: Number(item.open),
      high: Number(item.high),
      low: Number(item.low),
      close: Number(item.close),
    }));

    const processedCandles = processCandles(rawCandles);

    return {
      symbol: symbol.trim().toUpperCase(),
      interval,
      count: processedCandles.length,
      candles: processedCandles,
    };
  } catch (error) {
    throw new Error(`Market data fetch failed: ${error.message}`);
  }
};

module.exports = {
  fetchMarketCandles,
};
