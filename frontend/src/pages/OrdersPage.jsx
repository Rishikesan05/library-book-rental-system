import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BookIcon } from '../components/Icons';

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    api
      .get('/orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <main className="container">
        <div className="alert alert-error">
          <span>
            Please <Link to="/login?redirect=/orders">log in</Link> to view your rental orders.
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <h1 className="display-title">My Orders</h1>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="card empty-state">
          <BookIcon size={30} />
          <h3>No rental orders yet</h3>
          <p className="muted">Your completed checkouts will appear here with due dates and receipts.</p>
          <Link to="/" className="btn">
            Browse Books
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {orders.map((order) => (
            <section key={order._id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div>
                  <span className="muted">Order ID: </span>
                  <code>{order._id}</code>
                </div>
                <span className="badge badge-available">
                  {order.status}
                </span>
              </div>

              <div className="hero-meta" style={{ marginBottom: 16 }}>
                <span className="meta-chip">
                  Rented: {new Date(order.orderDate).toLocaleDateString()}
                </span>
                <span className="meta-chip">
                  Due: {new Date(order.rentalDueDate).toLocaleDateString()}
                </span>
                <span className="meta-chip">
                  Total: LKR {order.totalRentalFee.toFixed(2)}
                </span>
              </div>

              <div className="table-wrap">
                <table className="table">
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Format</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.books.map((b, idx) => (
                    <tr key={`${order._id}-${idx}`}>
                      <td>
                        <div className="cart-book-cell">
                          {b.book?.coverImageId && (
                            <img
                              src={`/api/books/cover/${b.book.coverImageId}`}
                              alt={b.title}
                              className="cart-thumb"
                            />
                          )}
                          <div>
                            <strong>{b.title}</strong>
                            {b.author && <div className="muted">{b.author}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span className="badge">{b.format}</span></td>
                      <td className="num">{b.quantity}</td>
                      <td className="num">LKR {b.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
};

export default OrdersPage;
