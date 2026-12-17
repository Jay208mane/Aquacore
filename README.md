# AquaCore — Smart Water Purifiers & Annual Maintenance Service (MERN)

Full-stack MERN web application for **AquaCore**, a water purifier and Annual Maintenance Service (AMS/AMC) platform with online Razorpay checkout (built-in dummy mode + live mode), automatic installation/service team assignment, branded Gmail HTML receipts, customer feedback marquee, and an Admin Dashboard.

---

## Key Features

### Public Website (`/`)
- **Responsive Landing Page:** Sticky header navigation, animated hero showcase (`hero-bg.mp4` / `hero-bg.gif`), multi-stage filtration overview, trust testimonials, and certifications (`ISO 9001`, `WQA`, `NSF`).
- **Dynamic Purifier & AMS Catalog:** Fetches live products and Annual Maintenance Service plans from MongoDB with Indian Rupee (`₹`) formatting (`Intl.NumberFormat('en-IN')`), 1-year / 2-year plan savings toggle, and graceful fallback data if the backend is offline.
- **Service Booking & Ticket Tracking:** Interactive booking form for new purifiers, AMS plans, installations, repairs, and demos, plus instant status lookup by Ticket ID (`AC-XXXX`) or phone number.
- **Razorpay Checkout Modal (`DummyRazorpayModal`):** Supports UPI, Card, and NetBanking test flows when `PAYMENT_MODE=dummy` (no KYC required) and live Razorpay orders when live keys are configured.
- **Automatic Team Assignment:** Paid bookings automatically assign the best `Available` service team (matching `cityPincode` against `serviceArea`, or round-robin lowest `activeAssignments`), snapshotting the team leader and assigned workers/technicians.
- **HTML Email Notifications:** Sends AquaCore-branded HTML emails via `nodemailer` (Gmail) containing payment/transaction details, inline CID purifier product images, and assigned team leader + worker details on both payment verification and manual admin reassignment.
- **Customer Feedback & Star Rating Marquee:** Continuous left-to-right scrolling review marquee (pauses on hover) backed by MongoDB, paired with an interactive 1–5 star rating submission form.

### Admin Console (`/admin`)
- **Token-Protected Login:** Authenticates against `ADMIN_USER` and `ADMIN_PASS` from `server/.env` and issues HMAC-signed Bearer tokens.
- **Purifiers Manager:** Full CRUD with Multer image upload (`server/uploads/` served at `/uploads`).
- **AMS Plans Manager:** Create, edit, toggle popularity, and delete annual maintenance plans.
- **Service Bookings Manager:** Filter by status/payment state, search by Ticket ID/customer/payment ID, reassign teams manually, inspect full booking modals, update dispatch statuses, and delete bookings.
- **Teams & Workers Manager:** Manage regional teams, availability statuses (`Available`, `Busy`, `Off Duty`), service areas, and individual technician/worker rosters.
- **Customer Feedback Moderation:** Review and delete submitted customer ratings/comments.
- **Site Settings & Inline Live Preview:** Update hero copy/contact details and preview `/` inside the dashboard via **View Live Site**.

---

## Tech Stack

- **Frontend (`client/`):** React 19, Vite 6, Tailwind CSS v4, React Router DOM v6, Lucide React
- **Backend (`server/`):** Node.js (ESM), Express 4, MongoDB & Mongoose 8, Multer, Nodemailer, Razorpay SDK, dotenv, cors

---

## Project Structure

```text
Watter-Purifier/
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                 # Proxies /api and /uploads to http://localhost:5000
│   ├── public/assets/                 # Purifier PNGs & hero background media
│   └── src/
│       ├── App.jsx                    # Routes: "/" and "/admin"
│       ├── main.jsx
│       ├── index.css                  # Theme tokens, hero drift & marquee-ltr animations
│       ├── data/mockData.js           # Fallback products, plans, steps & copy
│       ├── utils/
│       │   ├── formatCurrency.js      # INR (₹) formatter
│       │   └── purifierImage.js       # Image resolver & fallback mapping
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   └── AdminPage.jsx          # Sticky sidebar + admin managers + live site iframe
│       └── components/
│           ├── Navbar.jsx
│           ├── Hero.jsx
│           ├── PurifierGrid.jsx
│           ├── FiltrationSteps.jsx
│           ├── AMSPlans.jsx
│           ├── BookingSection.jsx
│           ├── DummyRazorpayModal.jsx
│           ├── FeedbackSection.jsx
│           ├── Testimonials.jsx
│           ├── Footer.jsx
│           └── admin/
│               ├── AdminLogin.jsx
│               ├── PurifiersManager.jsx
│               ├── AMSPlansManager.jsx
│               ├── BookingsManager.jsx
│               ├── TeamsManager.jsx
│               ├── FeedbackManager.jsx
│               └── SiteSettingsManager.jsx
└── server/
    ├── index.js                       # Express app & MongoDB bootstrap
    ├── seed.js                        # Seeds purifiers, AMS plans, teams & feedback
    ├── package.json
    ├── .env.example
    ├── models/                        # Purifier, AMSPlan, ServiceBooking, ServiceTeam, Feedback, SiteSettings
    ├── controllers/                   # Route handlers for each resource
    ├── routes/                        # API route definitions mounted under /api/*
    ├── middleware/                    # adminAuth.js (Bearer token), uploadMiddleware.js (Multer)
    └── utils/
        ├── assignServiceTeam.js       # Area match + least-loaded team auto-assignment
        └── sendEmailReceipt.js        # Branded HTML receipts & team assignment emails
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/aquacore`) or a MongoDB Atlas connection string

