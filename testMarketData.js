

require("dotenv").config();

const {
  getProcessedMarketData,
} = require("./src/services/processedMarketDataService");

const testProcessedMarketData = async () => {
  try {
    console.log("Testing Engine 2 Output");

    const result = await getProcessedMarketData(
      "XAU/USD",
      "1min",
      10
    );

    console.log("Engine:", result.engine);
    console.log("Source:", result.source);
    console.log("Symbol:", result.symbol);
    console.log("Interval:", result.interval);
    console.log("Total candles:", result.candleCount);
    console.log("Processed at:", result.processedAt);

    console.log("\nLatest processed candle:");
    console.log(result.candles[result.candles.length - 1]);

    console.log("\nEngine 2 output test successful!");
  } catch (error) {
    console.error("Engine 2 test failed:", error.message);
  }
};

testProcessedMarketData();
