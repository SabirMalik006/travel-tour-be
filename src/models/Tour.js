import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  avatar:  { type: String, default: '' },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 1000 },
}, { timestamps: true });

const tourSchema = new mongoose.Schema({
  title:       { type: String, required: [true, 'Title is required'], trim: true },
  slug:        { type: String, unique: true, lowercase: true },
  country:     { type: String, required: true },
  continent:   { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['adventure', 'beach', 'cultural', 'safari', 'nature', 'mountain'],
  },
  duration:    { type: String, required: true },   // e.g. "14 days"
  durationDays:{ type: Number, required: true },   // numeric for sorting
  price:       { type: Number, required: true, min: 0 },
  maxGroupSize:{ type: Number, required: true },
  minGroupSize:{ type: Number, default: 1 },
  difficulty: {
    type: String,
    enum: ['Easy', 'Moderate', 'Challenging'],
    required: true,
  },
  description: { type: String, required: true },
  highlights:  [{ type: String }],
  included:    [{ type: String }],
  notIncluded: [{ type: String }],
  images:      [{ type: String }],          // array of image URLs
  coverImage:  { type: String, required: true },
  featured:    { type: Boolean, default: false },
  active:      { type: Boolean, default: true },

  // Virtual-backed rating stats
  ratingsAverage: { type: Number, default: 0, min: 0, max: 5, set: v => Math.round(v * 10) / 10 },
  ratingsCount:   { type: Number, default: 0 },

  reviews: [reviewSchema],

  // Departure dates
  departureDates: [{ type: Date }],

  // Meeting point / location
  startLocation: { type: String },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

// Auto-generate slug from title
tourSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

// Recalculate ratings when reviews change
tourSchema.methods.calcAverageRatings = function () {
  if (this.reviews.length === 0) {
    this.ratingsAverage = 0;
    this.ratingsCount   = 0;
  } else {
    const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
    this.ratingsAverage = sum / this.reviews.length;
    this.ratingsCount   = this.reviews.length;
  }
};

// Indexes for common queries
tourSchema.index({ price: 1, ratingsAverage: -1 });
tourSchema.index({ category: 1 });
tourSchema.index({ country: 1 });
tourSchema.index({ featured: 1 });

export default mongoose.model('Tour', tourSchema);
