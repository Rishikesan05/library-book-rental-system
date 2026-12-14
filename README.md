# 📚 Library Rental: Full-Stack Book Rental Management System

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Nodemailer](https://img.shields.io/badge/Nodemailer-22B573?style=for-the-badge&logo=minutemailer&logoColor=white)](https://nodemailer.com/)

**Library Rental** is a full-stack library and book rental management web application built with the **MERN stack** (MongoDB, Express.js, React, Node.js). Designed around a curated catalog of **24 Sri Lankan books**, the system integrates secure JWT authentication, **MongoDB GridFS** binary cover storage via Multer, combinable catalog search and pagination, guest-to-user rental cart synchronization, mock checkout with 14-day due date tracking in **LKR**, and automated **Nodemailer** rental confirmation emails.

---

## 🏗️ Architecture Overview

Library Rental follows a clean **client-server architecture** separating a Vite + React SPA from a modular Express REST API connected to MongoDB and GridFS:

```text
library-book-rental-system/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection & GridFSBucket helpers
│   │   ├── controllers/     # Auth, Book, Cart, and Order handlers
│   │   ├── middleware/      # JWT authentication guard & Multer image upload
│   │   ├── models/          # Mongoose schemas (User, Book, Cart, RentalOrder)
│   │   ├── routes/          # Express REST API routers
│   │   ├── seed/            # 24 Sri Lankan demo books & GridFS cover generator
│   │   ├── utils/           # Nodemailer confirmation email service
│   │   ├── app.js           # Express app configuration & error handling
│   │   ├── localMongo.js    # Optional embedded local MongoDB runner
│   │   └── server.js        # API server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with automatic JWT interceptor
│   │   ├── components/      # Navbar, SVG Icons, Floating Toast
│   │   ├── context/         # AuthContext & CartContext (guest + DB sync)
│   │   ├── pages/           # Catalog, BookDetail, AddBook, Cart, Orders, Login, Register
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## ✨ Key Capabilities

### 🔐 Backend & Core API

- **User Accounts & JWT Auth:** Registration (`name`, `email`, `password`), login, `bcryptjs` password hashing, and JWT Bearer middleware protecting cart, checkout, order, and book write routes.
- **Book Catalog & MongoDB GridFS:** 24 seeded Sri Lankan titles across `Fiction`, `Non-Fiction`, `Academic`, and `Comics` in `Hardcover`, `Paperback`, and `E-Book` formats. Cover images are uploaded via **Multer** and stored directly in MongoDB **GridFS** (`bookCovers` bucket) and streamed from `/api/books/cover/:fileId`.
- **Search, Combinable Filters & Pagination:** Regex search across `title`, `author`, and `description`, combinable filters (`category`, `format`, `availability=available|all`), and pagination (`?page=1&limit=10`).
- **Per-User Cart & Guest Merge:** Cart items are persisted per user in MongoDB with stock validation, plus a `POST /api/cart/merge` endpoint that merges guest `localStorage` items seamlessly on login or registration.
- **Mock Checkout & Rental Orders:** Flat rental fee (`LKR 250.00` per copy), stock verification and decrement, cart reset, and saved `RentalOrder` documents storing user reference, rented books (format & quantity), order date, 14-day due date, and total fee.
- **Automated Confirmation Emails:** Sends HTML and plain-text **Nodemailer** emails on checkout containing Order ID, rental summary (book titles, formats, quantities, total fee), rental date, and due date.

### 💻 Web Application (React + Vite)

- **Editorial 5×2 Book Grid:** Symmetrical 5-column desktop catalog with cloth-bound GridFS book covers, underline category tabs, custom frosted format popover, availability toggle switch, and live debounced search.
- **Book Detail & Upload:** Detailed book view with rental specs, selectable format chips, quantity stepper, and a protected **Add Book** form with live cover image preview before GridFS upload.
- **Guest-Friendly Rental Cart:** Add books without logging in, adjust quantities or remove items, view book thumbnails and estimated 14-day due date, and complete mock checkout with instant confirmation feedback.
- **Order History:** View all past rental orders with Order IDs, cover thumbnails, rental/due dates, and LKR totals.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router 6, Axios, Vite, Custom CSS Design System |
| **Backend & APIs** | Node.js, Express.js, REST API, JSON |
| **Database & Storage** | MongoDB, Mongoose, MongoDB GridFS (`GridFSBucket`), Multer |
| **Auth & Security** | JSON Web Tokens (JWT), bcryptjs, CORS |
| **Email Delivery** | Nodemailer (SMTP, Ethereal Test Inbox, Local HTML Fallback) |
| **Version Control** | Git, GitHub |

---

## 🎨 Design System

| Role | Colour | HEX |
| :--- | :--- | :---: |
| **Background Canvas** | Warm Parchment | `#FAF8F5` |
| **Primary Text** | Deep Ink | `#1C1917` |
| **Accent / CTA** | Editorial Mahogany | `#92400E` |
| **Highlight** | Warm Amber | `#D97706` |
| **Surface Card** | Crisp White | `#FFFFFF` |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher) & npm
- [MongoDB](https://www.mongodb.com/) (local MongoDB Server, MongoDB Atlas URI, or the included local runner via `npm run db`)

---

### 1. Clone the Repository

```bash
git clone https://github.com/Rishikesan05/library-book-rental-system.git
cd library-book-rental-system
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
npm install
```

*(Windows PowerShell: `Copy-Item .env.example .env`)*

### 3. Start MongoDB

- **Option A (Local MongoDB / Atlas):** Start your local MongoDB service or set `MONGO_URI` in `backend/.env` to your MongoDB Atlas URI.
- **Option B (Built-in Local MongoDB Runner):** If MongoDB is not installed locally, start the embedded local server in a separate terminal (persists data to `backend/.mongodb-data/`):

```bash
cd backend
npm run db
```

### 4. Seed 24 Demo Books & Run Backend

```bash
cd backend
npm run seed
npm run dev
```

`npm run seed` populates 24 Sri Lankan books and uploads their generated cover images into MongoDB GridFS. The API runs on `http://localhost:5000`.

### 5. Run the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL displayed by Vite (default `http://localhost:5173`). Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## ⚙️ Environment Configuration

Configure the following variables in `backend/.env`:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/library_book_rental` | MongoDB connection string |
| `JWT_SECRET` | `change_this_jwt_secret` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
| `FLAT_RENTAL_FEE` | `250` | Flat rental fee per book copy (LKR) |
| `RENTAL_DURATION_DAYS` | `14` | Days from checkout to rental due date |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend CORS origin |
| `LOCAL_EMAIL_MODE` | `false` | Optional; set `true` to save HTML emails locally in `backend/emails/` |
| `SMTP_HOST` | *(blank)* | SMTP host (e.g. `smtp.gmail.com`, `sandbox.smtp.mailtrap.io`) |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_SECURE` | `false` | Set `true` for TLS on port `465` |
| `SMTP_USER` | *(blank)* | SMTP username or email |
| `SMTP_PASS` | *(blank)* | SMTP password or app password |
| `SMTP_FROM` | `"Library Book Rental <no-reply@libraryrental.local>"` | Sender address for confirmation emails |

### Email Delivery Modes

1. **Custom SMTP (Real Inbox):** Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` in `backend/.env`.
2. **Ethereal Test Inbox (Default when SMTP is blank):** Nodemailer automatically provisions an Ethereal test account and returns a clickable preview URL in the console and checkout response.
3. **Offline Local Mode:** Set `LOCAL_EMAIL_MODE=true` to save rendered HTML confirmation emails to `backend/emails/order-<orderId>.html`.

---

## 📡 API Reference

| Group | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register a new user |
| **Auth** | `POST` | `/api/auth/login` | Public | Login and receive JWT |
| **Auth** | `GET` | `/api/auth/me` | JWT | Get authenticated user profile |
| **Books** | `GET` | `/api/books` | Public | Search, filter (`category`, `format`, `availability`), and paginate (`?page=1&limit=10`) |
| **Books** | `GET` | `/api/books/:id` | Public | Get single book details |
| **Books** | `GET` | `/api/books/cover/:fileId` | Public | Stream cover image from MongoDB GridFS |
| **Books** | `POST` | `/api/books` | JWT | Create book + upload cover (`multipart/form-data`, field `coverImage`) |
| **Books** | `PUT` | `/api/books/:id` | JWT | Update book details or replace cover image |
| **Books** | `DELETE` | `/api/books/:id` | JWT | Delete book and GridFS cover |
| **Cart** | `GET` | `/api/cart` | JWT | Get user's saved rental cart |
| **Cart** | `POST` | `/api/cart/items` | JWT | Add book with selected format & quantity |
| **Cart** | `POST` | `/api/cart/merge` | JWT | Merge guest cart items into user cart |
| **Cart** | `PUT` | `/api/cart/items/:itemId` | JWT | Update cart item quantity |
| **Cart** | `DELETE` | `/api/cart/items/:itemId` | JWT | Remove item from cart |
| **Cart** | `DELETE` | `/api/cart` | JWT | Clear cart |
| **Orders** | `POST` | `/api/orders/checkout` | JWT | Complete mock checkout, decrement stock, save order, send email |
| **Orders** | `GET` | `/api/orders` | JWT | List authenticated user's rental orders |
| **Orders** | `GET` | `/api/orders/:id` | JWT | Get single rental order by ID |

---

## 🧪 Testing the Application

1. **Catalog, Search & Combined Filters:** Test live search (`title`/`author`/`description`), category underline tabs, format dropdown, `Available only` switch together, and navigate pages (`?page=1&limit=10`).
2. **Multer + GridFS Cover Upload:** Sign in, open **Add Book**, upload an image file (preview appears before submit), and verify the cover streams from `/api/books/cover/:fileId`.
3. **Guest Cart to Account Sync:** While logged out, add 1-2 books to the cart. Register or log in and verify guest items automatically merge into the MongoDB user cart.
4. **Checkout & Nodemailer Email:** Open **Cart**, click **Complete Mock Checkout**, verify stock decrements, check **My Orders** (Order ID, 14-day due date, LKR total), and inspect the Nodemailer email preview link or local HTML file.
