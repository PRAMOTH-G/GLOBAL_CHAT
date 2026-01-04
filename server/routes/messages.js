const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// GET messages for a specific room
router.get("/:room", async (req, res) => {
  const { room } = req.params;

  try {
    const messages = await Message.find({ room }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
