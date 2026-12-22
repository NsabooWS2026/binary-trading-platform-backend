
const Prediction = require("../models/Prediction");

const getPredictionHistory = async (req, res) => {
  try {
    const {
      symbol,
      interval,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
    }

    const filter = {};

    if (symbol) {
      filter.symbol = symbol.trim().toUpperCase();
    }

    if (interval) {
      filter.interval = interval;
    }

    const totalRecords = await Prediction.countDocuments(filter);

    const predictions = await Prediction.find(filter)
      .sort({ predictionTime: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    return res.status(200).json({
      success: true,
      message: "Prediction history retrieved successfully",
      data: {
        totalRecords,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalRecords / limitNumber),
        predictions,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getPredictionHistory,
};
