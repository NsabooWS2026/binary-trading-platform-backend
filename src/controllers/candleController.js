
const {
  getProcessedMarketData,
} = require("../services/processedMarketDataService");

const {
  generateForecastCandles,
} = require("../engines/candleEngine");

const getForecastCandles = async (req, res) => {
  try {
    const {
      symbol = "XAU/USD",
      interval = "1min",
      outputsize = "20",
      count = "5",
    } = req.query;

    const parsedOutputSize = Number(outputsize);
    const parsedCount = Number(count);

    if (
      !Number.isInteger(parsedOutputSize) ||
      parsedOutputSize < 15 ||
      parsedOutputSize > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Output size must be between 15 and 5000",
      });
    }

    if (
      !Number.isInteger(parsedCount) ||
      parsedCount < 1 ||
      parsedCount > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Forecast count must be between 1 and 100",
      });
    }

    // Fetch processed data from Engine 2
    const marketData = await getProcessedMarketData(
      symbol,
      interval,
      parsedOutputSize
    );

    // Generate forecast candles through Engine 3
    const forecast = generateForecastCandles(
      marketData.candles,
      marketData.interval,
      parsedCount
    );

    return res.status(200).json({
      success: true,
      message: "Forecast candles generated successfully",

      symbol: marketData.symbol,
      interval: marketData.interval,

      actualCandleCount: marketData.candleCount,

      // Original market data remains unchanged
      actualCandles: marketData.candles,

      // Separate simulated forecast
      forecast,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getForecastCandles,
};
