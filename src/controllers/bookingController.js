import Booking from '../models/Booking.js';
import Tour from '../models/Tour.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';
import { APIFeatures } from '../utils/apiFeatures.js';

// @desc   Create booking
// @route  POST /api/bookings
export const createBooking = asyncHandler(async (req, res, next) => {
  console.log('📥 Booking Request Received:', req.body);
  const { tourId, fullName, email, phone, travelDate, guests, specialRequests } = req.body;

  // 1. Validate required fields
  const missingFields = [];
  if (!tourId) missingFields.push('Tour');
  if (!fullName) missingFields.push('Full Name');
  if (!email) missingFields.push('Email');
  if (!travelDate) missingFields.push('Travel Date');
  if (!guests) missingFields.push('Guests');

  if (missingFields.length > 0) {
    return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
  }

  // 2. Find tour
  const tour = await Tour.findById(tourId);
  if (!tour) {
    return next(new ErrorResponse(`Tour with ID ${tourId} not found`, 404));
  }

  // 3. Calculate total price
  const numGuests = Number(guests);
  if (isNaN(numGuests) || numGuests < 1) {
    return next(new ErrorResponse('Invalid number of guests', 400));
  }

  const tourPrice = tour.price || 0;
  const totalPrice = tourPrice * numGuests;

  if (isNaN(totalPrice)) {
    return next(new ErrorResponse('Could not calculate total price', 400));
  }

  // 4. Create booking
  try {
    const booking = await Booking.create({
      tour: tourId,
      user: req.user ? req.user.id : null,
      fullName,
      email,
      phone,
      travelDate,
      guests: numGuests,
      totalPrice,
      specialRequests
    });

    console.log('✅ Booking Created:', booking._id);

    // 5. Send confirmation email (Async)
    sendEmail({
      to: email,
      subject: `Booking Request Received — ${tour.title}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;border:1px solid #eee;padding:20px;border-radius:10px">
          <h2 style="color:#C9A84C">Booking Request Received</h2>
          <p>Dear ${fullName},</p>
          <p>Thank you for your booking request! We have received your details and are processing them.</p>
          <div style="background:#f9f9f9;padding:15px;border-radius:5px;margin:20px 0">
            <h3 style="margin-top:0">Booking Details</h3>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Booking Ref</strong></td><td style="color:#C9A84C;font-weight:bold">${booking.bookingRef}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Tour</strong></td><td>${tour.title}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Travel Date</strong></td><td>${new Date(travelDate).toDateString()}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Guests</strong></td><td>${numGuests}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Total Price</strong></td><td style="color:#C9A84C;font-weight:bold">$${totalPrice.toLocaleString()}</td></tr>
            </table>
          </div>
          <p style="color:#666;font-size:14px">Our team will contact you within 24 hours at <strong>${phone || email}</strong> to confirm your booking and provide payment instructions.</p>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0" />
          <p style="font-size:12px;color:#999;text-align:center">Bloemfontein Adventures &copy; 2026</p>
        </div>
      `,
    }).catch(err => console.log('✉️ Email notification failed (Booking):', err.message));

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    console.error('❌ Booking Creation Error:', error);
    next(error);
  }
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
