# NaqshHub – Wear your story

A web platform for a mehendi artist in Bahrain: design catalog, AI hand try-on, booking system,
client dashboard and admin panel.

**Stack:** React 19 (Vite), Tailwind CSS 4, Node.js, Express 5, MongoDB Atlas (Mongoose),
Cloudinary, Nodemailer, MediaPipe Hand Landmarker.

## Getting started

Requirements: Node.js 20 or newer, a MongoDB database (Atlas or local).

```bash
npm run install:all                 # installs root, server and client packages
cp server/.env.example server/.env  # then fill in MONGO_URI, JWT_SECRET, Cloudinary keys
npm run seed                        # sample categories and designs (empty database only)
npm run dev                         # API on :5000 and website on :5173 together
```

The first `npm run dev` copies the MediaPipe engine into `client/public/mediapipe` and downloads
the hand model into `client/public/models` (about 8 MB, once).

To make yourself the admin, set `role: "admin"` on your user in the `users` collection.

## Scripts (run from the project root)

| Command               | What it does                                                         |
| --------------------- | -------------------------------------------------------------------- |
| `npm run dev`         | Starts the API and the website together                              |
| `npm run build`       | Builds the website into `client/dist`                                |
| `npm start`           | Starts the API only (production)                                     |
| `npm test`            | Runs the server unit tests                                           |
| `npm run lint`        | Lints the website code                                               |
| `npm run format`      | Formats all code with Prettier                                       |
| `npm run seed`        | Fills an empty database with sample data (refuses if bookings exist) |
| `npm run seed:images` | Replaces old placeholder pictures with henna line art                |

## Project structure

```
naqshhub/
├── client/                     React website (Vite)
│   ├── public/                 favicon; MediaPipe files are copied here on install
│   ├── scripts/                setup-mediapipe.mjs (copies the engine, downloads the model)
│   └── src/
│       ├── App.jsx             all routes
│       ├── main.jsx            entry point and providers
│       ├── components/
│       │   ├── layout/         Layout, Navbar, Footer, ProtectedRoute, AdminLayout
│       │   ├── ui/             FormField, StarInput, StarRating, StatusBadge, ConfirmBox
│       │   ├── designs/        DesignCard, CatalogFilters, DesignReviews, WishlistButton
│       │   ├── booking/        BookingCalendar, SlotPicker, PriceEstimate, BookingCard, ReviewForm
│       │   └── admin/          AdminBookingCard, BarChart, DesignForm, ReschedulePanel
│       ├── context/            auth and wishlist state
│       ├── hooks/              useAuth, useWishlist
│       ├── lib/                api client, date and price helpers
│       │   └── tryon/          hand detection, pattern extraction, drawing
│       └── pages/              one file per page
│           └── admin/          admin overview, bookings, designs, reviews
└── server/                     Express API
    ├── config/                 database, Cloudinary, .env checks
    ├── controllers/            request handlers, one file per feature
    ├── middleware/             auth, validation, uploads, rate limit, errors
    ├── models/                 Mongoose schemas
    ├── routes/                 URL to controller mapping
    ├── seed/                   sample data and henna line-art generator
    ├── tests/                  unit tests (node --test)
    ├── utils/                  pricing, booking times, email, Cloudinary upload
    └── server.js               entry point
```

## How the AI try-on works

Everything runs in the visitor's browser; the photo is never uploaded.

1. MediaPipe finds 21 points on the hand in the photo.
2. The design picture is analysed: pixels clearly darker than their surroundings are kept as ink,
   everything else becomes transparent.
3. The ink is coloured like henna, sized to the hand, rotated to follow the fingers, cut to the
   hand's outline and blended onto the skin.

Design pictures work best as dark lines on a light background. They must be served with CORS
(Cloudinary does this).
