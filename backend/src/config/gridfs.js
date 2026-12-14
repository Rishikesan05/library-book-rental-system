const mongoose = require('mongoose');
const { Readable } = require('stream');

const BUCKET_NAME = 'bookCovers';

const getGridFSBucket = () => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB connection is not initialized');
  }
  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
};

const uploadBufferToGridFS = (buffer, filename, contentType) => {
  return new Promise((resolve, reject) => {
    const bucket = getGridFSBucket();
    const readableStream = Readable.from(buffer);
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: contentType || 'application/octet-stream',
    });

    readableStream
      .pipe(uploadStream)
      .on('error', reject)
      .on('finish', () => resolve(uploadStream.id));
  });
};

const deleteFromGridFS = async (fileId) => {
  if (!fileId) return;
  const bucket = getGridFSBucket();
  const objectId = typeof fileId === 'string' ? new mongoose.Types.ObjectId(fileId) : fileId;
  await bucket.delete(objectId);
};

module.exports = {
  BUCKET_NAME,
  getGridFSBucket,
  uploadBufferToGridFS,
  deleteFromGridFS,
};
