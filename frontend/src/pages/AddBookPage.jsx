import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon, UploadIcon } from '../components/Icons';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMAT_OPTIONS = ['Hardcover', 'Paperback', 'E-Book'];

const AddBookPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fiction');
  const [formats, setFormats] = useState(['Paperback']);
  const [availableCopies, setAvailableCopies] = useState(5);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview('');
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  if (!user) {
    return (
      <main className="container">
        <div className="alert alert-error">
          <span>
            Please <Link to="/login?redirect=/books/new">log in</Link> to add a new book to the catalog.
          </span>
        </div>
      </main>
    );
  }

  const toggleFormat = (fmt) => {
    setFormats((prev) =>
      prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!coverFile) {
      setError('Please select a cover image file to upload.');
      return;
    }
    if (formats.length === 0) {
      setError('Please select at least one format.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('author', author);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('formats', JSON.stringify(formats));
    formData.append('availableCopies', String(availableCopies));
    formData.append('coverImage', coverFile);

    setSubmitting(true);
    try {
      const res = await api.post('/books', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/books/${res.data.book._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload book');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container">
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={15} />
        Back to Catalog
      </Link>

      <div className="card form-box" style={{ maxWidth: 560, marginTop: 8 }}>
        <h2 style={{ marginBottom: 18 }}>Add Book</h2>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="book-title">Title</label>
            <input
              id="book-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-author">Author</label>
            <input
              id="book-author"
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-desc">Description</label>
            <textarea
              id="book-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <div className="checkbox-row">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`format-chip${category === c ? ' selected' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="book-copies">Available Copies</label>
            <input
              id="book-copies"
              type="number"
              min="0"
              required
              value={availableCopies}
              onChange={(e) => setAvailableCopies(Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label>Formats</label>
            <div className="checkbox-row">
              {FORMAT_OPTIONS.map((fmt) => {
                const selected = formats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    className={`format-chip${selected ? ' selected' : ''}`}
                    onClick={() => toggleFormat(fmt)}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="book-cover">Cover Image</label>
            <input
              id="book-cover"
              type="file"
              accept="image/*"
              required
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
            {coverPreview && (
              <div className="cover-preview-wrap">
                <img src={coverPreview} alt="Cover preview" className="cover-preview-img" />
                <div className="muted">
                  <strong>{coverFile?.name}</strong>
                  <div>Ready to upload to MongoDB GridFS</div>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="btn" style={{ width: '100%', padding: '11px 18px' }} disabled={submitting}>
            <UploadIcon size={16} />
            {submitting ? 'Uploading...' : 'Create Book'}
          </button>
        </form>
      </div>
    </main>
  );
};

export default AddBookPage;
