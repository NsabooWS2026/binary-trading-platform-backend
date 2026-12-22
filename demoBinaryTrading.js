
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./src/config/db");

const Wallet = require("./src/models/Wallet");
const WalletTransaction = require("./src/models/WalletTransaction");
const Investment = require("./src/models/Investment");
const TradingRound = require("./src/models/TradingRound");

const {
  activateInvestment,
} = require("./src/services/investmentService");

const {
  calculateExposure,
} = require("./src/engines/exposureEngine");

const {
  getProcessedMarketData,
} = require("./src/services/processedMarketDataService");

const {
  generateForecastCandles,
} = require("./src/engines/candleEngine");

const {
  getMarketRoundPrices,
} = require("./src/services/marketSettlementService");

const {
  settleTradingRound,
} = require("./src/services/settlementService");

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const formatRupees = (paise) =>
  `₹${(paise / 100).toFixed(2)}`;

const getNextFiveMinuteBoundary = () => {
  const now = Date.now();
  const interval = 5 * 60 * 1000;

  // Give enough time to prepare the demo before the round starts.
  return new Date(
    Math.ceil((now + 2 * 60 * 1000) / interval) * interval
  );
};

const createFundedDemoWallet = async (userId, amountPaise) => {
  const wallet = await Wallet.create({
    userId,
    balancePaise: 0,
    currency: "INR",
    status: "ACTIVE",
  });

  await Wallet.findByIdAndUpdate(wallet._id, {
    $inc: { balancePaise: amountPaise },
  });

  await WalletTransaction.create({
    userId,
    walletId: wallet._id,
    type: "DEPOSIT",
    amountPaise,
    status: "SUCCESS",
    description: "Isolated binary trading demo funding",
  });

  return wallet;
};

const waitUntil = async (targetTime) => {
  while (Date.now() < targetTime) {
    const remaining = targetTime - Date.now();

    console.log(
      `Waiting for trading round... ${Math.ceil(remaining / 1000)} seconds remaining`
    );

    await sleep(Math.min(remaining, 15000));
  }
};

const runDemo = async () => {
  let demoRoundId;

  try {
    // Safety checks
    if (process.env.NODE_ENV !== "development") {
      throw new Error(
        "Demo can only run with NODE_ENV=development"
      );
    }

    if (process.env.ENABLE_BINARY_DEMO !== "true") {
      throw new Error(
        "Set ENABLE_BINARY_DEMO=true to run this demonstration"
      );
    }

    if (!process.env.TWELVE_DATA_API_KEY) {
      throw new Error("Twelve Data API key is missing");
    }

    console.log("\n==================================");
    console.log(" BINARY TRADING PLATFORM DEMO");
    console.log("==================================\n");

    await connectDB();

    // Generate isolated temporary user IDs.
    // This project does not currently require a User model for wallets.
    const userA = new mongoose.Types.ObjectId();
    const userB = new mongoose.Types.ObjectId();

    console.log("STEP 1: Creating demo wallets");

    await createFundedDemoWallet(userA, 1000000);
    await createFundedDemoWallet(userB, 1000000);

    console.log("Demo User A wallet: ₹10,000");
    console.log("Demo User B wallet: ₹10,000");

    // Create a future 5-minute round aligned to UTC candle boundaries.
    const startTime = getNextFiveMinuteBoundary();
    const endTime = new Date(startTime.getTime() + 5 * 60 * 1000);

    console.log("\nSTEP 2: Creating XAU/USD trading round");

    const round = await TradingRound.create({
      asset: "XAU/USD",
      timeframe: "5m",
      startTime,
      endTime,
      openingPrice: null,
      status: "OPEN",
    });

    demoRoundId = round._id;

    console.log("Round ID:", round._id.toString());
    console.log("Start:", startTime.toISOString());
    console.log("End:", endTime.toISOString());

    // Wait until the round begins.
    await waitUntil(startTime.getTime());

    console.log("\nSTEP 3: Creating demo investments");

    const buyInvestment = await Investment.create({
      userId: userA,
      tradeId: round._id,
      asset: "XAU/USD",
      side: "BUY",
      amountPaise: 100000,
      payoutRate: 80,
      status: "PENDING",
    });

    const sellInvestment = await Investment.create({
      userId: userB,
      tradeId: round._id,
      asset: "XAU/USD",
      side: "SELL",
      amountPaise: 50000,
      payoutRate: 80,
      status: "PENDING",
    });

    await activateInvestment(buyInvestment._id);
    await activateInvestment(sellInvestment._id);

    console.log("User A: BUY ₹1,000 activated");
    console.log("User B: SELL ₹500 activated");

    // ENGINE 1
    console.log("\nSTEP 4: ENGINE 1 - EXPOSURE");

    const exposure = await calculateExposure("XAU/USD");

    console.log(JSON.stringify(exposure, null, 2));

    // ENGINE 2
    console.log("\nSTEP 5: ENGINE 2 - MARKET DATA");

    const processedData = await getProcessedMarketData(
      "XAU/USD",
      "5min",
      20
    );

    console.log("Source:", processedData.source);
    console.log("Actual candles:", processedData.candleCount);
    console.log("Exposure received:", processedData.exposure);

    // ENGINE 3
    console.log("\nSTEP 6: ENGINE 3 - FORECAST CANDLES");

    const forecast = generateForecastCandles(
      processedData.candles,
      "5min",
      5
    );

    console.log("Prediction:", forecast.prediction);
    console.log("Forecast candles:", forecast.forecastCount);
    console.log(
      "Candle type:",
      forecast.candleType
    );
    console.log(JSON.stringify(forecast.candles, null, 2));

    // Wait for the actual market candle to finish.
    console.log("\nSTEP 7: Waiting for trading round to finish");

    await waitUntil(endTime.getTime());

    // Provider data may arrive with a delay, so retry briefly.
    let marketPrices;
    let lastMarketError;

    for (let attempt = 1; attempt <= 12; attempt++) {
      try {
        marketPrices = await getMarketRoundPrices(
          "XAU/USD",
          "5m",
          startTime,
          endTime
        );

        break;
      } catch (error) {
        lastMarketError = error;

        console.log(
          `Market candle not available yet. Attempt ${attempt}/12`
        );

        await sleep(10000);
      }
    }

    if (!marketPrices) {
      throw new Error(
        `Unable to obtain completed market candle: ${lastMarketError.message}`
      );
    }

    console.log("\nSTEP 8: SETTLEMENT");

    const settlement = await settleTradingRound(
      round._id,
      marketPrices.openingPrice,
      marketPrices.closingPrice
    );

    console.log("Actual market source:", marketPrices.source);
    console.log("Opening price:", marketPrices.openingPrice);
    console.log("Closing price:", marketPrices.closingPrice);
    console.log("\nFINAL SETTLEMENT:");
    console.log(JSON.stringify(settlement, null, 2));

    // Final wallet balances
    const finalWalletA = await Wallet.findOne({ userId: userA });
    const finalWalletB = await Wallet.findOne({ userId: userB });

    console.log("\nSTEP 9: FINAL DEMO WALLET BALANCES");

    console.log("User A:", formatRupees(finalWalletA.balancePaise));
    console.log("User B:", formatRupees(finalWalletB.balancePaise));

    console.log("\n==================================");
    console.log(" DEMO COMPLETED");
    console.log("==================================\n");
  } catch (error) {
    console.error("\nDEMO FAILED:", error.message);

    if (demoRoundId) {
      console.error(
        "Demo round ID for inspection:",
        demoRoundId.toString()
      );
    }

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

runDemo();
