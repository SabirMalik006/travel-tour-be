import Category from '../models/Category.js';
import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import cloudinary from '../config/cloudinary.js';

// @desc   Get all categories
// @route  GET /api/categories
export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ active: true }).sort('name');
  
  // Optional: Count tours for each category
  const categoriesWithCount = await Promise.all(categories.map(async (cat) => {
    const count = await Tour.countDocuments({ category: cat.slug, active: true });
    return {
      ...cat._doc,
      tourCount: count
    };
  }));

  res.status(200).json({ success: true, count: categories.length, data: categoriesWithCount });
});

// @desc   Get all categories (Admin)
// @route  GET /api/admin/categories
export const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('-createdAt');
  res.status(200).json({ success: true, count: categories.length, data: categories });
});

// @desc   Create category (Admin)
// @route  POST /api/admin/categories
export const createCategory = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            folder: 'tip-and-torn/categories', 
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
  } else if (!req.body.image) {
    return next(new ErrorResponse('Please upload a category image', 400));
  }

  // Convert string booleans from FormData
  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

// @desc   Update category (Admin)
// @route  PUT /api/admin/categories/:id
export const updateCategory = asyncHandler(async (req, res, next) => {
  if (req.file) {
    try {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            folder: 'tip-and-torn/categories', 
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

  if (req.body.active === 'true') req.body.active = true;
  if (req.body.active === 'false') req.body.active = false;

  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return next(new ErrorResponse('Category not found', 404));
  }

  res.status(200).json({ success: true, data: category });
});

// @desc   Delete category (Admin)
// @route  DELETE /api/admin/categories/:id
export const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) return next(new ErrorResponse('Category not found', 404));
  
  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted' });
});