### 2. Install Dependencies

Install packages in both folders:

```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 3. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and customize values as needed:

```bash
cd server
copy .env.example .env    # Windows CMD/PowerShell
```

Environment variables in `server/.env.example`:

| Variable | Default / Example | Description |
| :--- | :--- | :--- |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/aquacore` | Local MongoDB or Atlas URI |
| `PORT` | `5000` | Express API server port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS frontend origin |
| `ADMIN_USER` | `admin` | Admin Dashboard username |
| `ADMIN_PASS` | `aquacore2026` | Admin Dashboard password |
| `PAYMENT_MODE` | `dummy` | `dummy` for built-in test modal, `live` for Razorpay keys |
| `RAZORPAY_KEY_ID` | `rzp_test_xxxxxxxxxxxxx` | Razorpay Key ID (required for `live` mode) |
| `RAZORPAY_KEY_SECRET` | `your_razorpay_secret_here` | Razorpay Key Secret (required for `live` mode) |
| `EMAIL_USER` | *(empty)* | Gmail address for HTML receipts |
| `EMAIL_PASS` | *(empty)* | Gmail 16-character App Password (skipped gracefully if blank) |

### 4. Seed the Database

Populate MongoDB with 3 purifiers (`Compact`, `Pro IoT`, `Elite Hot & Cold`), 3 AMS plans (`Essential Care`, `Pro Shield`, `Premium Ultimate`), 3 service teams with technician rosters, and 5 starter feedback reviews:

```bash
cd server
npm run seed
```

### 5. Run Development Servers

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

- **Public Site:** [http://localhost:5173](http://localhost:5173)
- **Admin Dashboard:** [http://localhost:5173/admin](http://localhost:5173/admin)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

### Production Build (Client)

```bash
cd client
npm run build
```

---

## API Endpoints Reference

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| Health | `GET /api/health` | Public | Server & MongoDB connection status |
| Admin | `POST /api/admin/login` | Public | Sign in and receive Bearer token |
| Admin | `GET /api/admin/verify` | Admin | Validate current Bearer session |
| Purifiers | `GET /api/purifiers` | Public | Fetch all water purifier models |
| Purifiers | `POST /api/purifiers`, `PUT /api/purifiers/:id`, `DELETE /api/purifiers/:id` | Admin | Manage purifiers (supports `multipart/form-data` image upload) |
| AMS Plans | `GET /api/ams-plans` | Public | Fetch all maintenance plans |
| AMS Plans | `POST /api/ams-plans`, `PUT /api/ams-plans/:id`, `DELETE /api/ams-plans/:id` | Admin | Manage maintenance plans |
| Bookings | `POST /api/bookings` | Public | Create standard/inspection booking (`AC-XXXX`) + email receipt |
| Bookings | `GET /api/bookings/:ticketId` | Public | Look up booking status & assigned team by Ticket ID or phone |
| Bookings | `GET /api/bookings`, `PATCH /api/bookings/:id`, `PATCH /api/bookings/:id/assign-team`, `DELETE /api/bookings/:id` | Admin | Manage bookings, update status, reassign teams (sends email), delete records |
| Payments | `POST /api/payments/create-order`, `POST /api/payments/verify` | Public | Create Razorpay order (dummy/live), verify payment, auto-assign team & send receipt |
| Teams | `GET /api/teams` | Public | List service teams and active assignment counts |
| Teams | `POST /api/teams`, `PUT /api/teams/:id`, `DELETE /api/teams/:id` | Admin | Manage teams, coverage areas, and worker rosters |
| Feedback | `GET /api/feedback`, `POST /api/feedback` | Public | Fetch sorted reviews / submit a new 1–5 star review |
| Feedback | `DELETE /api/feedback/:id` | Admin | Remove a customer review |
| Settings | `GET /api/settings`, `PUT /api/settings` | Public / Admin | Read and update hero & contact settings |
