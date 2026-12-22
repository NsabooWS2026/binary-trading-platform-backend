


const mongoose = require("mongoose");

const TradingRound = require("../models/TradingRound");
const Investment = require("../models/Investment");
const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");

const DEFAULT_PAYOUT_RATE = 80;

const settleTradingRound = async (
  roundId,
  openingPrice,
  closingPrice
) => {
  if (!mongoose.Types.ObjectId.isValid(roundId)) {
    throw new Error("Invalid trading round ID");
  }

  if (
    !Number.isFinite(openingPrice) ||
    openingPrice <= 0 ||
    !Number.isFinite(closingPrice) ||
    closingPrice <= 0
  ) {
    throw new Error("Valid actual market opening and closing prices are required");
  }

  const session = await mongoose.startSession();

  try {
    let settlementResult;

    await session.withTransaction(async () => {
      const round = await TradingRound.findById(roundId).session(session);

      if (!round) {
        throw new Error("Trading round not found");
      }

      if (!["OPEN", "CLOSED"].includes(round.status)) {
        throw new Error("Trading round is already settled or unavailable");
      }

      if (round.endTime > new Date()) {
        throw new Error("Trading round has not ended yet");
      }

      const investments = await Investment.find({
        tradeId: round._id,
        status: "ACTIVE",
      }).session(session);

      if (investments.length === 0) {
        throw new Error("No active investments found for this round");
      }

      let outcome;

      if (closingPrice > openingPrice) {
        outcome = "UP";
      } else if (closingPrice < openingPrice) {
        outcome = "DOWN";
      } else {
        outcome = "DRAW";
      }

      const claimedRound = await TradingRound.findOneAndUpdate(
        {
          _id: round._id,
          status: round.status,
        },
        {
          $set: {
            status: "SETTLED",
            openingPrice,
            closingPrice,
            outcome,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!claimedRound) {
        throw new Error("Trading round settlement conflict");
      }

      let totalInvestmentPaise = 0;
      let totalPayoutPaise = 0;
      let winners = 0;
      let losers = 0;
      let refunds = 0;

      for (const investment of investments) {
        totalInvestmentPaise += investment.amountPaise;

        if (!Number.isSafeInteger(totalInvestmentPaise)) {
          throw new Error("Total investment exceeds safe calculation limits");
        }

        let payoutPaise = 0;

        if (outcome === "DRAW") {
          investment.outcome = "REFUND";
          payoutPaise = investment.amountPaise;
          refunds++;
        } else {
          const isWinner =
            (outcome === "UP" && investment.side === "BUY") ||
            (outcome === "DOWN" && investment.side === "SELL");

          if (isWinner) {
            investment.outcome = "WIN";

            const payoutRate =
              investment.payoutRate ?? DEFAULT_PAYOUT_RATE;

            if (
              !Number.isFinite(payoutRate) ||
              payoutRate < 0 ||
              payoutRate > 100
            ) {
              throw new Error("Invalid investment payout rate");
            }

            payoutPaise = Math.round(
              investment.amountPaise * (1 + payoutRate / 100)
            );

            winners++;
          } else {
            investment.outcome = "LOSS";
            losers++;
          }
        }

        investment.status = "SETTLED";

        if (!Number.isSafeInteger(payoutPaise)) {
          throw new Error("Payout exceeds safe calculation limits");
        }

        if (payoutPaise > 0) {
          const wallet = await Wallet.findOne({
            userId: investment.userId,
            status: "ACTIVE",
          }).session(session);

          if (!wallet) {
            throw new Error(
              `Active wallet not found for investment ${investment._id}`
            );
          }

          const newBalance = wallet.balancePaise + payoutPaise;

          if (!Number.isSafeInteger(newBalance)) {
            throw new Error("Wallet balance exceeds safe limits");
          }

          const updatedWallet = await Wallet.findOneAndUpdate(
            {
              _id: wallet._id,
              status: "ACTIVE",
              balancePaise: wallet.balancePaise,
            },
            {
              $inc: { balancePaise: payoutPaise },
            },
            {
              new: true,
              session,
            }
          );

          if (!updatedWallet) {
            throw new Error("Unable to credit wallet payout");
          }

          await WalletTransaction.create(
            [
              {
                userId: investment.userId,
                walletId: wallet._id,
                type: outcome === "DRAW" ? "REFUND" : "PAYOUT",
                amountPaise: payoutPaise,
                status: "SUCCESS",
                referenceId: investment._id,
                description:
                  outcome === "DRAW"
                    ? "Trading round draw refund"
                    : "Trading round winning payout",
              },
            ],
            { session }
          );

          totalPayoutPaise += payoutPaise;

          if (!Number.isSafeInteger(totalPayoutPaise)) {
            throw new Error("Total payout exceeds safe calculation limits");
          }
        }

        await investment.save({ session });
      }

      settlementResult = {
        roundId: round._id,
        asset: round.asset,
        openingPrice,
        closingPrice,
        outcome,
        totalInvestments: investments.length,
        totalInvestmentPaise,
        totalPayoutPaise,
        winners,
        losers,
        refunds,
        status: "SETTLED",
      };
    });

    return settlementResult;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  settleTradingRound,
};
