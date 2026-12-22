
require("dotenv").config();

const {
  getProcessedMarketData,
} = require("./src/services/processedMarketDataService");

const {
  backtestPredictions,
} = require("./src/engines/backtestingEngine");

const testBacktesting = async () => {
  try {
    console.log("Testing Engine 2 - Historical Backtesting");

    // Fetch historical Gold candles
    const marketData = await getProcessedMarketData(
      "XAU/USD",
      "1min",
      100
    );

    // Run backtesting
    const result = backtestPredictions(marketData.candles);

    console.log("\nSymbol:", marketData.symbol);
    console.log("Timeframe:", marketData.interval);

    console.log("\nBacktesting Results:");
    console.log("Candles tested:", result.totalCandlesTested);
    console.log("Correct:", result.correctPredictions);
    console.log("Incorrect:", result.incorrectPredictions);
    console.log("Neutral:", result.neutralPredictions);
    console.log("Directional accuracy:", result.accuracy + "%");
    console.log("Prediction coverage:", result.predictionCoverage + "%");
    console.log("Neutral rate:", result.neutralRate + "%");

    console.log("\nFirst 5 results:");
    console.log(result.results.slice(0, 5));

    console.log("\nBacktesting completed!");
  } catch (error) {
    console.error("Backtesting failed:", error.message);
  }
};

testBacktesting();
