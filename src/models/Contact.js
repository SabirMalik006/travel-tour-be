import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, required: true, lowercase: true },
  phone:   { type: String },
  subject: { type: String, required: true },
  message: { type: String, required: true, maxlength: 2000 },
  tour:    { type: String },   // optional: which tour they enquired about
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'closed'],
    default: 'new',
  },
  repliedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  repliedAt:  Date,
  replyNote:  String,
}, { timestamps: true });

contactSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Contact', contactSchema);
