
const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    symbol: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    interval: {
      type: String,
      required: true,
    },

    direction: {
      type: String,
      enum: ["UP", "DOWN", "NEUTRAL"],
      required: true,
    },

    score: {
      type: Number,
      required: true,
    },

    rsi: {
      type: Number,
      required: true,
    },

    ema: {
      type: Number,
      required: true,
    },

    latestClose: {
      type: Number,
      required: true,
    },

    candleCount: {
      type: Number,
      required: true,
    },

    predictionTime: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Prediction", predictionSchema);
