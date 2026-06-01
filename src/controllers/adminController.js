import User from '../models/User.js';
import Tour from '../models/Tour.js';
import Booking from '../models/Booking.js';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import Destination from '../models/Destination.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import { APIFeatures } from '../utils/apiFeatures.js';
import cloudinary from '../config/cloudinary.js';

// @desc   Dashboard overview stats
// @route  GET /api/admin/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [users, tours, bookings, revenue, newContacts, subscribers, recentBookings, destinations] = await Promise.all([
    User.countDocuments(),
    Tour.countDocuments({ active: true }),
    Booking.countDocuments(),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Contact.countDocuments({ status: 'new' }),
    Newsletter.countDocuments({ active: true }),
    Booking.find().sort('-createdAt').limit(5)
      .populate('tour', 'title country'),
    Destination.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      tours,
      bookings,
      totalRevenue:   revenue[0]?.total || 0,
      newContacts,
      subscribers,
      recentBookings,
      destinations,
    },
  });
});

// ... existing user functions ...

// @desc   Get all destinations (admin)
// @route  GET /api/admin/destinations
export const getAllDestinations = asyncHandler(async (req, res) => {
  const destinations = await Destination.find().sort('-createdAt');
  res.status(200).json({ success: true, count: destinations.length, data: destinations });
});

// @desc   Create destination (admin)
// @route  POST /api/admin/destinations
export const createDestination = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            folder: 'tip-and-torn/destinations', 
            transformation: [{ width: 800, height: 600, crop: 'fill', quality: 'auto' }] 
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file.buffer);
      });
      req.body.image = result.secure_url;
    } catch (err) {
      return next(new ErrorResponse(`Image upload failed: ${err.message}`, 500));
    }
  } else if (req.body.image && typeof req.body.image === 'string' && req.body.image.startsWith('http')) {
    // Image is already a URL from frontend link option
  } else {
    return next(new ErrorResponse('Please upload a destination image', 400));
  }

  // Convert string booleans from FormData
  if (req.body.featured === 'true') req.body.featured = true;
  if (req.body.featured === 'false') req.body.featured = false;
  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  const destination = await Destination.create(req.body);
  res.status(201).json({ success: true, data: destination });
});

// @desc   Update destination (admin)
// @route  PUT /api/admin/destinations/:id
export const updateDestination = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            folder: 'tip-and-torn/destinations', 
            transformation: [{ width: 800, height: 600, crop: 'fill', quality: 'auto' }] 
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file.buffer);
      });
      req.body.image = result.secure_url;
    } catch (err) {
      return next(new ErrorResponse(`Image upload failed: ${err.message}`, 500));
    }
  }

  // Convert string booleans from FormData
  if (req.body.featured === 'true') req.body.featured = true;
  if (req.body.featured === 'false') req.body.featured = false;
  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  const destination = await Destination.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!destination) {
    return next(new ErrorResponse('Destination not found', 404));
  }

  res.status(200).json({ success: true, data: destination });
});

// @desc   Delete destination (admin)
// @route  DELETE /api/admin/destinations/:id
export const deleteDestination = asyncHandler(async (req, res, next) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) return next(new ErrorResponse('Destination not found', 404));
  await destination.deleteOne();
  res.status(200).json({ success: true, message: 'Destination deleted' });
});

// @desc   Get all contact messages (admin)
// @route  GET /api/admin/messages
export const getAllMessages = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Contact.find(), req.query)
    .filter().sort().paginate();
  const messages = await features.query;
  const total = await Contact.countDocuments();
  res.status(200).json({ success: true, count: messages.length, total, data: messages });
});

// @desc   Update message status (admin)
// @route  PUT /api/admin/messages/:id
export const updateMessageStatus = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, repliedBy: req.user.id, repliedAt: Date.now(), replyNote: req.body.replyNote },
    { new: true }
  );
  if (!contact) return next(new ErrorResponse('Message not found', 404));
  res.status(200).json({ success: true, data: contact });
});

// @desc   Delete message (admin)
// @route  DELETE /api/admin/messages/:id
export const deleteMessage = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) return next(new ErrorResponse('Message not found', 404));
  await contact.deleteOne();
  res.status(200).json({ success: true, message: 'Message deleted' });
});

// @desc   Get all users (admin)
// @route  GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const features = new APIFeatures(User.find(), req.query)
    .filter().sort().paginate();
  const users = await features.query;
  const total = await User.countDocuments();
  res.status(200).json({ success: true, count: users.length, total, data: users });
});

// @desc   Get single user (admin)
// @route  GET /api/admin/users/:id
export const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).populate('wishlist', 'title coverImage');
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

// @desc   Update user role / status (admin)
// @route  PUT /api/admin/users/:id
export const updateUser = asyncHandler(async (req, res, next) => {
  const allowed = { role: req.body.role, isVerified: req.body.isVerified };
  const user = await User.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true });
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, data: user });
});

// @desc   Delete user (admin)
// @route  DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted' });
});

// @desc   Create user (admin)
// @route  POST /api/admin/users
export const createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ success: true, data: user });
});

// @desc   Get newsletter subscribers (admin)
// @route  GET /api/admin/subscribers
export const getSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find({ active: true }).sort('-createdAt');
  res.status(200).json({ success: true, count: subscribers.length, data: subscribers });
});
