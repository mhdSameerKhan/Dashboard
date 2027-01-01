import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import type { IUser } from '../types/index.js';
import { BCRYPT_SALT_ROUNDS, USER_ROLES } from '../constants/index.js';
import { jsonOptions } from '../utils/jsonOptions.js';

// ─── Schema ───────────────────────────────────────────────────────────────────

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Never return password by default
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    avatarUrl: {
      type: String,
      default: undefined,
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.MEMBER,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshTokens: {
      type: [String],
      default: [],
      select: false, // Never return refresh tokens by default
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save Hook: Hash Password ─────────────────────────────────────────────

userSchema.pre('save', async function () {
  // Only hash if password was modified
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
});

// ─── Instance Methods ─────────────────────────────────────────────────────────

userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── JSON Transform ───────────────────────────────────────────────────────────
// Remove sensitive fields from JSON output (defense in depth)

userSchema.set('toJSON', {
  ...jsonOptions,
  transform: (doc: unknown, ret: object) => {
    const json = jsonOptions.transform(doc, ret);
    delete json.password;
    delete json.refreshTokens;
    delete json.passwordResetToken;
    delete json.passwordResetExpires;
    return json;
  },
});

// ─── Model ────────────────────────────────────────────────────────────────────

export const User = mongoose.model<IUser>('User', userSchema);
