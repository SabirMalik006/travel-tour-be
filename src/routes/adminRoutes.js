import express from 'express';
import {
  getDashboardStats,
  getAllUsers, createUser, getUser, updateUser, deleteUser, getSubscribers,
  getAllDestinations, createDestination, updateDestination, deleteDestination,
  getAllMessages, updateMessageStatus, deleteMessage,
} from '../controllers/adminController.js';
import { 
  getAdminCategories as getCats, 
  createCategory as createCat, 
  updateCategory as updateCat, 
  deleteCategory as deleteCat 
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);

// Users
router.route('/users')
  .get(getAllUsers)
  .post(createUser);

router.route('/users/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

router.get('/subscribers', getSubscribers);

// Destinations
router.route('/destinations')
  .get(getAllDestinations)
  .post(upload.single('image'), createDestination);

router.route('/destinations/:id')
  .put(upload.single('image'), updateDestination)
  .delete(deleteDestination);

// Categories
router.route('/categories')
  .get(getCats)
  .post(upload.single('image'), createCat);

router.route('/categories/:id')
  .put(upload.single('image'), updateCat)
  .delete(deleteCat);

// Messages
router.get('/messages', getAllMessages);
router.route('/messages/:id')
  .put(updateMessageStatus)
  .delete(deleteMessage);

export default router;
