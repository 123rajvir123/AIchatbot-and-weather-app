import mongoose from "mongoose";

const HistorySchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const History = mongoose.model("History", HistorySchema);

export default History;
