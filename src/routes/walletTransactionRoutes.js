
const express = require("express");

const {
  getWalletTransactions,
} = require("../controllers/walletTransactionController");

const router = express.Router();

router.get("/:userId", getWalletTransactions);

module.exports = router;
