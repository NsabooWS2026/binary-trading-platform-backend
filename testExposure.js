


const {
  calculateExposureTotals,
} = require("./src/engines/exposureEngine");

console.log("ENGINE 1 - INVALID INPUT TESTS");

const invalidCases = [
  [-1000, 5000],
  [1000.5, 5000],
  [NaN, 5000],
  ["1000", 5000],
];

invalidCases.forEach(([buy, sell], index) => {
  try {
    calculateExposureTotals(buy, sell);
    console.log(`Test ${index + 1}: FAILED - Invalid input accepted`);
  } catch (error) {
    if (error.message.includes("Investment totals")) {
      console.log(`Test ${index + 1}: PASSED - Invalid input rejected`);
    } else {
      console.log(`Test ${index + 1}: ERROR - ${error.message}`);
    }
  }
});
