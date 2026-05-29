import crypto from 'crypto';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendToken from '../utils/sendToken.js';
import sendEmail from '../utils/sendEmail.js';

// @desc   Register user
// @route  POST /api/auth/register
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone } = req.body;

  const user = await User.create({ name, email, password, phone });

  sendToken(user, 201, res);
});

// @desc   Login user
// @route  POST /api/auth/login
export const login = asyncHandler(async (req, res, next) => {
  let { email, password } = req.body;

  if (!email || !password) return next(new ErrorResponse('Please provide email and password', 400));

  // Lowercase and trim email
  email = email.toLowerCase().trim();

  // Find user and select password
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    console.log(`Login failed: User not found with email ${email}`);
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if password matches
  const isMatch = await user.comparePassword(password);
  
  if (!isMatch) {
    console.log(`Login failed: Password mismatch for user ${email}`);
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  sendToken(user, 200, res);
});

// @desc   Logout user
// @route  POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', { expires: new Date(Date.now() + 5000), httpOnly: true });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// @desc   Get current logged in user
// @route  GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist', 'title coverImage price duration country');
  res.status(200).json({ success: true, data: user });
});

// @desc   Update profile
// @route  PUT /api/auth/updateprofile
export const updateProfile = asyncHandler(async (req, res, next) => {
  const allowed = { name: req.body.name, phone: req.body.phone };
  const user = await User.findByIdAndUpdate(req.user.id, allowed, { new: true, runValidators: true });
  res.status(200).json({ success: true, data: user });
});

// @desc   Change password
// @route  PUT /api/auth/changepassword
export const changePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  const { currentPassword, newPassword } = req.body;

  if (!(await user.comparePassword(currentPassword))) {
    return next(new ErrorResponse('Current password is incorrect', 400));
  }
  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);
});

// @desc   Forgot password — send reset email
// @route  POST /api/auth/forgotpassword
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(new ErrorResponse('No account with that email', 404));

  const resetToken = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken  = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  try {
    await sendEmail({
      to:      user.email,
      subject: 'Bloemfontein — Password Reset',
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password (expires in 10 minutes):</p>
        <a href="${resetUrl}" style="background:#C9A84C;color:#000;padding:12px 24px;text-decoration:none;display:inline-block;font-weight:600;">
          Reset Password
        </a>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });
    res.status(200).json({ success: true, message: 'Reset email sent' });
  } catch {
    user.resetPasswordToken = user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new ErrorResponse('Email could not be sent', 500));
  }
});

// @desc   Reset password
// @route  PUT /api/auth/resetpassword/:token
export const resetPassword = asyncHandler(async (req, res, next) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user   = await User.findOne({
    resetPasswordToken:  hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) return next(new ErrorResponse('Invalid or expired reset token', 400));

  user.password             = req.body.password;
  user.resetPasswordToken   = undefined;
  user.resetPasswordExpire  = undefined;
  await user.save();
  sendToken(user, 200, res);
});

// @desc   Toggle tour in wishlist
// @route  PUT /api/auth/wishlist/:tourId
export const toggleWishlist = asyncHandler(async (req, res, next) => {
  const user   = await User.findById(req.user.id);
  const tourId = req.params.tourId;
  const idx    = user.wishlist.indexOf(tourId);

  if (idx === -1) {
    user.wishlist.push(tourId);
  } else {
    user.wishlist.splice(idx, 1);
  }
  await user.save();
  res.status(200).json({ success: true, wishlist: user.wishlist });
});
