


const { fetchMarketCandles } = require("./marketDataService");

const INTERVAL_MAP = {
  "1m": "1min",
  "3m": "3min",
  "5m": "5min",
  "15m": "15min",
  "30m": "30min",
  "1h": "1h",
  "4h": "4h",
  "1d": "1day",
};

const INTERVAL_MS = {
  "1min": 60 * 1000,
  "3min": 3 * 60 * 1000,
  "5min": 5 * 60 * 1000,
  "15min": 15 * 60 * 1000,
  "30min": 30 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "4h": 4 * 60 * 60 * 1000,
  "1day": 24 * 60 * 60 * 1000,
};

const getMarketRoundPrices = async (
  asset,
  timeframe,
  startTime,
  endTime
) => {
  const interval = INTERVAL_MAP[timeframe];

  if (!interval) {
    throw new Error("Unsupported market settlement timeframe");
  }

  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const intervalMs = INTERVAL_MS[interval];

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    throw new Error("Invalid trading round time range");
  }

  // This demo requires one candle per trading round.
  if (
    start % intervalMs !== 0 ||
    end % intervalMs !== 0 ||
    end - start !== intervalMs
  ) {
    throw new Error(
      "Trading round must align exactly with one market candle"
    );
  }

  const output = await fetchMarketCandles(
    asset,
    interval,
    500
  );

  const now = Date.now();

  // Find the exact completed candle for this trading round.
  const roundCandle = output.candles.find((candle) => {
    return (
      candle.timestamp === start &&
      candle.timestamp + intervalMs === end &&
      candle.timestamp + intervalMs <= now
    );
  });

  if (!roundCandle) {
    throw new Error(
      "Completed market candle for this trading round is unavailable"
    );
  }

  return {
    openingPrice: roundCandle.open,
    closingPrice: roundCandle.close,
    openingCandleTime: roundCandle.datetime,
    closingCandleTime: roundCandle.datetime,
    source: "TWELVE_DATA_ACTUAL_MARKET",
  };
};

module.exports = {
  getMarketRoundPrices,
};
