# 📚 Library & Book Rental Management System

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Nodemailer](https://img.shields.io/badge/Nodemailer-22B573?style=for-the-badge&logo=minutemailer&logoColor=white)](https://nodemailer.com/)

A full-stack library and book rental management web application built with the **MERN stack**. Users can browse a seeded catalog of 24 books with MongoDB GridFS cover storage, search and filter titles with pagination, manage a guest or authenticated rental cart, and complete mock checkouts with Nodemailer confirmation emails.

---

## ✨ Core Features

- **Authentication:** User registration, login, `bcryptjs` password hashing, and JWT-protected routes.
- **Book Catalog & GridFS:** 24 seeded Sri Lankan books across Fiction, Non-Fiction, Academic, and Comics with cover images uploaded via Multer and stored in MongoDB GridFS.
- **Search, Filters & Pagination:** Search by title, author, or description combined with category, format, and availability filters (`?page=1&limit=10`).
- **Rental Cart:** Add books with selected format, update quantities, and remove items; works for guests (`localStorage`) and syncs to MongoDB upon login.
- **Mock Checkout & Orders:** Flat rental fee (`LKR 250` per copy), stock updates, and persisted rental orders with 14-day due dates.
- **Confirmation Emails:** Automated Nodemailer emails on checkout with Order ID, rental summary, rental date, and due date.

---

## 🏗️ Project Structure

```text
library-book-rental-system/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection & GridFS helpers
│   │   ├── controllers/     # Auth, Book, Cart, and Order controllers
│   │   ├── middleware/      # JWT auth guard & Multer upload
│   │   ├── models/          # User, Book, Cart, and RentalOrder schemas
│   │   ├── routes/          # Express API routes
│   │   ├── seed/            # 24 demo books & GridFS seed script
│   │   ├── utils/           # Nodemailer email service
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptor
│   │   ├── components/      # Navbar, Icons, Toast
│   │   ├── context/         # AuthContext & CartContext
│   │   ├── pages/           # Catalog, BookDetail, AddBook, Cart, Orders, Login, Register
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+) & npm
- [MongoDB](https://www.mongodb.com/) (local MongoDB Server or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Rishikesan05/library-book-rental-system.git
cd library-book-rental-system
```

### 2. Setup Backend & Create `.env`

```bash
cd backend
npm install
```

Create a file named `backend/.env` (or copy `backend/.env.example`) and add:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_book_rental
JWT_SECRET=library_rental_secret_key
JWT_EXPIRES_IN=7d
FLAT_RENTAL_FEE=250
RENTAL_DURATION_DAYS=14
CLIENT_URL=http://localhost:5173
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM="Library Book Rental <no-reply@libraryrental.local>"
```

*(Leave the `SMTP_*` fields blank to automatically test rental confirmation emails via Nodemailer's Ethereal preview link.)*

### 3. Run Database (MongoDB)

Make sure MongoDB is running locally on port `27017` (or replace `MONGO_URI` with your MongoDB Atlas URI). If MongoDB is not installed locally, start the included local database in a separate terminal inside `backend`:

```bash
npm run db
```

### 4. Seed Demo Books & Run Backend

Inside the `backend` folder, run the seed script once to load the 24 demo books and GridFS cover images, then start the server:

```bash
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`.

### 5. Run Frontend

Open a new terminal in the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:5000`.
