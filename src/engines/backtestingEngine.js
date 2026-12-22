


const {
  analyseCandles,
} = require("./predictionEngine");

const backtestPredictions = (candles) => {
  if (!Array.isArray(candles) || candles.length < 16) {
    throw new Error("At least 16 candles are required for backtesting");
  }

  let correctPredictions = 0;
  let incorrectPredictions = 0;
  let neutralPredictions = 0;

  const results = [];

  // Use previous 15 candles to predict the next candle
  for (let i = 15; i < candles.length; i++) {
    const previousCandles = candles.slice(i - 15, i);

    const predictionResult = analyseCandles(previousCandles);

    const actualCandle = candles[i];

    const predictedDirection =
      predictionResult.prediction.direction;

    const actualDirection = actualCandle.direction;

    let result = "NEUTRAL";

    if (predictedDirection === "NEUTRAL") {
      neutralPredictions++;
    } else if (predictedDirection === actualDirection) {
      correctPredictions++;
      result = "CORRECT";
    } else {
      incorrectPredictions++;
      result = "INCORRECT";
    }

    results.push({
      predictedDirection,
      actualDirection,
      result,
      actualDatetime: actualCandle.datetime,
    });
  }

  const totalDirectionalPredictions =
    correctPredictions + incorrectPredictions;

  const accuracy =
    totalDirectionalPredictions === 0
      ? 0
      : Number(
          (
            (correctPredictions / totalDirectionalPredictions) *
            100
          ).toFixed(2)
        );

  // Calculate prediction coverage
  const predictionCoverage = Number(
    (
      (totalDirectionalPredictions / results.length) * 100
    ).toFixed(2)
  );

  // Calculate neutral prediction rate
  const neutralRate = Number(
    (
      (neutralPredictions / results.length) * 100
    ).toFixed(2)
  );

  return {
    totalCandlesTested: results.length,
    correctPredictions,
    incorrectPredictions,
    neutralPredictions,
    accuracy,
    predictionCoverage,
    neutralRate,
    results,
  };
};

module.exports = {
  backtestPredictions,
};
