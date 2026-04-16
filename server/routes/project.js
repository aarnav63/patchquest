import express from "express";
import Project from "../models/Project.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

import mongoose from "mongoose";
import Team from "../models/Team.js";

router.post("/teams/:teamId/projects", protect, async (req, res) => {
  try {
    const { teamId } = req.params;

    // Validate teamId
    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ message: "Invalid team ID" });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Authorization: must be owner to create project
     if (team.owner !== req.user.id) {
      return res.status(403).json({ message: "Only the owner can create project" });
    }
    const project = await Project.create({
      name: req.body.name,
      teamId,
      createdBy: req.user.id,
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/teams/:teamId/projects/:projectId", protect, async (req, res) => {
  try {
    const { teamId, projectId } = req.params;

    // 1. Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(teamId) ||
      !mongoose.Types.ObjectId.isValid(projectId)
    ) {
      return res.status(400).json({ message: "Invalid IDs" });
    }

    // 2. Find team
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // 3. Authorization (OWNER OR MEMBER)
    const isMemberOrOwner =
      team.owner === req.user.id ||
      team.members.some((m) => m.toString() === req.user.id);

    if (!isMemberOrOwner) {
      return res.status(403).json({ message: "Access denied" });
    }

    // 4. Ensure project belongs to this team
    const project = await Project.findOne({
      _id: projectId,
      teamId: teamId,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // 5. Return project
    res.json(project);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
