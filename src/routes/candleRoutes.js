
const express = require("express");

const {
  getForecastCandles,
} = require("../controllers/candleController");

const router = express.Router();

router.get("/forecast", getForecastCandles);

module.exports = router;
