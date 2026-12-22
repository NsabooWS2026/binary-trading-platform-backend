

require("dotenv").config();

const {
  getProcessedMarketData,
} = require("./src/services/processedMarketDataService");

const {
  analyseCandles,
} = require("./src/engines/predictionEngine");

const testPrediction = async () => {
  const symbol = "BTC/USD";

  const intervals = [
    "1min",
    "3min",
    "5min",
    "15min",
    "30min",
    "1h",
    "4h",
    "1day",
  ];

  console.log("ENGINE 2 - MULTI-TIMEFRAME TEST");
  console.log("Market:", symbol);

  for (const interval of intervals) {
    try {
      const marketData = await getProcessedMarketData(
        symbol,
        interval,
        20
      );

      const result = analyseCandles(marketData.candles);

      console.log("\n-----------------------------");
      console.log("Timeframe:", interval);
      console.log("Candles:", marketData.candleCount);
      console.log("RSI:", result.indicators.rsi);
      console.log("EMA:", result.indicators.ema);
      console.log("Prediction:", result.prediction.direction);
      console.log("Score:", result.prediction.score);
    } catch (error) {
      console.log("\nTimeframe:", interval);
      console.log("Error:", error.message);
    }
  }

  console.log("\nMulti-timeframe testing completed!");
};

testPrediction();
