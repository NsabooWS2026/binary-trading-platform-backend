

const mongoose = require("mongoose");

const tradingRoundSchema = new mongoose.Schema(
  {
    asset: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    timeframe: {
      type: String,
      required: true,
      enum: ["1m", "3m", "5m", "15m", "30m", "1h", "4h", "1d"],
    },

    status: {
      type: String,
      enum: ["OPEN", "CLOSED", "SETTLED", "CANCELLED"],
      default: "OPEN",
    },

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      required: true,
    },

    openingPrice: {
      type: Number,
      default: null,
    },

    closingPrice: {
      type: Number,
      default: null,
    },

    outcome: {
      type: String,
      enum: ["UP", "DOWN", "DRAW", "PENDING"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  }
);

tradingRoundSchema.index({
  asset: 1,
  timeframe: 1,
  startTime: 1,
});

const TradingRound = mongoose.model(
  "TradingRound",
  tradingRoundSchema
);

module.exports = TradingRound;
