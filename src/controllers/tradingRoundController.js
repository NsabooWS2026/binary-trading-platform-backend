


const TradingRound = require("../models/TradingRound");

// Create a new trading round
const createTradingRound = async (req, res) => {
  try {
    const { asset, timeframe, startTime, endTime } = req.body;

    if (!asset || !timeframe || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Asset, timeframe, start time and end time are required",
      });
    }

    const validTimeframes = [
      "1m", "3m", "5m", "15m",
      "30m", "1h", "4h", "1d",
    ];

    if (!validTimeframes.includes(timeframe)) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading round timeframe",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid trading round time range",
      });
    }

    if (start <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Trading round start time must be in the future",
      });
    }

    const intervalMs = {
      "1m": 60 * 1000,
      "3m": 3 * 60 * 1000,
      "5m": 5 * 60 * 1000,
      "15m": 15 * 60 * 1000,
      "30m": 30 * 60 * 1000,
      "1h": 60 * 60 * 1000,
      "4h": 4 * 60 * 60 * 1000,
      "1d": 24 * 60 * 60 * 1000,
    }[timeframe];

    if (
      start.getTime() % intervalMs !== 0 ||
      end.getTime() % intervalMs !== 0 ||
      end.getTime() - start.getTime() !== intervalMs
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Round must match exactly one candle interval and align with candle boundaries",
      });
    }

    const round = await TradingRound.create({
      asset: asset.trim().toUpperCase(),
      timeframe,
      startTime: start,
      endTime: end,
      openingPrice: null,
      status: "OPEN",
    });

    return res.status(201).json({
      success: true,
      message: "Trading round created successfully",
      data: round,
    });
  } catch (error) {
    console.error("Create Trading Round Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all trading rounds
const getTradingRounds = async (req, res) => {
  try {
    const rounds = await TradingRound.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: rounds.length,
      data: rounds,
    });
  } catch (error) {
    console.error("Get Trading Rounds Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch trading rounds",
    });
  }
};

module.exports = {
  createTradingRound,
  getTradingRounds,
};
