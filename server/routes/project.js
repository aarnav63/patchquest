import express from "express";
import Project from "../models/Project.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();


router.post("/teams/:teamId/projects", protect, async (req, res) => {
  const project = await Project.create({
    name: req.body.name,
    teamId: req.params.teamId
  });

  res.json(project);
});

// vulnerable GET (your BAC bug)
router.get("/teams/:teamId/projects/:projectId", protect, async (req, res) => {
  const project = await Project.findById(req.params.projectId);

  res.json(project);
});

export default router;

