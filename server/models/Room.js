import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        joinCode: { type: String, required: true, unique: true },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
    { timestamps: true }
);

export default mongoose.model("Room", roomSchema);