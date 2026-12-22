
const mongoose = require("mongoose");
const Investment = require("../models/Investment");
const TradingRound = require("../models/TradingRound");

const {
  activateInvestment,
} = require("../services/investmentService");

// Create a new investment record
const createInvestment = async (req, res) => {
  try {
    const { userId, tradeId, asset, side, amountPaise } = req.body;

    if (!userId || !tradeId || !asset || !side || amountPaise == null) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tradeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading round ID",
      });
    }

    const round = await TradingRound.findById(tradeId);

    if (!round || round.status !== "OPEN") {
      return res.status(400).json({
        success: false,
        message: "Trading round is not available",
      });
    }

    if (round.endTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Trading round has expired",
      });
    }

    if (round.asset !== asset.trim().toUpperCase()) {
      return res.status(400).json({
        success: false,
        message: "Asset does not match trading round",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!["BUY", "SELL"].includes(side)) {
      return res.status(400).json({
        success: false,
        message: "Side must be BUY or SELL",
      });
    }

    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      return res.status(400).json({
        success: false,
        message: "Investment amount must be a positive integer in paise",
      });
    }

    const investment = await Investment.create({
      userId,
      tradeId,
      asset: asset.trim().toUpperCase(),
      side,
      amountPaise,
      payoutRate: 80,
      status: "PENDING",
    });

    return res.status(201).json({
      success: true,
      message: "Investment record created successfully",
      data: investment,
    });
  } catch (error) {
    console.error("Investment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create investment record",
    });
  }
};

// Get all investment records
const getInvestments = async (req, res) => {
  try {
    const investments = await Investment.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: investments.length,
      data: investments,
    });
  } catch (error) {
    console.error("Fetch Investments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch investments",
    });
  }
};

// Internal investment activation function
const activateInvestmentInternally = async (investmentId) => {
  return await activateInvestment(investmentId);
};

module.exports = {
  createInvestment,
  getInvestments,
  activateInvestmentInternally,
};
