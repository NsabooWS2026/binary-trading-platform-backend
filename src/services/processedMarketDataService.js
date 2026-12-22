
const {
  fetchMarketCandles,
} = require("./marketDataService");

const {
  calculateExposure,
} = require("../engines/exposureEngine");

const getProcessedMarketData = async (
  symbol,
  interval = "1min",
  outputsize = 10
) => {
  try {
    // Fetch genuine market candles
    const marketData = await fetchMarketCandles(
      symbol,
      interval,
      outputsize
    );

    // Receive platform exposure from Engine 1
    const exposure = await calculateExposure(
      marketData.symbol
    );

    return {
      engine: "ENGINE_2",
      source: "TWELVE_DATA",
      symbol: marketData.symbol,
      interval: marketData.interval,
      candleCount: marketData.count,
      processedAt: new Date().toISOString(),

      // Genuine market data
      candles: marketData.candles,

      // Separate platform exposure information
      exposure: {
        totalBuyPaise: exposure.investments.totalBuyPaise,
        totalSellPaise: exposure.investments.totalSellPaise,
        totalInvestmentPaise:
          exposure.investments.totalInvestmentPaise,
        exposureDifferencePaise:
          exposure.exposureDifferencePaise,
        platformNetPosition: exposure.platformNetPosition,
      },
    };
  } catch (error) {
    throw new Error(
      `Processed market data error: ${error.message}`
    );
  }
};

module.exports = {
  getProcessedMarketData,
};
