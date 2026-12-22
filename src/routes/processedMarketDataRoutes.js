
const express = require("express");

const {
  getProcessedMarketDataController,
} = require("../controllers/processedMarketDataController");

const router = express.Router();

router.get("/", getProcessedMarketDataController);

module.exports = router;
