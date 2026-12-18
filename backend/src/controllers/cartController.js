const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Book = require('../models/Book');

const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.book');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate('items.book');
  }
  const validItems = cart.items.filter((item) => item.book !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  return cart;
};

const getCart = async (req, res, next) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    const flatFee = Number(process.env.FLAT_RENTAL_FEE || 250);
    const totalCopies = cart.items.reduce((sum, i) => sum + i.quantity, 0);

    res.json({
      cart,
      flatRentalFee: flatFee,
      totalCopies,
      estimatedTotalFee: totalCopies * flatFee,
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { bookId, format, quantity = 1 } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ message: 'Valid bookId is required' });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const selectedFormat = format || book.formats[0];
    if (!book.formats.includes(selectedFormat)) {
      return res.status(400).json({
        message: `Format "${selectedFormat}" is not available for this book. Available: ${book.formats.join(', ')}`,
      });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'This book is currently out of stock' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.book.toString() === bookId && item.format === selectedFormat
    );

    const newQuantity = existingItem ? existingItem.quantity + qty : qty;
    if (newQuantity > book.availableCopies) {
      return res.status(400).json({
        message: `Only ${book.availableCopies} copy/copies available for "${book.title}"`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({ book: book._id, format: selectedFormat, quantity: qty });
    }

    await cart.save();
    const populatedCart = await getPopulatedCart(req.user._id);
    res.status(200).json({ message: 'Added to rental cart', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const qty = parseInt(quantity, 10);

    if (Number.isNaN(qty)) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (qty <= 0) {
      item.deleteOne();
    } else {
      const book = await Book.findById(item.book);
      if (!book) {
        item.deleteOne();
      } else if (qty > book.availableCopies) {
        return res.status(400).json({
          message: `Only ${book.availableCopies} copy/copies available for "${book.title}"`,
        });
      } else {
        item.quantity = qty;
      }
    }

    await cart.save();
    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ message: 'Cart updated', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    item.deleteOne();
    await cart.save();
    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ message: 'Item removed from cart', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true }
    );
    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ message: 'Cart cleared', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

const mergeGuestCart = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      const cart = await getPopulatedCart(req.user._id);
      return res.json({ message: 'No guest items to merge', cart });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const guestItem of items) {
      const bookId = guestItem.bookId || guestItem.book?._id || guestItem.book;
      if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) continue;

      const book = await Book.findById(bookId);
      if (!book || book.availableCopies < 1) continue;

      const selectedFormat = book.formats.includes(guestItem.format)
        ? guestItem.format
        : book.formats[0];
      const qty = Math.max(1, parseInt(guestItem.quantity, 10) || 1);

      const existing = cart.items.find(
        (i) => i.book.toString() === book._id.toString() && i.format === selectedFormat
      );

      if (existing) {
        existing.quantity = Math.min(book.availableCopies, existing.quantity + qty);
      } else {
        cart.items.push({
          book: book._id,
          format: selectedFormat,
          quantity: Math.min(book.availableCopies, qty),
        });
      }
    }

    await cart.save();
    const populatedCart = await getPopulatedCart(req.user._id);
    res.json({ message: 'Guest cart merged successfully', cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart,
};
