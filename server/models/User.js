import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    role: { type: String, enum: ['client', 'admin'], default: 'client' },

    // Password reset: hidden from normal queries. Only a hash of the token is stored.
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    // Set when the password changes: logins issued before this moment stop working
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);