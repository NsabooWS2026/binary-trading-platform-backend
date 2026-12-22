

const mongoose = require("mongoose");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");

// Create a wallet for a user
const createWallet = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

    const existingWallet = await Wallet.findOne({ userId });

    if (existingWallet) {
      return res.status(409).json({
        success: false,
        message: "Wallet already exists for this user",
      });
    }

    const wallet = await Wallet.create({
      userId,
      balancePaise: 0,
      currency: "INR",
      status: "ACTIVE",
    });

    return res.status(201).json({
      success: true,
      message: "Wallet created successfully",
      data: wallet,
    });
  } catch (error) {
    console.error("Create Wallet Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create wallet",
    });
  }
};

// Get wallet by user ID
const getWallet = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const wallet = await Wallet.findOne({ userId }).lean();

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    console.error("Get Wallet Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch wallet",
    });
  }
};

// Dummy wallet funding - development only
const fundTestWallet = async (req, res) => {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.ENABLE_TEST_FUNDING !== "true"
  ) {
    return res.status(403).json({
      success: false,
      message: "Test wallet funding is disabled",
    });
  }

  const { userId, amountPaise } = req.body;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({
      success: false,
      message: "Valid user ID is required",
    });
  }

  if (
    !Number.isSafeInteger(amountPaise) ||
    amountPaise <= 0 ||
    amountPaise > 100000000
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid test funding amount (maximum ₹10,00,000)",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedWallet;

    await session.withTransaction(async () => {
      const wallet = await Wallet.findOne({
        userId,
        status: "ACTIVE",
      }).session(session);

      if (!wallet) {
        throw new Error("Active wallet not found");
      }

      const newBalance = wallet.balancePaise + amountPaise;

      if (!Number.isSafeInteger(newBalance)) {
        throw new Error("Wallet balance exceeds safe calculation limits");
      }

      updatedWallet = await Wallet.findOneAndUpdate(
        {
          _id: wallet._id,
          status: "ACTIVE",
        },
        {
          $inc: { balancePaise: amountPaise },
        },
        {
          new: true,
          session,
        }
      );

      await WalletTransaction.create(
        [
          {
            userId,
            walletId: wallet._id,
            type: "DEPOSIT",
            amountPaise,
            status: "SUCCESS",
            description: "Development test wallet funding",
          },
        ],
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Test wallet funded successfully",
      data: updatedWallet,
    });
  } catch (error) {
    console.error("Test Wallet Funding Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createWallet,
  getWallet,
  fundTestWallet,
};
