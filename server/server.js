import express from "express";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/project.js";
import teamsRoutes from "./routes/teams.js";
const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/patchquest");

app.use("/api/auth", authRoutes);
app.use("/api", projectRoutes);
app.use("/api", teamsRoutes);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(3000, () => console.log("Server running"));

