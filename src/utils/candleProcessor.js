
const processCandles = (candles) => {
  if (!Array.isArray(candles) || candles.length === 0) {
    throw new Error("No candle data available for processing");
  }

  const timestamps = new Set();

  const processedCandles = candles.map((candle) => {
    const open = Number(candle.open);
    const high = Number(candle.high);
    const low = Number(candle.low);
    const close = Number(candle.close);

  const datetime = candle.datetime;

const hasTimezone =
  /(?:Z|[+-]\d{2}:\d{2})$/i.test(datetime);

const timestamp = Date.parse(
  hasTimezone ? datetime : `${datetime}Z`
);

    if (
      !candle.datetime ||
      !Number.isFinite(timestamp) ||
      ![open, high, low, close].every(Number.isFinite) ||
      [open, high, low, close].some((price) => price <= 0)
    ) {
      throw new Error("Invalid candle data detected");
    }

    if (
      high < Math.max(open, close, low) ||
      low > Math.min(open, close, high)
    ) {
      throw new Error("Invalid OHLC price relationship");
    }

    if (timestamps.has(timestamp)) {
      throw new Error("Duplicate candle timestamp detected");
    }

    timestamps.add(timestamp);

    return {
      datetime: candle.datetime,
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
    };
  });

  processedCandles.sort((a, b) => a.timestamp - b.timestamp);

  return processedCandles;
};

module.exports = {
  processCandles,
};
