import mongoose from 'mongoose';
import { hash } from 'bcryptjs';

const resetTokenSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  token: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    expires: 3600,
    default: Date.now,
  },
});

resetTokenSchema.pre('save', async function (next) {
  if (this.isModified('token')) {
    this.token = await hash(this.token, 10);
  }
  next();
});

const ResetToken =
  mongoose.models.ResetToken || mongoose.model('ResetToken', resetTokenSchema);

export default ResetToken;
