import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/Category.js';

dotenv.config();

const categories = [
  {
    name: 'Adventure',
    slug: 'adventure',
    icon: '🏔️',
    image: 'https://images.unsplash.com/photo-1533240332313-0db49b459ad6?w=800&q=80',
    active: true
  },
  {
    name: 'Beach',
    slug: 'beach',
    icon: '🏖️',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    active: true
  },
  {
    name: 'Cultural',
    slug: 'cultural',
    icon: '🏛️',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
    active: true
  },
  {
    name: 'Safari',
    slug: 'safari',
    icon: '🦁',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80',
    active: true
  },
  {
    name: 'Nature',
    slug: 'nature',
    icon: '🌿',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
    active: true
  },
  {
    name: 'Mountain',
    slug: 'mountain',
    icon: '⛰️',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    active: true
  }
];

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing categories
    await Category.deleteMany();
    console.log('🗑️  Cleared existing categories');

    // Insert categories
    await Category.insertMany(categories);
    console.log(`✅ ${categories.length} categories seeded successfully!`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seedCategories();
