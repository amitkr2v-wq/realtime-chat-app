import mongoose from "mongoose";
const messageSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, maxlength: 30 },
  room: { type: String, required: true, trim: true, maxlength: 40 },
  text: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });
export default mongoose.model("Message", messageSchema);
