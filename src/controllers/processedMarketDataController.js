
const {
  getProcessedMarketData,
} = require("../services/processedMarketDataService");

const getProcessedMarketDataController = async (req, res) => {
  try {
    const {
      symbol,
      interval = "1min",
      outputsize = "10",
    } = req.query;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: "Market symbol is required",
      });
    }

    const result = await getProcessedMarketData(
      symbol,
      interval,
      Number(outputsize)
    );

    return res.status(200).json({
      success: true,
      message: "Processed market data retrieved successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProcessedMarketDataController,
};
