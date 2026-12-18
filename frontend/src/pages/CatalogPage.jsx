import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { BookIcon, CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from '../components/Icons';
import Toast from '../components/Toast';

const CATEGORIES = ['all', 'Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['all', 'Hardcover', 'Paperback', 'E-Book'];

const CatalogPage = () => {
  const { addItem } = useCart();

  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('all');
  const [format, setFormat] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);

  const [selectedFormats, setSelectedFormats] = useState({});
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const formatMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (formatMenuRef.current && !formatMenuRef.current.contains(e.target)) {
        setFormatMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        setPage(1);
        setSearch(searchInput);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = { page, limit: 10 };
    if (search.trim()) params.search = search.trim();
    if (category !== 'all') params.category = category;
    if (format !== 'all') params.format = format;
    if (availability !== 'all') params.availability = availability;

    api
      .get('/books', { params })
      .then((res) => {
        if (!active) return;
        setBooks(res.data.books || []);
        setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load books');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'all' ||
    format !== 'all' ||
    availability !== 'all';

  return () => {
      active = false;
    };
  }, [search, category, format, availability, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('all');
    setFormat('all');
    setAvailability('all');
    setPage(1);
  };

  const handleAddToCart = async (book) => {
    setFeedback('');
    setError('');
    const chosenFormat = selectedFormats[book._id] || book.formats[0];
    try {
      await addItem(book, chosenFormat, 1);
      setFeedback(`Added "${book.title}" (${chosenFormat}) to your rental cart.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not add book to cart');
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'all' ||
    format !== 'all' ||
    availability !== 'all';

  return (
    <main className="container">
      <div className="catalog-top">
        <div className="catalog-heading">
          <h1 className="display-title">Book Catalog</h1>
          <span className="muted num">
            {pagination.total} {pagination.total === 1 ? 'book' : 'books'} &middot; LKR 250 / 14 days
          </span>
        </div>

        <form onSubmit={handleSearchSubmit} className="catalog-search-form">
          <div className="search-field">
            <SearchIcon size={15} />
            <input
              type="text"
              aria-label="Search books"
              placeholder="Search title, author, or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput('');
                  setSearch('');
                  setPage(1);
                }}
              >
                <CloseIcon size={12} />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="catalog-toolbar">
        <div className="category-tabs" role="tablist" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              className={`tab-underline${category === c ? ' active' : ''}`}
              onClick={() => {
                setCategory(c);
                setPage(1);
              }}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>

        <div className="toolbar-right">
          <div className="dropdown-wrap" ref={formatMenuRef}>
            <button
              type="button"
              className={`filter-trigger${format !== 'all' ? ' active' : ''}`}
              aria-expanded={formatMenuOpen}
              aria-haspopup="listbox"
              onClick={() => setFormatMenuOpen((o) => !o)}
            >
              <span>{format === 'all' ? 'Format: All' : format}</span>
              <ChevronDownIcon size={14} />
            </button>

            {formatMenuOpen && (
              <div className="filter-menu" role="listbox" aria-label="Select format">
                {FORMATS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="option"
                    aria-selected={format === f}
                    className={`filter-menu-item${format === f ? ' selected' : ''}`}
                    onClick={() => {
                      setFormat(f);
                      setPage(1);
                      setFormatMenuOpen(false);
                    }}
                  >
                    <span>{f === 'all' ? 'All Formats' : f}</span>
                    {format === f && <CheckIcon size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <label className="switch-control">
            <input
              type="checkbox"
              checked={availability === 'available'}
              onChange={(e) => {
                setAvailability(e.target.checked ? 'available' : 'all');
                setPage(1);
              }}
            />
            <span className="switch-track" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
            <span className="switch-label">Available only</span>
          </label>

          {hasActiveFilters && (
            <button type="button" onClick={handleResetFilters} className="reset-link">
              Reset
            </button>
          )}
        </div>
      </div>

      <Toast message={feedback} onClose={() => setFeedback('')} />
      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="skeleton-grid" aria-busy="true" aria-label="Loading books">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="skeleton-card" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="card empty-state">
          <BookIcon size={28} />
          <h3>No matching books</h3>
          <p className="muted">Try adjusting your search query or clearing active filters.</p>
          <button type="button" onClick={handleResetFilters} className="btn btn-secondary">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => {
            const isAvailable = book.availableCopies > 0;
            const currentFormat = selectedFormats[book._id] || book.formats[0];
            const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'all' ||
    format !== 'all' ||
    availability !== 'all';

  return (
              <article key={book._id} className="book-card">
                <Link to={`/books/${book._id}`} className="book-cover-wrap">
                  <img
                    src={book.coverImageUrl || `/api/books/cover/${book.coverImageId}`}
                    alt={book.title}
                    className="book-cover"
                    loading="lazy"
                  />
                </Link>
                <div className="book-body">
                  <div className="book-meta-row">
                    <span className="badge">{book.category}</span>
                    <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
                      {isAvailable ? `${book.availableCopies} left` : 'Out of stock'}
                    </span>
                  </div>
                  <h2 className="book-title">
                    <Link to={`/books/${book._id}`}>{book.title}</Link>
                  </h2>
                  <div className="muted">by {book.author}</div>

                  <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="card-format-group" role="group" aria-label={`Format for ${book.title}`}>
                      {book.formats.map((f) => (
                        <button
                          key={f}
                          type="button"
                          className={`card-format-pill${currentFormat === f ? ' active' : ''}`}
                          onClick={() =>
                            setSelectedFormats((prev) => ({
                              ...prev,
                              [book._id]: f,
                            }))
                          }
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ flex: 1 }}
                        disabled={!isAvailable}
                        onClick={() => handleAddToCart(book)}
                      >
                        Add to Cart
                      </button>
                      <Link to={`/books/${book._id}`} className="btn btn-secondary btn-sm">
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Catalog pagination">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={page <= 1}
            onClick={() => handlePageChange(Math.max(1, page - 1))}
          >
            Previous
          </button>
          <span className="muted">
            Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong>
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={page >= pagination.totalPages}
            onClick={() => handlePageChange(Math.min(pagination.totalPages, page + 1))}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
};

export default CatalogPage;
