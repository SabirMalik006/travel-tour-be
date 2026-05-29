import express from 'express';
import { body } from 'express-validator';
import {
  getAllTours, getTour, createTour, updateTour, deleteTour,
  getFeaturedTours, getTourStats, getDestinations,
  addReview, deleteReview,
} from '../controllers/tourController.js';
import { getAllDestinations } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const tourRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('price').isNumeric().withMessage('Price must be a number'),
];

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
  body('comment').trim().notEmpty().withMessage('Comment is required'),
];

// Public routes
router.get('/',            getAllTours);
router.get('/featured',    getFeaturedTours);
router.get('/stats',       getTourStats);
router.get('/destinations',getDestinations);
router.get('/all-destinations', getAllDestinations);
router.get('/:id',         getTour);

// Protected (user)
router.post('/:id/reviews',           protect, reviewRules, validate, addReview);
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

// Admin only
router.post('/',   protect, authorize('admin'), upload.fields([{ name: 'coverImage', maxCount: 1 }, { name: 'images', maxCount: 5 }]), tourRules, validate, createTour);
router.put('/:id', protect, authorize('admin'), upload.fields([{ name: 'coverImage', maxCount: 1 }, { name: 'images', maxCount: 5 }]), updateTour);
router.delete('/:id', protect, authorize('admin'), deleteTour);

export default router;
