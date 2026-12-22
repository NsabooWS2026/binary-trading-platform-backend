
const { analyseCandles } = require("./predictionEngine");

const INTERVAL_IN_MS = {
  "1min": 60 * 1000,
  "3min": 3 * 60 * 1000,
  "5min": 5 * 60 * 1000,
  "15min": 15 * 60 * 1000,
  "30min": 30 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "4h": 4 * 60 * 60 * 1000,
  "1day": 24 * 60 * 60 * 1000,
};

const generateForecastCandles = (
  actualCandles,
  interval = "1min",
  forecastCount = 5
) => {
  if (!Array.isArray(actualCandles) || actualCandles.length < 15) {
    throw new Error("At least 15 actual candles are required");
  }

  if (!INTERVAL_IN_MS[interval]) {
    throw new Error("Unsupported candle interval");
  }

  if (
    !Number.isInteger(forecastCount) ||
    forecastCount < 1 ||
    forecastCount > 100
  ) {
    throw new Error("Forecast count must be between 1 and 100");
  }

  // Get prediction from Engine 2
  const result = analyseCandles(actualCandles);

  const direction = result.prediction.direction;
  const score = result.prediction.score;

  // Use the latest 10 actual candles
  const recentCandles = actualCandles.slice(-10);

  const averageBody =
    recentCandles.reduce((sum, candle) => sum + candle.body, 0) /
    recentCandles.length;

  const averageUpperWick =
    recentCandles.reduce((sum, candle) => sum + candle.upperWick, 0) /
    recentCandles.length;

  const averageLowerWick =
    recentCandles.reduce((sum, candle) => sum + candle.lowerWick, 0) /
    recentCandles.length;

  const movement =
    averageBody * (1 + Math.abs(score) * 0.1);

  const intervalMs = INTERVAL_IN_MS[interval];

  let previousClose = actualCandles[actualCandles.length - 1].close;
  let previousTimestamp =
    actualCandles[actualCandles.length - 1].timestamp;

  const forecastCandles = [];

  for (let i = 0; i < forecastCount; i++) {
    const open = previousClose;

    let close = open;

    if (direction === "UP") {
      close = open + movement;
    } else if (direction === "DOWN") {
      close = open - movement;
    }

    if (close <= 0) {
      throw new Error("Generated candle price must remain positive");
    }

    const high =
      Math.max(open, close) + averageUpperWick;

    const low =
      Math.min(open, close) - averageLowerWick;

    if (low <= 0) {
      throw new Error("Generated candle low must remain positive");
    }

    const timestamp = previousTimestamp + intervalMs;

    const candle = {
      datetime: new Date(timestamp).toISOString(),
      timestamp,
      open,
      high,
      low,
      close,
      body: Math.abs(close - open),
      upperWick: high - Math.max(open, close),
      lowerWick: Math.min(open, close) - low,
      direction:
        close > open ? "UP" : close < open ? "DOWN" : "DOJI",
      type: "SIMULATED_FORECAST",
    };

    forecastCandles.push(candle);

    previousClose = close;
    previousTimestamp = timestamp;
  }

  return {
    engine: "ENGINE_3",
    candleType: "SIMULATED_FORECAST",
    interval,
    prediction: {
      direction,
      score,
    },
    forecastCount: forecastCandles.length,
    candles: forecastCandles,
  };
};

module.exports = {
  generateForecastCandles,
};
