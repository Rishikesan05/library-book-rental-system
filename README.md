# Library & Book Rental Management System

A full-stack library and book rental management web application built with the **MERN stack** (MongoDB, Express.js, React, Node.js). Users can browse a seeded catalog of 24 Sri Lankan books, upload book covers stored directly in MongoDB GridFS via Multer, search and filter titles with pagination, manage a persistent rental cart (with guest cart syncing on login), and complete mock checkouts with automated Nodemailer confirmation emails.

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB, Mongoose, MongoDB GridFS (`GridFSBucket`), Multer, bcryptjs, JSON Web Tokens (JWT), Nodemailer
- **Frontend:** React 18, React Router 6, Axios, Vite

## Core Features

- **User Accounts & Authentication:** Registration (`name`, `email`, `password`), login, `bcryptjs` password hashing, and JWT middleware for protected endpoints.
- **Book Catalog & GridFS Cover Storage:** 24 seeded Sri Lankan demo books across `Fiction`, `Non-Fiction`, `Academic`, and `Comics` in `Hardcover`, `Paperback`, and `E-Book` formats. Book cover images are uploaded via Multer and stored in MongoDB GridFS (`bookCovers` bucket) rather than external image URLs.
- **Search, Combinable Filters & Pagination:** Full-text regex search across `title`, `author`, and `description`, combinable filters (`category`, `format`, `availability=available|all`), and pagination (`?page=1&limit=10`).
- **Rental Cart (Guest + User Sync):** Add books with selected format, adjust quantities, and remove items. Works without logging in via `localStorage` and merges automatically into the user's MongoDB cart on login or registration (`POST /api/cart/merge`).
- **Mock Checkout & Rental Orders:** Flat rental fee (`LKR 250.00` per copy), stock verification and decrement, and persisted `RentalOrder` records storing user reference, rented books (format and quantity), order date, 14-day due date, and total fee.
- **Rental Confirmation Email (Nodemailer):** Sends an HTML and plain-text confirmation email after checkout containing Order ID, rental summary (titles, formats, quantities, total fee), rental date, and due date.

## Project Structure

```text
library-book-rental-system/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection & GridFS bucket helpers
│   │   ├── controllers/     # Auth, Book, Cart, and Order request handlers
│   │   ├── middleware/      # JWT auth guard & Multer image upload config
│   │   ├── models/          # Mongoose schemas (User, Book, Cart, RentalOrder)
│   │   ├── routes/          # Express route definitions
│   │   ├── seed/            # 24 demo books array & GridFS seed script
│   │   ├── utils/           # Nodemailer email service
│   │   ├── app.js           # Express app setup & error handling
│   │   ├── localMongo.js    # Optional embedded local MongoDB runner
│   │   └── server.js        # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptor
│   │   ├── components/      # Navbar, Icons, Toast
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

## Prerequisites

- **Node.js** v18+ and **npm** v9+
- **MongoDB** (local MongoDB Community Server, MongoDB Atlas URI, or the built-in local MongoDB runner included via `npm run db`)

## Setup & Installation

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

On Windows PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

Update `backend/.env` as needed (see [Environment Variables](#environment-variables) below).

### 3. Start MongoDB

- **Option A (Existing Local MongoDB / Atlas):** Ensure your MongoDB service is running or set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string.
- **Option B (No Local MongoDB Installed):** Start the included local MongoDB instance in a dedicated terminal (persists data to `backend/.mongodb-data/`):

```bash
cd backend
npm run db
```

### 4. Seed Demo Books & Start Backend

```bash
cd backend
npm run seed
npm run dev
```

`npm run seed` populates 24 Sri Lankan books and uploads their generated cover images directly into MongoDB GridFS. The API starts at `http://localhost:5000`.

### 5. Install & Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`). Vite proxies `/api/*` requests directly to `http://localhost:5000`.

## Environment Variables

