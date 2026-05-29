import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import { APIFeatures } from '../utils/apiFeatures.js';
import cloudinary from '../config/cloudinary.js';

// @desc   Get all tours (with filter/sort/search/paginate)
// @route  GET /api/tours
export const getAllTours = asyncHandler(async (req, res) => {
  const total    = await Tour.countDocuments({ active: true });
  const features = new APIFeatures(Tour.find({ active: true }), req.query)
    .filter()
    .search(['title', 'country', 'description', 'category'])
    .sort()
    .fields()
    .paginate();

  const tours = await features.query;

  res.status(200).json({
    success: true,
    count:   tours.length,
    total,
    page:    features.page,
    pages:   Math.ceil(total / features.limit),
    data:    tours,
  });
});

// @desc   Get single tour by id or slug
// @route  GET /api/tours/:id
export const getTour = asyncHandler(async (req, res, next) => {
  const query = req.params.id.match(/^[a-f\d]{24}$/i)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const tour = await Tour.findOne({ ...query, active: true })
    .populate('reviews.user', 'name avatar');

  if (!tour) return next(new ErrorResponse('Tour not found', 404));
  res.status(200).json({ success: true, data: tour });
});

// @desc   Get featured tours
// @route  GET /api/tours/featured
export const getFeaturedTours = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 6;
  const tours = await Tour.find({ featured: true, active: true })
    .sort('-ratingsAverage')
    .limit(limit)
    .select('title slug country category duration price coverImage ratingsAverage ratingsCount featured difficulty');

  res.status(200).json({ success: true, count: tours.length, data: tours });
});

// @desc   Get tours stats / category summary
// @route  GET /api/tours/stats
export const getTourStats = asyncHandler(async (req, res) => {
  const stats = await Tour.aggregate([
    { $match: { active: true } },
    { $group: {
      _id:          '$category',
      count:        { $sum: 1 },
      avgPrice:     { $avg: '$price' },
      minPrice:     { $min: '$price' },
      maxPrice:     { $max: '$price' },
      avgRating:    { $avg: '$ratingsAverage' },
    }},
    { $sort: { count: -1 } },
  ]);

  const totals = await Tour.aggregate([
    { $match: { active: true } },
    { $group: {
      _id:        null,
      totalTours: { $sum: 1 },
      avgPrice:   { $avg: '$price' },
      countries:  { $addToSet: '$country' },
    }},
    { $project: { _id: 0, totalTours: 1, avgPrice: 1, totalCountries: { $size: '$countries' } } },
  ]);

  res.status(200).json({ success: true, data: { byCategory: stats, totals: totals[0] } });
});

// @desc   Get unique destinations (country + continent)
// @route  GET /api/tours/destinations
export const getDestinations = asyncHandler(async (req, res) => {
  const destinations = await Tour.aggregate([
    { $match: { active: true } },
    { $group: {
      _id:       '$country',
      continent: { $first: '$continent' },
      count:     { $sum: 1 },
      image:     { $first: '$coverImage' },
      avgRating: { $avg: '$ratingsAverage' },
    }},
    { $project: { _id: 0, name: '$_id', continent: 1, count: 1, image: 1, avgRating: 1 } },
    { $sort: { count: -1 } },
  ]);
  res.status(200).json({ success: true, count: destinations.length, data: destinations });
});

// @desc   Create tour (admin)
// @route  POST /api/tours
export const createTour = asyncHandler(async (req, res, next) => {
  req.body.createdBy = req.user.id;

  // Helper for Cloudinary upload
  const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: `tip-and-torn/${folder}`, transformation: [{ quality: 'auto' }] },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(file.buffer);
    });
  };

  // Handle cover image upload
  if (req.files?.coverImage) {
    try {
      const result = await uploadToCloudinary(req.files.coverImage[0], 'tours');
      req.body.coverImage = result.secure_url;
    } catch (err) {
      return next(new ErrorResponse(`Cover image upload failed: ${err.message}`, 500));
    }
  } else if (req.body.coverImage && typeof req.body.coverImage === 'string' && req.body.coverImage.startsWith('http')) {
    // coverImage is already a URL from frontend link option
  } else {
    return next(new ErrorResponse('Please upload a cover image', 400));
  }

  // Handle additional images
  if (req.files?.images) {
    try {
      const uploadPromises = req.files.images.map(file => uploadToCloudinary(file, 'tours'));
      const results = await Promise.all(uploadPromises);
      req.body.images = results.map(r => r.secure_url);
    } catch (err) {
      return next(new ErrorResponse(`Additional images upload failed: ${err.message}`, 500));
    }
  }

  // Cast numeric fields and handle arrays from FormData
  const numericFields = ['price', 'durationDays', 'maxGroupSize', 'minGroupSize', 'ratingsAverage', 'ratingsCount'];
  numericFields.forEach(field => {
    if (req.body[field] !== undefined) req.body[field] = Number(req.body[field]);
  });

  // Convert string booleans
  if (req.body.featured === 'true') req.body.featured = true;
  if (req.body.featured === 'false') req.body.featured = false;
  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  // Process comma-separated strings
  const arrayFields = ['highlights', 'included', 'notIncluded', 'departureDates'];
  arrayFields.forEach(field => {
    if (typeof req.body[field] === 'string' && req.body[field].trim() !== '') {
      req.body[field] = req.body[field].split(',').map(s => s.trim());
    } else if (typeof req.body[field] === 'string' && req.body[field].trim() === '') {
      req.body[field] = [];
    }
  });

  const tour = await Tour.create(req.body);
  res.status(201).json({ success: true, data: tour });
});

