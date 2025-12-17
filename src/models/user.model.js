// models/user.model.js
const { Schema, model, models } = require('mongoose');

const UserSchema = new Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    roles: { type: [String], required: true, default: ['customer'] },
    mfa: { type: Schema.Types.Mixed },
    addresses: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ roles: 1 });

const UserModel = models.User || model('User', UserSchema);

module.exports = { UserModel };
