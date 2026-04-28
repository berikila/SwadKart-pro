import mongoose from "mongoose";
import User from "./models/userModel.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const testUsers = [
    { name: "Admin", email: "admin@example.com", phone: "9000000001", password: "admin123", role: "admin" },
    { name: "Foodie User", email: "user@example.com", phone: "9000000002", password: "user123", role: "user" },
    { name: "Pizza Palace", email: "owner@example.com", phone: "9000000003", password: "owner123", role: "restaurant_owner" },
    { name: "Rider Raj", email: "rider@example.com", phone: "9000000004", password: "rider123", role: "delivery_partner" },
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing test users
    const emails = testUsers.map(u => u.email);
    await User.deleteMany({ email: { $in: emails } });
    console.log("Cleared existing test users\n");

    // Hash passwords (insertMany skips pre-save hooks) and mark verified
    const hashedUsers = await Promise.all(testUsers.map(async (u) => ({
        ...u,
        password: await bcrypt.hash(u.password, 10),
        isVerified: true,
    })));

    const inserted = await User.insertMany(hashedUsers);
    console.log(`Inserted ${inserted.length} test users:\n`);

    for (const user of inserted) {
      const original = testUsers.find(t => t.email === user.email);
      console.log(`  [${user.role}]   ${user.name} <${user.email}>   -- password: ${original.password}`);
    }

    console.log("\nDone! 🎉\n");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
}

seedDB();