// @desc   Update tour (admin)
// @route  PUT /api/tours/:id
export const updateTour = asyncHandler(async (req, res, next) => {
  let tour = await Tour.findById(req.params.id);
  if (!tour) return next(new ErrorResponse('Tour not found', 404));

  // Helper for Cloudinary upload
  const uploadToCloudinary = (file, folder) => {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: `tip-and-torn/${folder}`, transformation: [{ quality: 'auto' }] },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(file.buffer);
    });
  };

  // Handle new cover image
  if (req.files?.coverImage) {
    try {
      const result = await uploadToCloudinary(req.files.coverImage[0], 'tours');
      req.body.coverImage = result.secure_url;
    } catch (err) {
      return next(new ErrorResponse(`Cover image update failed: ${err.message}`, 500));
    }
  }

  // Handle new additional images
  let updatedImages = [];
  if (req.body.existingImages) {
    updatedImages = Array.isArray(req.body.existingImages) 
      ? req.body.existingImages 
      : [req.body.existingImages];
  }

  if (req.files?.images) {
    try {
      const uploadPromises = req.files.images.map(file => uploadToCloudinary(file, 'tours'));
      const results = await Promise.all(uploadPromises);
      const newImageUrls = results.map(r => r.secure_url);
      updatedImages = [...updatedImages, ...newImageUrls];
    } catch (err) {
      return next(new ErrorResponse(`Additional images update failed: ${err.message}`, 500));
    }
  }

  if (updatedImages.length > 0 || req.files?.images || req.body.existingImages) {
    req.body.images = updatedImages;
  }

  // Cast numeric fields
  const numericFields = ['price', 'durationDays', 'maxGroupSize', 'minGroupSize', 'ratingsAverage', 'ratingsCount'];
  numericFields.forEach(field => {
    if (req.body[field] !== undefined) req.body[field] = Number(req.body[field]);
  });

  // Convert string booleans
  if (req.body.featured === 'true') req.body.featured = true;
  if (req.body.featured === 'false') req.body.featured = false;
  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  // Process comma-separated strings
  const arrayFields = ['highlights', 'included', 'notIncluded', 'departureDates'];
  arrayFields.forEach(field => {
    if (typeof req.body[field] === 'string' && req.body[field].trim() !== '') {
      req.body[field] = req.body[field].split(',').map(s => s.trim());
    } else if (typeof req.body[field] === 'string' && req.body[field].trim() === '') {
      req.body[field] = [];
    }
  });

  tour = await Tour.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.status(200).json({ success: true, data: tour });
});

// @desc   Delete tour (admin — soft delete)
// @route  DELETE /api/tours/:id
export const deleteTour = asyncHandler(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);
  if (!tour) return next(new ErrorResponse('Tour not found', 404));
  await Tour.findByIdAndUpdate(req.params.id, { active: false });
  res.status(200).json({ success: true, message: 'Tour deleted' });
});

// ─── Reviews ─────────────────────────────────────────────────────────────────

// @desc   Add review to tour
// @route  POST /api/tours/:id/reviews
export const addReview = asyncHandler(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);
  if (!tour) return next(new ErrorResponse('Tour not found', 404));

  // One review per user per tour
  const already = tour.reviews.find(r => r.user.toString() === req.user.id);
  if (already) return next(new ErrorResponse('You have already reviewed this tour', 400));

  tour.reviews.push({
    user:    req.user.id,
    name:    req.user.name,
    avatar:  req.user.avatar,
    rating:  req.body.rating,
    comment: req.body.comment,
  });

  tour.calcAverageRatings();
  await tour.save();
  res.status(201).json({ success: true, data: tour.reviews.at(-1) });
});

// @desc   Delete own review
// @route  DELETE /api/tours/:id/reviews/:reviewId
export const deleteReview = asyncHandler(async (req, res, next) => {
  const tour   = await Tour.findById(req.params.id);
  if (!tour) return next(new ErrorResponse('Tour not found', 404));

  const review = tour.reviews.id(req.params.reviewId);
  if (!review) return next(new ErrorResponse('Review not found', 404));

  const isOwner = review.user.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return next(new ErrorResponse('Not authorised', 403));

  review.deleteOne();
  tour.calcAverageRatings();
  await tour.save();
  res.status(200).json({ success: true, message: 'Review deleted' });
});
