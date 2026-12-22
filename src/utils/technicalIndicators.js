

const calculateRSI = (candles, period = 14) => {
  if (
    !Array.isArray(candles) ||
    !Number.isInteger(period) ||
    period < 2 ||
    candles.length <= period
  ) {
    throw new Error(
      `At least ${period + 1} candles are required for RSI`
    );
  }

  const closes = candles.map((candle) => Number(candle.close));

  if (!closes.every((price) => Number.isFinite(price) && price > 0)) {
    throw new Error("Invalid closing prices for RSI calculation");
  }

  let averageGain = 0;
  let averageLoss = 0;

  // Calculate initial average gain and loss
  for (let i = 1; i <= period; i++) {
    const change = closes[i] - closes[i - 1];

    if (change > 0) {
      averageGain += change;
    } else {
      averageLoss += Math.abs(change);
    }
  }

  averageGain /= period;
  averageLoss /= period;

  // Wilder's smoothing
  for (let i = period + 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];

    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    averageGain =
      (averageGain * (period - 1) + gain) / period;

    averageLoss =
      (averageLoss * (period - 1) + loss) / period;
  }

  if (averageLoss === 0) {
    return averageGain === 0 ? 50 : 100;
  }

  const relativeStrength = averageGain / averageLoss;

  return Number(
    (100 - 100 / (1 + relativeStrength)).toFixed(2)
  );
};

const calculateEMA = (candles, period = 10) => {
  if (
    !Array.isArray(candles) ||
    !Number.isInteger(period) ||
    period < 1 ||
    candles.length < period
  ) {
    throw new Error(
      `At least ${period} candles are required for EMA`
    );
  }

  const closes = candles.map((candle) => Number(candle.close));

  if (!closes.every((price) => Number.isFinite(price) && price > 0)) {
    throw new Error("Invalid closing prices for EMA calculation");
  }

  const multiplier = 2 / (period + 1);

  // Initial EMA using SMA
  let ema =
    closes.slice(0, period).reduce((sum, price) => sum + price, 0) /
    period;

  // Apply exponential smoothing
  for (let i = period; i < closes.length; i++) {
    ema = (closes[i] - ema) * multiplier + ema;
  }

  return Number(ema.toFixed(8));
};

module.exports = {
  calculateRSI,
  calculateEMA,
};
