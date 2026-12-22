


const {
  getProcessedMarketData,
} = require("../services/processedMarketDataService");

const {
  analyseCandles,
} = require("../engines/predictionEngine");

const Prediction = require("../models/Prediction");

const getPrediction = async (req, res) => {
  try {
    const {
      symbol,
      interval = "1min",
      outputsize = "20",
    } = req.query;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: "Market symbol is required",
      });
    }

    const marketData = await getProcessedMarketData(
      symbol,
      interval,
      Number(outputsize)
    );

    const result = analyseCandles(marketData.candles);

    const savedPrediction = await Prediction.create({
      symbol: marketData.symbol,
      interval: marketData.interval,
      direction: result.prediction.direction,
      score: result.prediction.score,
      rsi: result.indicators.rsi,
      ema: result.indicators.ema,
      latestClose: result.indicators.latestClose,
      candleCount: marketData.candleCount,
    });

    return res.status(200).json({
      success: true,
      message: "Market prediction generated and saved successfully",
      data: {
        predictionId: savedPrediction._id,
        symbol: marketData.symbol,
        interval: marketData.interval,
        prediction: result,
        generatedAt: savedPrediction.predictionTime,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getPrediction,
};
