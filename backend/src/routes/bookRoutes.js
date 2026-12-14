const express = require('express');
const {
  getBooks,
  getBookById,
  getBookCover,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');
const { uploadCover } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getBooks);
router.get('/cover/:fileId', getBookCover);
router.get('/:id', getBookById);

router.post('/', protect, uploadCover.single('coverImage'), createBook);
router.put('/:id', protect, uploadCover.single('coverImage'), updateBook);
router.delete('/:id', protect, deleteBook);

module.exports = router;
