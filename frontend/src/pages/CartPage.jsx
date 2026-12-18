import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BagIcon, CheckCircleIcon, TrashIcon } from '../components/Icons';

const CartPage = () => {
  const { user } = useAuth();
  const {
    items,
    cartLoading,
    totalCount,
    flatRentalFee,
    estimatedTotalFee,
    updateItemQuantity,
    removeItem,
    clearCart,
    refreshCart,
  } = useCart();
  const navigate = useNavigate();

  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [checkoutResult, setCheckoutResult] = useState(null);

  const handleQtyChange = async (itemId, nextQty) => {
    setError('');
    try {
      await updateItemQuantity(itemId, nextQty);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    setError('');
    try {
      await removeItem(itemId);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item');
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login?redirect=/cart');
      return;
    }

    setError('');
    setCheckingOut(true);
    try {
      const res = await api.post('/orders/checkout');
      setCheckoutResult(res.data);
      await refreshCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <main className="container">
      <div className="page-header">
        <h1 className="display-title">Rental Cart</h1>
      </div>

      {!user && items.length > 0 && (
        <div className="alert alert-info">
          <span>
            Browsing as a guest. Your cart is saved locally and will automatically sync when you{' '}
            <Link to="/login?redirect=/cart">log in</Link> or{' '}
            <Link to="/register?redirect=/cart">register</Link>.
          </span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {checkoutResult && (
        <div className="alert alert-success" role="status">
          <CheckCircleIcon size={20} />
          <div>
            <strong>Order Confirmed!</strong> Order ID: <code>{checkoutResult.order._id}</code>
            <div style={{ marginTop: 4 }}>
              Total Fee: <strong>LKR {checkoutResult.order.totalRentalFee.toFixed(2)}</strong> | Due Date:{' '}
              <strong>{new Date(checkoutResult.order.rentalDueDate).toLocaleDateString()}</strong>
            </div>
            {checkoutResult.emailStatus?.previewUrl && (
              <div style={{ marginTop: 4 }}>
                Confirmation email preview:{' '}
                <a href={checkoutResult.emailStatus.previewUrl} target="_blank" rel="noreferrer">
                  View Email
                </a>
              </div>
            )}
            {checkoutResult.emailStatus?.localEmailFile && (
              <div style={{ marginTop: 4 }}>
                Confirmation email saved locally: <code>{checkoutResult.emailStatus.localEmailFile}</code>
              </div>
            )}
            <div style={{ marginTop: 10 }}>
              <Link to="/orders" className="btn btn-sm">
                View My Rental Orders
              </Link>
            </div>
          </div>
        </div>
      )}

      {cartLoading ? (
        <p className="muted">Loading cart...</p>
      ) : items.length === 0 ? (
        <div className="card empty-state">
          <BagIcon size={30} />
          <h3>Your rental cart is empty</h3>
          <p className="muted">Explore the catalog and add books you want to borrow.</p>
          <Link to="/" className="btn">
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="card">
            <div className="table-wrap">
              <table className="table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Format</th>
                  <th>Quantity</th>
                  <th>Fee</th>
                  <th aria-label="Remove" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="cart-book-cell">
                        <img
                          src={item.book.coverImageUrl || `/api/books/cover/${item.book.coverImageId}`}
                          alt={item.book.title}
                          className="cart-thumb"
                        />
                        <div>
                          <Link to={`/books/${item.book._id}`} style={{ color: 'var(--text-primary)' }}>
                            <strong>{item.book.title}</strong>
                          </Link>
                          <div className="muted">{item.book.author}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge">{item.format}</span>
                    </td>
                    <td>
                      <div className="stepper">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => handleQtyChange(item._id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => handleQtyChange(item._id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>LKR {(item.quantity * flatRentalFee).toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        aria-label={`Remove ${item.book.title}`}
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRemove(item._id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>

            <div style={{ marginTop: 16 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
                Clear Cart
              </button>
            </div>
          </div>

          <aside className="card summary-card">
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: 14 }}>
              Order Summary
            </h3>
            <div className="summary-row">
              <span>Books ({totalCount} {totalCount === 1 ? 'copy' : 'copies'})</span>
              <span>LKR {estimatedTotalFee.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Rate per copy</span>
              <span>LKR {flatRentalFee.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Borrowing period</span>
              <span>14 days</span>
            </div>
            <div className="summary-row">
              <span>Estimated due date</span>
              <span className="num">
                {new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>LKR {estimatedTotalFee.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="btn"
              style={{ width: '100%', marginTop: 18, padding: '11px 18px' }}
              disabled={checkingOut}
              onClick={handleCheckout}
            >
              {checkingOut
                ? 'Processing...'
                : user
                  ? 'Complete Mock Checkout'
                  : 'Login to Checkout'}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
};

export default CartPage;
