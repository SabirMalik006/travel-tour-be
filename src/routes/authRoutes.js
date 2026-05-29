import express from 'express';
import { body } from 'express-validator';
import {
  register, login, logout, getMe,
  updateProfile, changePassword,
  forgotPassword, resetPassword, toggleWishlist,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
];
const loginRules = [
  body('email').trim().isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/register',        registerRules, validate, register);
router.post('/login',           loginRules,    validate, login);
router.post('/logout',          protect, logout);
router.get('/me',               protect, getMe);
router.put('/updateprofile',    protect, updateProfile);
router.put('/changepassword',   protect, changePassword);
router.post('/forgotpassword',  forgotPassword);
router.put('/resetpassword/:token', resetPassword);
router.put('/wishlist/:tourId', protect, toggleWishlist);

export default router;
