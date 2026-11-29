import mongoose from "mongoose"

const supportSchema = mongoose.Schema(
    {
        email: { type: String, trim: true },
        message: { type: String, required: true, trim: true },
    },
    { timestamps: true } 
);

export default mongoose.model("Support", supportSchema);