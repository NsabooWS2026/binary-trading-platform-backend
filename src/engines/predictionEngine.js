


const {
  calculateRSI,
  calculateEMA,
} = require("../utils/technicalIndicators");

const analyseCandles = (candles) => {
  if (!Array.isArray(candles) || candles.length < 15) {
    throw new Error("At least 15 candles are required for prediction");
  }

  // Analyse the latest 10 candles
  const recentCandles = candles.slice(-10);

  let upCandles = 0;
  let downCandles = 0;
  let dojiCandles = 0;

  let totalBody = 0;
  let totalUpperWick = 0;
  let totalLowerWick = 0;

  recentCandles.forEach((candle) => {
    if (candle.direction === "UP") upCandles++;
    else if (candle.direction === "DOWN") downCandles++;
    else dojiCandles++;

    totalBody += candle.body;
    totalUpperWick += candle.upperWick;
    totalLowerWick += candle.lowerWick;
  });

  // Momentum analysis
  let consecutiveDirection = recentCandles[0].direction;
  let consecutiveCount = 1;

  for (let i = 1; i < recentCandles.length; i++) {
    if (
      recentCandles[i].direction === consecutiveDirection &&
      consecutiveDirection !== "DOJI"
    ) {
      consecutiveCount++;
    } else {
      consecutiveDirection = recentCandles[i].direction;
      consecutiveCount = 1;
    }
  }

  // Technical indicators
  const rsi = calculateRSI(candles, 14);
  const ema = calculateEMA(candles, 10);
  const latestClose = candles[candles.length - 1].close;

  // Prediction scoring
  let score = 0;

  // Candle direction
  if (upCandles > downCandles) score += 2;
  else if (downCandles > upCandles) score -= 2;

  // Wick rejection
  if (totalLowerWick > totalUpperWick) score += 1;
  else if (totalUpperWick > totalLowerWick) score -= 1;

  // Consecutive candle momentum
  if (consecutiveDirection === "UP" && consecutiveCount >= 3) {
    score += 2;
  } else if (consecutiveDirection === "DOWN" && consecutiveCount >= 3) {
    score -= 2;
  }

  // RSI
  if (rsi > 55) score += 1;
  else if (rsi < 45) score -= 1;

  // EMA trend
  if (latestClose > ema) score += 2;
  else if (latestClose < ema) score -= 2;

  // Final prediction
  let direction = "NEUTRAL";

  if (score >= 3) {
    direction = "UP";
  } else if (score <= -3) {
    direction = "DOWN";
  }

  return {
    analysis: {
      candleCount: recentCandles.length,
      upCandles,
      downCandles,
      dojiCandles,
      averageBody: totalBody / 10,
      averageUpperWick: totalUpperWick / 10,
      averageLowerWick: totalLowerWick / 10,
      momentum: {
        direction: consecutiveDirection,
        consecutiveCount,
      },
    },

    indicators: {
      rsi,
      ema,
      latestClose,
    },

    prediction: {
      score,
      direction,
    },
  };
};

module.exports = {
  analyseCandles,
};
