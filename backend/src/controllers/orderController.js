const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const RentalOrder = require('../models/RentalOrder');
const { sendRentalConfirmationEmail } = require('../utils/emailService');

const checkout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your rental cart is empty' });
    }

    const flatFee = Number(process.env.FLAT_RENTAL_FEE || 250);
    const rentalDurationDays = Number(process.env.RENTAL_DURATION_DAYS || 14);

    const requestedByBookId = new Map();
    for (const item of cart.items) {
      if (!item.book) {
        return res.status(400).json({ message: 'One or more books in your cart no longer exist' });
      }
      const key = item.book._id.toString();
      requestedByBookId.set(key, (requestedByBookId.get(key) || 0) + item.quantity);
    }

    for (const [bookId, totalQty] of requestedByBookId.entries()) {
      const book = await Book.findById(bookId);
      if (!book || book.availableCopies < totalQty) {
        return res.status(400).json({
          message: `Insufficient copies for "${book ? book.title : bookId}". Requested: ${totalQty}, Available: ${book ? book.availableCopies : 0}`,
        });
      }
    }

    const orderBooks = [];
    let totalRentalFee = 0;

    for (const item of cart.items) {
      const subtotal = item.quantity * flatFee;
      totalRentalFee += subtotal;
      orderBooks.push({
        book: item.book._id,
        title: item.book.title,
        author: item.book.author,
        format: item.format,
        quantity: item.quantity,
        feePerCopy: flatFee,
        subtotal,
      });
    }

    for (const [bookId, totalQty] of requestedByBookId.entries()) {
      await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: -totalQty } });
    }

    const orderDate = new Date();
    const rentalDueDate = new Date(
      orderDate.getTime() + rentalDurationDays * 24 * 60 * 60 * 1000
    );

    const order = await RentalOrder.create({
      user: req.user._id,
      books: orderBooks,
      orderDate,
      rentalDueDate,
      totalRentalFee,
    });

    cart.items = [];
    await cart.save();

    let emailStatus = { sent: false, previewUrl: null, error: null };
    try {
      const emailResult = await sendRentalConfirmationEmail({
        user: req.user,
        order,
      });
      emailStatus = {
        sent: true,
        messageId: emailResult.messageId,
        previewUrl: emailResult.previewUrl,
        localEmailFile: emailResult.localEmailFile || null,
        error: null,
      };
    } catch (emailErr) {
      console.error('Failed to send rental confirmation email:', emailErr.message);
      emailStatus = {
        sent: false,
        previewUrl: null,
        error: emailErr.message,
      };
    }

    res.status(201).json({
      message: 'Checkout successful! Rental order confirmed.',
      order,
      emailStatus,
    });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await RentalOrder.find({ user: req.user._id })
      .sort({ orderDate: -1 })
      .populate('books.book', 'title author coverImageId category');

    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await RentalOrder.findOne({ _id: id, user: req.user._id }).populate(
      'books.book',
      'title author coverImageId category'
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

module.exports = { checkout, getMyOrders, getOrderById };
