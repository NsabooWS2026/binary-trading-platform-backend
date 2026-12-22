
const express = require("express");

const {
  settleRound,
} = require("../controllers/settlementController");

const router = express.Router();

router.post("/:roundId/settle", settleRound);

module.exports = router;
