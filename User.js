import mongoose from "mongoose";
import User from "./User.js";

const userSchema = new mongoose.Schema(
  {
    googleId:   { type: String, required: true, index: true, unique: true },
    name:       { type: String },         // <— dashboard expects "name"
    displayName:{ type: String },         // keep for completeness
    email:      { type: String, index: true },
    image:      { type: String },
    role:       { type: String, default: "brand" }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
