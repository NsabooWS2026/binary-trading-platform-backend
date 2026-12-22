
require("dotenv").config();

const connectDB = require("./src/config/db");

const {
  getMarketRoundPrices,
} = require("./src/services/marketSettlementService");

const testMarketSettlement = async () => {
  try {
    await connectDB();

    // Use a recently completed 5-minute UTC candle.
    const intervalMs = 5 * 60 * 1000;
    const endTime = Math.floor(Date.now() / intervalMs) * intervalMs;
    const startTime = endTime - intervalMs;

    console.log("Testing XAU/USD market candle...");
    console.log("Start:", new Date(startTime).toISOString());
    console.log("End:", new Date(endTime).toISOString());

    const result = await getMarketRoundPrices(
      "XAU/USD",
      "5m",
      new Date(startTime),
      new Date(endTime)
    );

    console.log("\nMARKET SETTLEMENT RESULT:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("TEST FAILED:", error.message);
  } finally {
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

testMarketSettlement();
