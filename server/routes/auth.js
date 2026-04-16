import express from "express";
import User from "../models/User.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

// register
router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const hashed = crypto.createHash("md5").update(password).digest("hex");
  const user = await User.create({ email, password: hashed });

  res.json(user);
});

// login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user || crypto.createHash("md5").update(password).digest("hex") !== user.password) {
    return res.status(400).json({ msg: "Invalid creds" });
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.json({ token });
});

export default router;