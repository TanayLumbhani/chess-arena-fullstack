const router = require("express").Router();
const Game = require("../models/Game");
const auth = require("../middleware/auth");

router.get("/mine", auth, async (req, res) => {
  const games = await Game.find({ $or: [{ white: req.user.id }, { black: req.user.id }] })
    .populate("white", "username rating")
    .populate("black", "username rating")
    .sort({ createdAt: -1 }).limit(20);
  res.json(games);
});

module.exports = router;
