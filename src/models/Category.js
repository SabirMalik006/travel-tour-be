import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    unique: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true
  },
  icon: {
    type: String,
    default: '🌍'
  },
  image: {
    type: String,
    required: [true, 'Image is required']
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Generate slug from name
categorySchema.pre('save', function(next) {
  this.slug = this.name.toLowerCase().replace(/[^\w ]+/g, '').replace(/ +/g, '-');
  next();
});

export default mongoose.model('Category', categorySchema);
