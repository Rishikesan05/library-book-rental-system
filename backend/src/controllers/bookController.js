const mongoose = require('mongoose');
const Book = require('../models/Book');
const {
  getGridFSBucket,
  uploadBufferToGridFS,
  deleteFromGridFS,
} = require('../config/gridfs');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseFormats = (rawFormats) => {
  if (!rawFormats) return [];
  if (Array.isArray(rawFormats)) {
    return rawFormats.map((f) => String(f).trim()).filter(Boolean);
  }
  const str = String(rawFormats).trim();
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((f) => String(f).trim()).filter(Boolean);
      }
    } catch {
    }
  }
  return str
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
};

const getBooks = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      format = '',
      availability = 'all',
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { title: regex },
        { author: regex },
        { description: regex },
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (format && format !== 'all') {
      query.formats = format;
    }

    if (availability === 'available') {
      query.availableCopies = { $gt: 0 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Book.countDocuments(query),
    ]);

    res.json({
      books,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ book });
  } catch (error) {
    next(error);
  }
};

const getBookCover = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      return res.status(400).json({ message: 'Invalid cover image ID' });
    }

    const objectId = new mongoose.Types.ObjectId(fileId);
    const bucket = getGridFSBucket();
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ message: 'Cover image not found' });
    }

    const file = files[0];
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=86400');

    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.on('error', next);
    downloadStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

const createBook = async (req, res, next) => {
  try {
    const { title, author, description, category, availableCopies } = req.body;
    const formats = parseFormats(req.body.formats || req.body.format);

    if (!req.file) {
      return res.status(400).json({
        message: 'Book cover image file is required (field name: coverImage)',
      });
    }

    if (!title || !author || !description || !category || formats.length === 0) {
      return res.status(400).json({
        message: 'Title, author, description, category, and at least one format are required',
      });
    }

    const filename = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
    const coverImageId = await uploadBufferToGridFS(
      req.file.buffer,
      filename,
      req.file.mimetype
    );

    try {
      const book = await Book.create({
        title,
        author,
        description,
        coverImageId,
        category,
        formats,
        availableCopies:
          availableCopies !== undefined ? Math.max(0, Number(availableCopies)) : 1,
      });

      res.status(201).json({
        message: 'Book created successfully',
        book,
      });
    } catch (dbError) {
      await deleteFromGridFS(coverImageId).catch(() => {});
      throw dbError;
    }
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const { title, author, description, category, availableCopies } = req.body;
    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (description !== undefined) book.description = description;
    if (category !== undefined) book.category = category;
    if (availableCopies !== undefined) {
      book.availableCopies = Math.max(0, Number(availableCopies));
    }

    const rawFormats = req.body.formats || req.body.format;
    if (rawFormats !== undefined) {
      const parsed = parseFormats(rawFormats);
      if (parsed.length > 0) book.formats = parsed;
    }

    if (req.file) {
      const oldCoverId = book.coverImageId;
      const filename = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
      book.coverImageId = await uploadBufferToGridFS(
        req.file.buffer,
        filename,
        req.file.mimetype
      );
      await deleteFromGridFS(oldCoverId).catch(() => {});
    }

    await book.save();
    res.json({ message: 'Book updated successfully', book });
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await deleteFromGridFS(book.coverImageId).catch(() => {});
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBooks,
  getBookById,
  getBookCover,
  createBook,
  updateBook,
  deleteBook,
};
