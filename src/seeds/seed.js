import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Tour from '../models/Tour.js';
import User from '../models/User.js';

dotenv.config();

const toursData = [
  {
    title: 'Himalayan Trek Adventure',
    country: 'Nepal', continent: 'Asia',
    category: 'adventure', duration: '14 days', durationDays: 14,
    price: 2899, maxGroupSize: 12, minGroupSize: 4, difficulty: 'Challenging',
    description: 'Trek through the world\'s most iconic mountain range. Experience Everest Base Camp, ancient monasteries, and the warmth of Sherpa culture.',
    highlights: ['Everest Base Camp', 'Namche Bazaar', 'Tengboche Monastery', 'Khumbu Glacier'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support', 'Tour briefing pack'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses', 'Tips & gratuities'],
    coverImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1526168637929-a7f98451ddb0?w=800&q=80'],
    featured: true, ratingsAverage: 4.9, ratingsCount: 124,
    startLocation: 'Kathmandu, Nepal',
  },
  {
    title: 'Serengeti Safari Experience',
    country: 'Kenya', continent: 'Africa',
    category: 'safari', duration: '10 days', durationDays: 10,
    price: 4599, maxGroupSize: 10, minGroupSize: 2, difficulty: 'Easy',
    description: 'Witness the Great Migration across the Serengeti plains. Encounter the Big Five in their natural habitat.',
    highlights: ['Great Migration', 'Masai Mara', 'Ngorongoro Crater', 'Amboseli'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support', 'Tour briefing pack'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80',
    images: [],
    featured: true, ratingsAverage: 5.0, ratingsCount: 89,
    startLocation: 'Nairobi, Kenya',
  },
  {
    title: 'Iceland Northern Lights',
    country: 'Iceland', continent: 'Europe',
    category: 'nature', duration: '8 days', durationDays: 8,
    price: 3299, maxGroupSize: 14, minGroupSize: 2, difficulty: 'Moderate',
    description: 'Chase the Aurora Borealis across Iceland\'s dramatic landscapes of glaciers, geysers, and volcanic beaches.',
    highlights: ['Aurora Borealis', 'Blue Lagoon', 'Golden Circle', 'Jokulsarlon Glacier'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80',
    images: [],
    featured: true, ratingsAverage: 4.8, ratingsCount: 156,
    startLocation: 'Reykjavik, Iceland',
  },
  {
    title: 'Machu Picchu Discovery',
    country: 'Peru', continent: 'South America',
    category: 'cultural', duration: '12 days', durationDays: 12,
    price: 3199, maxGroupSize: 16, minGroupSize: 4, difficulty: 'Moderate',
    description: 'Explore the legendary Incan citadel and trek the classic Inca Trail through cloud forests and mountain passes.',
    highlights: ['Machu Picchu', 'Inca Trail', 'Cusco', 'Sacred Valley'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800&q=80',
    images: [],
    featured: false, ratingsAverage: 4.9, ratingsCount: 201,
    startLocation: 'Lima, Peru',
  },
  {
    title: 'Japan Cherry Blossom Tour',
    country: 'Japan', continent: 'Asia',
    category: 'cultural', duration: '11 days', durationDays: 11,
    price: 3899, maxGroupSize: 16, minGroupSize: 4, difficulty: 'Easy',
    description: 'Experience Japan in full bloom. From ancient temples of Kyoto to the neon streets of Tokyo during cherry blossom season.',
    highlights: ['Kyoto Temples', 'Mount Fuji', 'Tokyo', 'Nara Deer Park'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80',
    images: [],
    featured: true, ratingsAverage: 4.9, ratingsCount: 178,
    startLocation: 'Tokyo, Japan',
  },
  {
    title: 'Greek Islands Odyssey',
    country: 'Greece', continent: 'Europe',
    category: 'beach', duration: '9 days', durationDays: 9,
    price: 2799, maxGroupSize: 14, minGroupSize: 2, difficulty: 'Easy',
    description: 'Sail through the Aegean discovering Santorini\'s volcanic beauty, Mykonos\' vibrant nightlife, and hidden gems.',
    highlights: ['Santorini', 'Mykonos', 'Delos', 'Rhodes Old Town'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80',
    images: [],
    featured: false, ratingsAverage: 4.7, ratingsCount: 143,
    startLocation: 'Athens, Greece',
  },
  {
    title: 'Patagonia Wild Trek',
    country: 'Argentina', continent: 'South America',
    category: 'adventure', duration: '15 days', durationDays: 15,
    price: 4199, maxGroupSize: 10, minGroupSize: 4, difficulty: 'Challenging',
    description: 'Journey to the ends of the Earth through Patagonia\'s raw, untamed wilderness of glaciers and granite peaks.',
    highlights: ['Torres del Paine', 'Perito Moreno Glacier', 'El Calafate', 'Ushuaia'],
    included: ['Accommodation', 'Expert local guide', 'All ground transfers', 'Welcome dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Personal expenses'],
    coverImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    images: [],
    featured: false, ratingsAverage: 4.8, ratingsCount: 67,
    startLocation: 'Buenos Aires, Argentina',
  },
  {
    title: 'Maldives Luxury Escape',
    country: 'Maldives', continent: 'Asia',
    category: 'beach', duration: '7 days', durationDays: 7,
    price: 5499, maxGroupSize: 8, minGroupSize: 2, difficulty: 'Easy',
    description: 'Indulge in pure paradise with overwater bungalows, crystal lagoons, and vibrant coral reefs.',
    highlights: ['Overwater Villas', 'Snorkeling', 'Sunset Cruise', 'Dolphin Watching'],
    included: ['Overwater Villa', 'Expert dive guide', 'All transfers', 'Breakfast & Dinner', 'Emergency support'],
    notIncluded: ['International flights', 'Travel insurance', 'Alcoholic beverages'],
    coverImage: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80',
    images: [],
    featured: true, ratingsAverage: 5.0, ratingsCount: 112,
    startLocation: 'Malé, Maldives',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Tour.deleteMany();
    await User.deleteMany();
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name:       'Admin User',
      email:      'admin@tipandtorn.com',
      password:   'admin123456',
      role:       'admin',
      isVerified: true,
    });
    console.log(`👤 Admin created: ${admin.email}`);

    // Create test user
    const user = await User.create({
      name:       'Test User',
      email:      'user@tipandtorn.com',
      password:   'user123456',
      role:       'user',
      isVerified: true,
    });
    console.log(`👤 Test user created: ${user.email}`);

    // Seed tours
    const tours = await Tour.insertMany(toursData.map(t => ({ ...t, createdBy: admin._id })));
    console.log(`🌍 ${tours.length} tours seeded`);

    console.log('\n✅ Seed complete!\n');
    console.log('Admin   → admin@tipandtorn.com   / admin123456');
    console.log('User    → user@tipandtorn.com    / user123456\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
