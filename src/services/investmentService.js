
const mongoose = require("mongoose");
const Investment = require("../models/Investment");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const TradingRound = require("../models/TradingRound");

const activateInvestment = async (investmentId) => {
  const session = await mongoose.startSession();

  try {
    let activatedInvestment;

    await session.withTransaction(async () => {
      const investment = await Investment.findById(investmentId).session(session);

      if (!investment) {
        throw new Error("Investment not found");
      }

      if (investment.status !== "PENDING") {
        throw new Error("Investment is not pending");
      }

      const round = await TradingRound.findById(investment.tradeId).session(session);

      if (!round || round.status !== "OPEN") {
        throw new Error("Trading round is not open");
      }

      if (round.endTime <= new Date()) {
        throw new Error("Trading round has expired");
      }

      const wallet = await Wallet.findOne({
        userId: investment.userId,
        status: "ACTIVE",
      }).session(session);

      if (!wallet) {
        throw new Error("Active wallet not found");
      }

      if (wallet.balancePaise < investment.amountPaise) {
        throw new Error("Insufficient wallet balance");
      }

      // Deduct investment amount atomically
      const updatedWallet = await Wallet.findOneAndUpdate(
        {
          _id: wallet._id,
          balancePaise: { $gte: investment.amountPaise },
          status: "ACTIVE",
        },
        {
          $inc: { balancePaise: -investment.amountPaise },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedWallet) {
        throw new Error("Unable to deduct wallet balance");
      }

      investment.status = "ACTIVE";
      await investment.save({ session });

      await WalletTransaction.create(
        [
          {
            userId: investment.userId,
            walletId: wallet._id,
            type: "INVESTMENT",
            amountPaise: investment.amountPaise,
            status: "SUCCESS",
            referenceId: investment._id,
            description: "Investment activated",
          },
        ],
        { session }
      );

      activatedInvestment = investment;
    });

    return activatedInvestment;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  activateInvestment,
};
