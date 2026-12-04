// Data access with Mongoose. Routes only talk to these functions,
// so tests can swap in an in-memory version.
import mongoose from "mongoose";
import { User, Application } from "../models/index.js";

let conn = null;
export async function connect(uri) {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (conn) return conn; // reuse the connection between serverless calls
  conn = await mongoose.connect(uri, { dbName: "devtrack", serverSelectionTimeoutMS: 8000 });
  return conn;
}

const clean = (d) => (d ? { ...d, id: String(d._id), _id: undefined, __v: undefined } : null);

export const mongoRepos = {
  users: {
    findByEmail: (email) => User.findOne({ email }).lean(),
    findById: async (id) => clean(await User.findById(id, { passwordHash: 0 }).lean()),
    create: async (data) => clean((await User.create(data)).toObject()),
  },
  applications: {
    list: async (user, status) =>
      (await Application.find({ user, ...(status ? { status } : {}) }).sort({ updatedAt: -1 }).lean()).map(clean),
    create: async (user, data) => clean((await Application.create({ ...data, user })).toObject()),
    update: async (user, id, data) =>
      clean(await Application.findOneAndUpdate({ _id: id, user }, data, { new: true, runValidators: true }).lean()),
    remove: async (user, id) => (await Application.deleteOne({ _id: id, user })).deletedCount === 1,
    stats: async (user) => {
      const rows = await Application.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(user) } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]);
      return Object.fromEntries(rows.map((r) => [r._id, r.count]));
    },
  },
};