Configure these in `backend/.env`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/library_book_rental` | MongoDB connection string |
| `JWT_SECRET` | `change_this_jwt_secret` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `FLAT_RENTAL_FEE` | `250` | Flat rental fee per book copy (LKR) |
| `RENTAL_DURATION_DAYS` | `14` | Number of days from checkout to rental due date |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin for CORS |
| `LOCAL_EMAIL_MODE` | `false` | Optional. Set `true` to save HTML emails locally in `backend/emails/` offline |
| `SMTP_HOST` | *(blank)* | SMTP server host (e.g. `smtp.gmail.com`, `sandbox.smtp.mailtrap.io`) |
| `SMTP_PORT` | `587` | SMTP server port |
| `SMTP_SECURE` | `false` | Set `true` for port `465` (TLS) |
| `SMTP_USER` | *(blank)* | SMTP username or email address |
| `SMTP_PASS` | *(blank)* | SMTP password or app password |
| `SMTP_FROM` | `"Library Book Rental <no-reply@libraryrental.local>"` | Sender address for confirmation emails |

### Email Delivery Modes (Nodemailer)

1. **Custom SMTP (Production / Real Inbox):** Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` in `backend/.env`.
2. **Ethereal Test Inbox (Default when SMTP is blank):** Nodemailer automatically creates a temporary Ethereal test account and returns a clickable preview URL in both the server console and checkout API response.
3. **Offline Local Mode:** Set `LOCAL_EMAIL_MODE=true` to use Nodemailer `jsonTransport` and save rendered HTML emails to `backend/emails/order-<orderId>.html`.

## API Reference

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | JWT | Retrieve current authenticated user |

### Books & GridFS Covers

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/books` | Public | Query books (`search`, `category`, `format`, `availability`, `page`, `limit`) |
| `GET` | `/api/books/:id` | Public | Retrieve single book details |
| `GET` | `/api/books/cover/:fileId` | Public | Stream cover image from MongoDB GridFS |
| `POST` | `/api/books` | JWT | Create book (`multipart/form-data`, file field `coverImage`) |
| `PUT` | `/api/books/:id` | JWT | Update book details and optionally replace GridFS cover |
| `DELETE` | `/api/books/:id` | JWT | Delete book document and its GridFS cover file |

### Rental Cart

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/cart` | JWT | Fetch authenticated user's cart |
| `POST` | `/api/cart/items` | JWT | Add book (`bookId`, `format`, `quantity`) to cart |
| `POST` | `/api/cart/merge` | JWT | Merge guest `localStorage` cart items into user cart |
| `PUT` | `/api/cart/items/:itemId` | JWT | Update cart item quantity |
| `DELETE` | `/api/cart/items/:itemId` | JWT | Remove single item from cart |
| `DELETE` | `/api/cart` | JWT | Clear all items from cart |

### Checkout & Orders

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/orders/checkout` | JWT | Validate stock, decrement copies, create order, clear cart, send email |
| `GET` | `/api/orders` | JWT | List authenticated user's rental orders |
| `GET` | `/api/orders/:id` | JWT | Retrieve a specific rental order by ID |

## Testing the Application

1. **Catalog, Search & Combined Filters:** Open the catalog page and test search (`title`/`author`/`description`), category tabs, format filter, and `Available only` toggle together, then navigate through pages (`?page=1&limit=10`).
2. **Multer + GridFS Cover Upload:** Log in, open **Add Book**, upload a local image file, and verify the cover streams from `/api/books/cover/:fileId` on the book detail page.
3. **Guest Cart to User Sync:** While logged out, add 1-2 books with selected formats to the cart. Register or log in and confirm the cart items automatically merge into your account cart.
4. **Checkout & Nodemailer Confirmation:** Open **Cart**, click **Complete Mock Checkout**, verify stock decrements, check the new order in **My Orders** (with 14-day due date and total LKR fee), and inspect the Nodemailer confirmation email preview link or local HTML file.
