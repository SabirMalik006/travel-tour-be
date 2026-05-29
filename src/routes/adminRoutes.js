import express from 'express';
import {
  getDashboardStats,
  getAllUsers, createUser, getUser, updateUser, deleteUser, getSubscribers,
  getAllDestinations, createDestination, updateDestination, deleteDestination,
  getAllMessages, updateMessageStatus,
} from '../controllers/adminController.js';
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

// Messages
router.get('/messages', getAllMessages);
router.put('/messages/:id', updateMessageStatus);

export default router;
