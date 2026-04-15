import express from "express";
import Team from "../models/Team.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// ✅ Create team
router.post("/teams", protect, async (req, res) => {
  const team = await Team.create({
    name: req.body.name,
    owner: req.user.id,
    members: [req.user.id] // creator is member
  });

  res.json(team);
});


router.post("/teams/:teamId/add-member", protect, async (req, res) => {
  const team = await Team.findById(req.params.teamId);

  team.members.push(req.body.userId);
  await team.save();

  res.json(team);
});

export default router;