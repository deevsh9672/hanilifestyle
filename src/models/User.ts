import mongoose, { Schema, model, models } from "mongoose";

const AddressSchema = new Schema(
  {
    label: { type: String, default: "Home", trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, default: "", trim: true },
    landmark: { type: String, default: "", trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    phone: { type: String, trim: true, unique: true, sparse: true },
    passwordHash: { type: String, required: false },
    role: {
      type: String,
      enum: ["CUSTOMER", "OWNER", "STAFF"],
      default: "CUSTOMER",
      index: true,
    },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false, index: true },
    addresses: { type: [AddressSchema], default: [] },
    passwordReset: {
      tokenHash: { type: String },
      expiresAt: { type: Date },
    },
    otp: {
      codeHash: { type: String },
      purpose: { type: String, enum: ["LOGIN", "VERIFY"] },
      expiresAt: { type: Date },
      attempts: { type: Number, default: 0 },
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1, isBlocked: 1, createdAt: -1 });

export const User = models.User || model("User", UserSchema);
export type UserDoc = mongoose.InferSchemaType<typeof UserSchema> & { _id: mongoose.Types.ObjectId };
