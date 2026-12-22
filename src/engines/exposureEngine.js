
const Investment = require("../models/Investment");

const PAYOUT_RATE = 80;
const PAYOUT_MULTIPLIER = 1 + PAYOUT_RATE / 100;

// Pure exposure calculation
const calculateExposureTotals = (totalBuy, totalSell) => {
  if (
    !Number.isSafeInteger(totalBuy) ||
    !Number.isSafeInteger(totalSell) ||
    totalBuy < 0 ||
    totalSell < 0
  ) {
    throw new Error("Investment totals must be valid non-negative integers in paise");
  }

  const totalInvestment = totalBuy + totalSell;

  if (!Number.isSafeInteger(totalInvestment)) {
    throw new Error("Total investment exceeds safe calculation limits");
  }

  const buyPayout = Math.round(totalBuy * PAYOUT_MULTIPLIER);
  const sellPayout = Math.round(totalSell * PAYOUT_MULTIPLIER);

  return {
    payoutRate: PAYOUT_RATE,

    investments: {
      totalBuyPaise: totalBuy,
      totalSellPaise: totalSell,
      totalInvestmentPaise: totalInvestment,
    },

    potentialPayouts: {
      ifBuyWinsPaise: buyPayout,
      ifSellWinsPaise: sellPayout,
    },

    platformNetPosition: {
      ifBuyWinsPaise: totalInvestment - buyPayout,
      ifSellWinsPaise: totalInvestment - sellPayout,
    },

    exposureDifferencePaise: Math.abs(totalBuy - totalSell),
  };
};

// Database-based combined exposure calculation by asset
const calculateExposure = async (asset) => {
  try {
    if (typeof asset !== "string" || !asset.trim()) {
      throw new Error("Valid asset name is required");
    }

    const normalizedAsset = asset.trim().toUpperCase();

    const investments = await Investment.find({
      asset: normalizedAsset,
      status: "ACTIVE",
    }).lean();

    let totalBuy = 0;
    let totalSell = 0;

    investments.forEach((investment) => {
      if (investment.side === "BUY") {
        totalBuy += investment.amountPaise;
      } else if (investment.side === "SELL") {
        totalSell += investment.amountPaise;
      }
    });

    return {
      asset: normalizedAsset,
      ...calculateExposureTotals(totalBuy, totalSell),
    };
  } catch (error) {
    throw new Error(`Exposure calculation failed: ${error.message}`);
  }
};

module.exports = {
  calculateExposure,
  calculateExposureTotals,
};
