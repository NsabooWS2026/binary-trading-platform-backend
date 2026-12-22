

const express = require("express");

const {
  createWallet,
  getWallet,
  fundTestWallet,
} = require("../controllers/walletController");

const router = express.Router();

router.post("/", createWallet);

router.get("/:userId", getWallet);

// Development-only dummy wallet funding
router.post("/test-fund", fundTestWallet);

module.exports = router;
