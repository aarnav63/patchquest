import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: String,
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team" }
});

export default mongoose.model("Project", projectSchema);