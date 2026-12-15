const mongoose = require('mongoose');
const { FORMATS } = require('./Book');

const rentedBookSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      required: true,
    },
    format: {
      type: String,
      enum: FORMATS,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    feePerCopy: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const rentalOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    books: {
      type: [rentedBookSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Rental order must contain at least one book',
      },
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    rentalDueDate: {
      type: Date,
      required: true,
    },
    totalRentalFee: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Active', 'Returned', 'Overdue'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RentalOrder', rentalOrderSchema);
