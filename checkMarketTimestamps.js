

require("dotenv").config();

const { fetchMarketCandles } = require("./src/services/marketDataService");

const run = async () => {
  try {
    const result = await fetchMarketCandles("XAU/USD", "1min", 5);

    console.log("System UTC:", new Date().toISOString());
    console.log("System local:", new Date().toString());

    console.log("\nCANDLE TIME COMPARISON");

    result.candles.forEach((candle) => {
      console.log({
        providerDatetime: candle.datetime,
        parsedTimestamp: candle.timestamp,
        parsedAsUTC: new Date(candle.timestamp).toISOString(),
        isFuture: candle.timestamp > Date.now(),
        open: candle.open,
        close: candle.close,
      });
    });
  } catch (error) {
    console.error(error.message);
  }
};

run();
