

const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    tradeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TradingRound",
      required: true,
      index: true,
    },

    asset: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    side: {
      type: String,
      enum: ["BUY", "SELL"],
      required: true,
    },

    amountPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Investment amount must be a valid integer in paise.",
      },
    },

    payoutRate: {
      type: Number,
      default: 80,
      immutable: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "SETTLED", "CANCELLED"],
      default: "PENDING",
    },

    outcome: {
      type: String,
      enum: ["PENDING", "WIN", "LOSS", "REFUND"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  }
);

investmentSchema.index({ asset: 1, side: 1, status: 1 });
investmentSchema.index({ tradeId: 1, status: 1 });

const Investment = mongoose.model("Investment", investmentSchema);

module.exports = Investment;
