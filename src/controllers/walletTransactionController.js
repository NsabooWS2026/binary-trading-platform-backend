
const mongoose = require("mongoose");
const WalletTransaction = require("../models/WalletTransaction");

// Get all transactions for a user
const getWalletTransactions = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const transactions = await WalletTransaction.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error("Get Wallet Transactions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet transactions",
    });
  }
};

module.exports = {
  getWalletTransactions,
};
