import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { ArrowLeftIcon } from '../components/Icons';
import Toast from '../components/Toast';

const BookDetailPage = () => {
  const { id } = useParams();
  const { addItem } = useCart();

  const [book, setBook] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/books/${id}`)
      .then((res) => {
        const fetched = res.data.book;
        setBook(fetched);
        setSelectedFormat(fetched.formats?.[0] || 'Paperback');
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Book not found');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    setError('');
    setFeedback('');
    try {
      await addItem(book, selectedFormat, quantity);
      setFeedback(`Added ${quantity}x "${book.title}" (${selectedFormat}) to your rental cart.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not add to cart');
    }
  };

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading book details...</p>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="container">
        <div className="alert alert-error">{error || 'Book not found'}</div>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeftIcon size={15} />
          Back to Catalog
        </Link>
      </main>
    );
  }

  const isAvailable = book.availableCopies > 0;

  return (
    <main className="container">
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={15} />
        Back to Catalog
      </Link>

      <Toast message={feedback} onClose={() => setFeedback('')} />
      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="card detail-layout">
        <img
          src={book.coverImageUrl || `/api/books/cover/${book.coverImageId}`}
          alt={book.title}
          className="detail-cover"
        />

        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <span className="badge">{book.category}</span>
            <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
              {isAvailable ? `${book.availableCopies} copies available` : 'Out of stock'}
            </span>
          </div>

          <h1 className="display-title" style={{ fontSize: '2.35rem', marginBottom: 6 }}>
            {book.title}
          </h1>
          <p className="muted" style={{ fontSize: '1rem', marginTop: 0, marginBottom: 18 }}>
            by {book.author}
          </p>

          <p style={{ lineHeight: 1.7, marginBottom: 22 }}>{book.description}</p>

          <div className="detail-specs">
            <div className="detail-spec-item">
              <span className="detail-spec-label">Category</span>
              <strong>{book.category}</strong>
            </div>
            <div className="detail-spec-item">
              <span className="detail-spec-label">Availability</span>
              <strong>{isAvailable ? `${book.availableCopies} copies` : 'Unavailable'}</strong>
            </div>
            <div className="detail-spec-item">
              <span className="detail-spec-label">Rental Fee</span>
              <strong className="num">LKR 250 / copy</strong>
            </div>
            <div className="detail-spec-item">
              <span className="detail-spec-label">Loan Period</span>
              <strong>14 days</strong>
            </div>
          </div>

          <div className="form-group">
            <label>Select Format</label>
            <div className="checkbox-row">
              {book.formats.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`format-chip${selectedFormat === fmt ? ' selected' : ''}`}
                  onClick={() => setSelectedFormat(fmt)}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginTop: 22 }}>
            <div>
              <div className="muted" style={{ fontSize: '0.78rem', marginBottom: 4 }}>
                Quantity
              </div>
              <div className="stepper">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, book.availableCopies), q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn"
              style={{ marginTop: 18, padding: '11px 24px' }}
              disabled={!isAvailable}
              onClick={handleAdd}
            >
              Add to Cart - LKR {(quantity * 250).toFixed(2)}
            </button>
            <Link to="/cart" className="btn btn-secondary" style={{ marginTop: 18, padding: '11px 18px' }}>
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default BookDetailPage;
