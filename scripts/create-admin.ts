import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User";

async function createAdmin() {
  const uri = process.env.MONGODB_URI;
  const email = (process.env.OWNER_EMAIL || "").trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD || "";
  const name = process.env.OWNER_NAME || "Hani Life Style Owner";
  const phone = process.env.OWNER_PHONE || "+918824638410";

  if (!uri) {
    console.error("ERROR: MONGODB_URI must be set in .env");
    process.exit(1);
  }
  if (!email || !password || password.length < 8) {
    console.error("ERROR: Set OWNER_EMAIL and OWNER_PASSWORD (min 8 chars) in .env");
    process.exit(1);
  }

  await mongoose.connect(uri);
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name,
        email,
        phone,
        passwordHash,
        role: "OWNER",
        isEmailVerified: true,
        isBlocked: false,
      },
    },
    { upsert: true, new: true }
  );

  console.log(`✓ OWNER account ready: ${user.email} (id: ${user._id})`);
  await mongoose.disconnect();
}

createAdmin().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
