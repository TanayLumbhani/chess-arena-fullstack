const mongoose = require("mongoose");

const gameSchema = new mongoose.Schema({
  roomId: { type: String, index: true },
  white: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  black: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  moves: [String],
  result: { type: String, default: "*" },
  status: { type: String, default: "active" },
  startedAt: { type: Date, default: Date.now },
  endedAt: Date
}, { timestamps: true });

module.exports = mongoose.model("Game", gameSchema);
