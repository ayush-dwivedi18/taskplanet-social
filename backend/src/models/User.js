const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User schema — stored strictly in the `users` collection.
 * Note: This application uses ONLY two MongoDB collections: `users` and `posts`.
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username cannot exceed 24 characters'],
      match: [
        /^[a-zA-Z0-9._-]+$/,
        'Username may only contain letters, numbers, dots, underscores, and hyphens',
      ],
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      select: false,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [160, 'Bio cannot exceed 160 characters'],
      default: '',
    },
  },
  {
    collection: 'users',
    timestamps: true,
  }
);

// Hash password before saving whenever it is new or modified (async style compatible with Mongoose 9+)
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare candidate plaintext password against stored bcrypt hash
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Return safe public representation without internal or sensitive fields
userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    username: this.username,
    email: this.email,
    bio: this.bio || '',
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
