import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema({
  name:      { type: String, required: [true, 'Name is required'], unique: true, trim: true },
  continent: { type: String, required: true },
  image:     { type: String, required: true },
  active:    { type: Boolean, default: true },
  featured:  { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Destination', destinationSchema);
