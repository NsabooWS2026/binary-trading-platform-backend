
require("dotenv").config();

const connectDB = require("./src/config/db");
const mongoose = require("mongoose");

const {
  getProcessedMarketData,
} = require("./src/services/processedMarketDataService");

const {
  generateForecastCandles,
} = require("./src/engines/candleEngine");

const runDemo = async () => {
  try {
    await connectDB();

    console.log("\n========== ENGINE 2: MARKET DATA PROCESSING ==========");

    // Fetch and process actual market data through Engine 2
    const marketData = await getProcessedMarketData(
      "XAU/USD",
      "1min",
      20
    );

    console.log("\nEngine 2 completed successfully.");

    console.log("Asset:", marketData.symbol);
    console.log("Interval:", marketData.interval);
    console.log("Actual candles received:", marketData.candleCount);

    console.log("\nExposure information:");
    console.log(marketData.exposure);

    console.log("\nLatest actual market candle:");
    console.log(marketData.candles[marketData.candles.length - 1]);

    console.log("\n========== ENGINE 3: CANDLE GENERATION ==========");

    // Pass Engine 2 actual candles to Engine 3
    const forecast = generateForecastCandles(
      marketData.candles,
      marketData.interval,
      5
    );

    console.log("\nEngine 3 completed successfully.");

    console.log("Prediction:", forecast.prediction);
    console.log("Forecast candles generated:", forecast.forecastCount);

    console.log("\nGenerated forecast candles:");
    console.table(forecast.candles);

    console.log("\n========== INTEGRATION SUMMARY ==========");
    console.log("Engine 2: Market data processed successfully.");
    console.log("Engine 3: Forecast candles generated successfully.");
    console.log("Actual market candles and simulated forecast candles remain separate.");

  } catch (error) {
    console.error("\nDemonstration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

runDemo();
