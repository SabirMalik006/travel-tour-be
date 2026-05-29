import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';

// @desc   Submit contact form
// @route  POST /api/contact
export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message, tour } = req.body;

  const contact = await Contact.create({ name, email, phone, subject, message, tour });

  // Auto-reply to sender
  try {
    await sendEmail({
      to:      email,
      subject: `We received your message — Bloemfontein`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto">
          <h2 style="color:#C9A84C">Thank You, ${name}!</h2>
          <p>We've received your message and will get back to you within 4 business hours.</p>
          <p><strong>Your message:</strong><br/>${message}</p>
          <hr style="border-color:#eee"/>
          <p style="color:#888">Bloemfontein · info@bloemfonteintours.com · +971 54 277 9946</p>
        </div>
      `,
    });
    // Internal notification to admin
    await sendEmail({
      to:      process.env.EMAIL_USER,
      subject: `[New Enquiry] ${subject} — from ${name}`,
      html:    `<p><strong>From:</strong> ${name} (${email})<br/><strong>Phone:</strong> ${phone || 'N/A'}<br/><strong>Tour:</strong> ${tour || 'N/A'}<br/><strong>Message:</strong><br/>${message}</p>`,
    });
  } catch {}

  res.status(201).json({ success: true, message: 'Message sent successfully', data: contact });
});

// @desc   Get all contacts (admin)
// @route  GET /api/contact
export const getAllContacts = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = status ? { status } : {};
  const total  = await Contact.countDocuments(filter);
  const contacts = await Contact.find(filter)
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json({ success: true, count: contacts.length, total, data: contacts });
});

// @desc   Update contact status (admin)
// @route  PUT /api/contact/:id
export const updateContact = asyncHandler(async (req, res, next) => {
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, repliedBy: req.user.id, repliedAt: Date.now(), replyNote: req.body.replyNote },
    { new: true }
  );
  if (!contact) return next(new ErrorResponse('Contact not found', 404));
  res.status(200).json({ success: true, data: contact });
});

// @desc   Subscribe to newsletter
// @route  POST /api/contact/newsletter
export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, error: 'Email is required' });

  const token = crypto.randomBytes(20).toString('hex');

  const existing = await Newsletter.findOne({ email });
  if (existing) {
    if (existing.active) return res.status(200).json({ success: true, message: 'Already subscribed!' });
    existing.active = true;
    await existing.save();
    return res.status(200).json({ success: true, message: 'Re-subscribed successfully!' });
  }

  await Newsletter.create({ email, unsubscribeToken: token });

  try {
    await sendEmail({
      to:      email,
      subject: 'Welcome to Tip & Torn Newsletter!',
      html: `
        <h2 style="color:#C9A84C">Welcome to the Adventure!</h2>
        <p>You're now subscribed to exclusive travel stories, deals & insider guides.</p>
        <p style="color:#888;font-size:12px">To unsubscribe: <a href="${process.env.CLIENT_URL}/unsubscribe/${token}">click here</a></p>
      `,
    });
  } catch {}

  res.status(201).json({ success: true, message: 'Subscribed successfully!' });
});

// @desc   Unsubscribe from newsletter
// @route  GET /api/contact/newsletter/unsubscribe/:token
export const unsubscribeNewsletter = asyncHandler(async (req, res, next) => {
  const sub = await Newsletter.findOne({ unsubscribeToken: req.params.token });
  if (!sub) return next(new ErrorResponse('Invalid unsubscribe link', 404));
  sub.active = false;
  await sub.save();
  res.status(200).json({ success: true, message: 'Unsubscribed successfully' });
});
