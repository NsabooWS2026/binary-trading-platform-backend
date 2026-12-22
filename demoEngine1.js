
require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./src/config/db");
const Investment = require("./src/models/Investment");
const TradingRound = require("./src/models/TradingRound");
const { calculateExposure } = require("./src/engines/exposureEngine");

const DEMO_ASSET = "DEMO_XAU_USD";

const runDemo = async () => {
  let demoRound = null;
  const demoInvestmentIds = [];

  try {
    // Step 1: Connect to MongoDB
    await connectDB();

    // Step 2: Create a temporary trading round
    demoRound = await TradingRound.create({
      asset: DEMO_ASSET,
      timeframe: "1m",
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000),
      status: "OPEN",
    });

    console.log("\nTemporary trading round created.");

    // Step 3: Create temporary ACTIVE investments
    // These bypass wallet activation intentionally.
    const investments = await Investment.insertMany([
      {
        userId: new mongoose.Types.ObjectId(),
        tradeId: demoRound._id,
        asset: DEMO_ASSET,
        side: "BUY",
        amountPaise: 10000000, // Rs. 1,00,000
        status: "ACTIVE",
      },
      {
        userId: new mongoose.Types.ObjectId(),
        tradeId: demoRound._id,
        asset: DEMO_ASSET,
        side: "SELL",
        amountPaise: 5000000, // Rs. 50,000
        status: "ACTIVE",
      },
    ]);

    demoInvestmentIds.push(...investments.map((item) => item._id));

    console.log("Temporary BUY and SELL investments created.");

    // Step 4: Run the actual Engine 1 calculation
    const result = await calculateExposure(DEMO_ASSET);

    // Step 5: Display results in rupees
    const rupees = (paise) => (paise / 100).toFixed(2);

    console.log("\n========== ENGINE 1 EXPOSURE REPORT ==========");
    console.log("Asset:", result.asset);
    console.log("Payout rate:", result.payoutRate + "%");

    console.log("\nINVESTMENTS");
    console.log("Total BUY: Rs.", rupees(result.investments.totalBuyPaise));
    console.log("Total SELL: Rs.", rupees(result.investments.totalSellPaise));
    console.log("Total investment: Rs.", rupees(result.investments.totalInvestmentPaise));

    console.log("\nPOTENTIAL PAYOUTS");
    console.log("If BUY wins: Rs.", rupees(result.potentialPayouts.ifBuyWinsPaise));
    console.log("If SELL wins: Rs.", rupees(result.potentialPayouts.ifSellWinsPaise));

    console.log("\nPLATFORM NET POSITION");
    console.log("If BUY wins: Rs.", rupees(result.platformNetPosition.ifBuyWinsPaise));
    console.log("If SELL wins: Rs.", rupees(result.platformNetPosition.ifSellWinsPaise));

    console.log(
      "\nExposure difference: Rs.",
      rupees(result.exposureDifferencePaise)
    );

    console.log("\nEngine 1 demonstration completed successfully.");

  } catch (error) {
    console.error("\nDemo failed:", error.message);

  } finally {
    // Step 6: Clean up only the records created by this script
    try {
      if (demoInvestmentIds.length > 0) {
        await Investment.deleteMany({
          _id: { $in: demoInvestmentIds },
        });
      }

      if (demoRound) {
        await TradingRound.deleteOne({ _id: demoRound._id });
      }

      console.log("\nTemporary demo records cleaned up.");
    } catch (cleanupError) {
      console.error("Cleanup failed:", cleanupError.message);
    }

    await mongoose.disconnect();
  }
};

runDemo();
