

const {
  generateForecastCandles,
} = require("./src/engines/candleEngine");

// Create controlled candle data for testing
const createTestCandles = (direction) => {
  const candles = [];
  let previousClose = 100;

  for (let i = 0; i < 20; i++) {
    const open = previousClose;

    let close = open;

    if (direction === "UP") {
      close = open + 1;
    } else if (direction === "DOWN") {
      close = open - 1;
    }

    const high = Math.max(open, close) + 0.2;
    const low = Math.min(open, close) - 0.2;

    candles.push({
      datetime: new Date(
        Date.UTC(2026, 0, 1, 0, i)
      ).toISOString(),
      timestamp: Date.UTC(2026, 0, 1, 0, i),
      open,
      high,
      low,
      close,
      body: Math.abs(close - open),
      upperWick: 0.2,
      lowerWick: 0.2,
      direction:
        close > open ? "UP" :
        close < open ? "DOWN" : "DOJI",
    });

    previousClose = close;
  }

  return candles;
};

const runTest = (direction) => {
  console.log(`\n========== ${direction} TEST ==========`);

  const actualCandles = createTestCandles(direction);

  const result = generateForecastCandles(
    actualCandles,
    "1min",
    5
  );

  console.log("Prediction:", result.prediction);

  result.candles.forEach((candle, index) => {
    console.log(`Candle ${index + 1}:`, {
      open: candle.open,
      close: candle.close,
      direction: candle.direction,
    });
  });

  const firstCandle = result.candles[0];

  const passed =
    direction === "UP"
      ? firstCandle.close > firstCandle.open
      : direction === "DOWN"
      ? firstCandle.close < firstCandle.open
      : firstCandle.close === firstCandle.open;

  console.log("Test:", passed ? "PASSED" : "FAILED");
};

try {
  runTest("UP");
  runTest("DOWN");
  runTest("NEUTRAL");
} catch (error) {
  console.error("Test failed:", error.message);
}
