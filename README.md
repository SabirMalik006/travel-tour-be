# Bloemfontein — Backend API

Node.js + Express + MongoDB REST API for the Bloemfontein travel website.

## Tech Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + HTTP-only cookies
- **Images**: Cloudinary
- **Email**: Nodemailer (Gmail / SMTP)
- **Security**: Helmet, CORS, Rate Limiting, bcryptjs

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Setup environment
```bash
cp .env.example .env
# Then fill in your values in .env
```

### 3. Seed the database
```bash
npm run seed
```
This creates:
- **Admin**: `admin@tipandtorn.com` / `admin123456`
- **User**: `user@tipandtorn.com` / `user123456`
- **8 tours** with full data

### 4. Run server
```bash
npm run dev     # Development (nodemon)
npm start       # Production
```

Server starts on: `http://localhost:5000`

---

## API Endpoints

### Auth — `/api/auth`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login |
| POST | `/logout` | Private | Logout |
| GET | `/me` | Private | Get current user |
| PUT | `/updateprofile` | Private | Update name/phone |
| PUT | `/changepassword` | Private | Change password |
| POST | `/forgotpassword` | Public | Send reset email |
| PUT | `/resetpassword/:token` | Public | Reset password |
| PUT | `/wishlist/:tourId` | Private | Toggle tour in wishlist |

### Tours — `/api/tours`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/` | Public | Get all tours (filter/sort/search/paginate) |
| GET | `/featured` | Public | Get featured tours |
| GET | `/stats` | Public | Category stats & totals |
| GET | `/destinations` | Public | All unique destinations |
| GET | `/:id` | Public | Get single tour (by id or slug) |
| POST | `/` | Admin | Create tour (with image upload) |
| PUT | `/:id` | Admin | Update tour |
| DELETE | `/:id` | Admin | Soft delete tour |
| POST | `/:id/reviews` | Private | Add review |
| DELETE | `/:id/reviews/:reviewId` | Private/Admin | Delete review |

**Tour Query Params:**
```
GET /api/tours?category=adventure&difficulty=Easy&price[lte]=3000
GET /api/tours?search=Nepal&sort=-price&page=1&limit=6
GET /api/tours?featured=true&sort=price
```

### Bookings — `/api/bookings`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/` | Private | Create booking |
| GET | `/my` | Private | My bookings |
| GET | `/:id` | Private | Single booking |
| PUT | `/:id/cancel` | Private | Cancel booking |
| GET | `/` | Admin | All bookings |
| PUT | `/:id/status` | Admin | Update status |
| GET | `/admin/analytics` | Admin | Revenue & analytics |

### Contact — `/api/contact`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/` | Public | Submit contact form |
| POST | `/newsletter` | Public | Subscribe to newsletter |
| GET | `/newsletter/unsubscribe/:token` | Public | Unsubscribe |
| GET | `/` | Admin | All contacts |
| PUT | `/:id` | Admin | Update contact status |

### Admin — `/api/admin`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/stats` | Admin | Dashboard overview |
| GET | `/users` | Admin | All users |
| GET | `/users/:id` | Admin | Single user |
| PUT | `/users/:id` | Admin | Update user role |
| DELETE | `/users/:id` | Admin | Delete user |
| GET | `/subscribers` | Admin | Newsletter subscribers |

---

## Request Examples

### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "mypassword123"
}
```

### Create Booking
```json
POST /api/bookings
Authorization: Bearer <token>
{
  "tourId": "64abc...",
  "departureDate": "2026-09-15",
  "travelers": [
    { "name": "John Doe", "email": "john@example.com", "phone": "+1234567890" }
  ],
  "specialRequests": "Vegetarian meals please"
}
```

### Add Review
```json
POST /api/tours/:id/reviews
Authorization: Bearer <token>
{
  "rating": 5,
  "comment": "Absolutely breathtaking experience!"
}
```

---

## Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/tip-and-torn
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=Tip & Torn <noreply@tipandtorn.com>
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
CLIENT_URL=http://localhost:5173
```

## Folder Structure
```
src/
├── config/         # DB & Cloudinary config
├── controllers/    # Route handlers (business logic)
├── middleware/     # Auth, error handler, upload, validate
├── models/         # Mongoose schemas
├── routes/         # Express routers
├── seeds/          # Database seeder
├── utils/          # Helpers (asyncHandler, sendEmail, etc.)
└── server.js       # Entry point
```
