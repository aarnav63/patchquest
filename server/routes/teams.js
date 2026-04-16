import express from "express";
import Team from "../models/Team.js";
import { protect } from "../middleware/auth.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const router = express.Router();

// Create a new team
router.post("/teams", protect, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Team name required" });
    }
    const team = await Team.create({
      name,
      owner: req.user.id,
      members: [req.user.id]
    });
    res.status(201).json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/teams/:teamId/add-member", protect, async (req, res) => {
  
  try {
    const { teamId } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }
    const team = await Team.findById(teamId);

    // Checking team existence
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Authorization checl - only allowing owner to add team members
    if (team.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Validate input
    if (!userId) {
      return res.status(400).json({ message: "User ID required" });
    }

    // check input format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    // checking user existence
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // duplicate prevention
    if (team.members.includes(userId)) {
      return res.status(400).json({ message: "User already in team" });
    }

    // adding
    team.members.push(userId);
    await team.save();

    res.json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;