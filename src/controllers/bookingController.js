import Booking from '../models/Booking.js';
import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';
import { APIFeatures } from '../utils/apiFeatures.js';

// @desc   Create booking
// @route  POST /api/bookings
export const createBooking = asyncHandler(async (req, res, next) => {
  console.log('Booking Request Body:', req.body);
  const { tourId, fullName, email, phone, travelDate, guests, specialRequests } = req.body;

  if (!tourId || !fullName || !email || !travelDate || !guests) {
    return next(new ErrorResponse('Please provide all required fields (Tour, Name, Email, Date, Guests)', 400));
  }

  const tour = await Tour.findById(tourId);
  if (!tour) return next(new ErrorResponse('Tour not found', 404));

  // Calculate total price - ensure price exists
  const tourPrice = tour.price || 0;
  const totalPrice = tourPrice * guests;

  if (isNaN(totalPrice)) {
    return next(new ErrorResponse('Invalid total price calculation', 400));
  }

  const booking = await Booking.create({
    tour: tourId,
    user: req.user ? req.user.id : null, // Optional if guest booking allowed, but here we likely have protect middleware
    fullName,
    email,
    phone,
    travelDate,
    guests,
    totalPrice,
    specialRequests
  });

  // Send confirmation email to user
  try {
    await sendEmail({
      to: email,
      subject: `Booking Request Received — ${tour.title}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto">
          <h2 style="color:#C9A84C">Booking Request Received</h2>
          <p>Dear ${fullName},</p>
          <p>Thank you for your booking request! Here are the details:</p>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Tour</strong></td><td>${tour.title}</td></tr>
            <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Travel Date</strong></td><td>${new Date(travelDate).toDateString()}</td></tr>
            <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Guests</strong></td><td>${guests}</td></tr>
            <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Total Price</strong></td><td>$${totalPrice.toLocaleString()}</td></tr>
          </table>
          <p style="color:#888;margin-top:24px">Our team will contact you within 24 hours to confirm your booking and provide payment instructions.</p>
        </div>
      `,
    });
  } catch (err) {
    console.log('✉️ Email notification failed (Booking)');
  }

  res.status(201).json({ success: true, data: booking });
});

// @desc   Get all bookings (admin)
// @route  GET /api/bookings
export const getAllBookings = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Booking.find().populate('tour', 'title country coverImage'),
    req.query
  ).filter().sort().paginate();

  const bookings = await features.query;
  const total = await Booking.countDocuments();

  res.status(200).json({ success: true, count: bookings.length, total, data: bookings });
});

// @desc   Get single booking
// @route  GET /api/bookings/:id
export const getBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate('tour', 'title coverImage country duration price')
    .populate('user', 'name email phone');

  if (!booking) return next(new ErrorResponse('Booking not found', 404));

  res.status(200).json({ success: true, data: booking });
});

// @desc   Update booking status (admin)
// @route  PUT /api/bookings/:id/status
export const updateBookingStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('tour');
  if (!booking) return next(new ErrorResponse('Booking not found', 404));

  booking.status = status;
  await booking.save();

  // Notify user by email
  try {
    await sendEmail({
      to: booking.email,
      subject: `Booking Status Update — ${booking.tour.title}`,
      html: `<p>Dear ${booking.fullName}, your booking for <strong>${booking.tour.title}</strong> has been <strong style="color:#C9A84C">${status.toUpperCase()}</strong>.</p>`,
    });
  } catch (err) {
    console.log('✉️ Email notification failed (Status Update)');
  }

  res.status(200).json({ success: true, data: booking });
});

// @desc   Delete booking (admin)
// @route  DELETE /api/bookings/:id
export const deleteBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return next(new ErrorResponse('Booking not found', 404));
  await booking.deleteOne();
  res.status(200).json({ success: true, data: {} });
});
