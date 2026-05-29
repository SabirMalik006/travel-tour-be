import express from 'express';
import { body } from 'express-validator';
import {
  submitContact, getAllContacts, updateContact,
  subscribeNewsletter, unsubscribeNewsletter,
} from '../controllers/contactController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const contactRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
];

router.post('/',   contactRules, validate, submitContact);
router.post('/newsletter', subscribeNewsletter);
router.get('/newsletter/unsubscribe/:token', unsubscribeNewsletter);

// Admin
router.get('/',       protect, authorize('admin'), getAllContacts);
router.put('/:id',    protect, authorize('admin'), updateContact);

export default router;
