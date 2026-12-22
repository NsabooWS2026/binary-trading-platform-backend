
const express = require("express");

const {
  createTradingRound,
  getTradingRounds,
} = require("../controllers/tradingRoundController");

const router = express.Router();

router.post("/", createTradingRound);
router.get("/", getTradingRounds);

module.exports = router;
