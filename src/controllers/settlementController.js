


const mongoose = require("mongoose");

const TradingRound = require("../models/TradingRound");

const {
  settleTradingRound,
} = require("../services/settlementService");

const {
  getMarketRoundPrices,
} = require("../services/marketSettlementService");

const settleRound = async (req, res) => {
  try {
    const { roundId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(roundId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading round ID",
      });
    }

    const round = await TradingRound.findById(roundId);

    if (!round) {
      return res.status(404).json({
        success: false,
        message: "Trading round not found",
      });
    }

    if (round.status === "SETTLED") {
      return res.status(409).json({
        success: false,
        message: "Trading round is already settled",
      });
    }

    if (!["OPEN", "CLOSED"].includes(round.status)) {
      return res.status(400).json({
        success: false,
        message: "Trading round is not available for settlement",
      });
    }

    if (round.endTime > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Trading round has not ended yet",
      });
    }

    // Fetch actual completed market candle from Engine 2
    const marketPrices = await getMarketRoundPrices(
      round.asset,
      round.timeframe,
      round.startTime,
      round.endTime
    );

    // Settle using both actual market prices
    const result = await settleTradingRound(
      roundId,
      marketPrices.openingPrice,
      marketPrices.closingPrice
    );

    return res.status(200).json({
      success: true,
      message: "Trading round settled successfully",
      data: {
        ...result,
        marketSource: marketPrices.source,
        openingCandleTime: marketPrices.openingCandleTime,
        closingCandleTime: marketPrices.closingCandleTime,
      },
    });
  } catch (error) {
    console.error("Settlement Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  settleRound,
};
