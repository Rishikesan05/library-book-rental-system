require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { getGridFSBucket, uploadBufferToGridFS } = require('../config/gridfs');
const Book = require('../models/Book');
const demoBooks = require('./demoBooks');

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const wrapTitle = (title, maxLen = 17) => {
  const words = title.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxLen) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
};

const getCategoryMotif = (category) => {
  if (category === 'Fiction') {
    return `<path d="M90 120 Q158 76 226 120" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
  <circle cx="158" cy="100" r="4" fill="rgba(255,255,255,0.45)"/>`;
  }
  if (category === 'Non-Fiction') {
    return `<line x1="68" y1="104" x2="248" y2="104" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
  <line x1="98" y1="112" x2="218" y2="112" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>`;
  }
  if (category === 'Academic') {
    return `<rect x="138" y="88" width="40" height="28" rx="3" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="1.2"/>
  <line x1="158" y1="88" x2="158" y2="116" stroke="rgba(255,255,255,0.32)" stroke-width="1.2"/>`;
  }
  return `<polygon points="158,84 166,102 184,102 170,112 175,128 158,118 141,128 146,112 132,102 150,102" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.3"/>`;
};

const generateCoverSvgBuffer = ({ title, author, category, accentColor }) => {
  const bg = accentColor || '#1e3a5f';
  const lines = wrapTitle(title);
  const startY = lines.length <= 2 ? 198 : 176;
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="158" y="${startY + idx * 33}" text-anchor="middle" fill="#faf8f5" font-family="Georgia, 'Times New Roman', serif" font-size="23" font-weight="bold">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  const motif = getCategoryMotif(category);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
  <defs>
    <linearGradient id="coverShade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.1"/>
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.24"/>
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#000000" stop-opacity="0.16"/>
      <stop offset="82%" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="300" height="400" fill="${bg}"/>
  <rect width="300" height="400" fill="url(#coverShade)"/>
  <rect x="0" y="0" width="24" height="400" fill="url(#spine)"/>
  <rect x="34" y="20" width="246" height="360" fill="none" stroke="rgba(250,248,245,0.22)" stroke-width="1"/>
  <text x="158" y="60" text-anchor="middle" fill="rgba(250,248,245,0.78)" font-family="Arial, sans-serif" font-size="11" letter-spacing="2.5">${escapeXml(category.toUpperCase())}</text>
  ${motif}
  ${titleSvg}
  <line x1="118" y1="322" x2="198" y2="322" stroke="rgba(250,248,245,0.34)" stroke-width="1"/>
  <text x="158" y="352" text-anchor="middle" fill="rgba(250,248,245,0.9)" font-family="Arial, sans-serif" font-size="13.5">${escapeXml(author)}</text>
</svg>`;

  return Buffer.from(svg, 'utf-8');
};

const seedBooks = async () => {
  try {
    await connectDB();

    await Book.deleteMany({});
    const bucket = getGridFSBucket();
    const existingFiles = await bucket.find({}).toArray();
    for (const file of existingFiles) {
      await bucket.delete(file._id);
    }

    const insertedBooks = [];

    for (const item of demoBooks) {
      const svgBuffer = generateCoverSvgBuffer(item);
      const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const coverImageId = await uploadBufferToGridFS(
        svgBuffer,
        `${slug}-cover.svg`,
        'image/svg+xml'
      );

      const book = await Book.create({
        title: item.title,
        author: item.author,
        description: item.description,
        coverImageId,
        category: item.category,
        formats: item.formats,
        availableCopies: item.availableCopies,
      });

      insertedBooks.push(book);
    }

    console.log(
      `Seeded ${insertedBooks.length} demo books with GridFS cover images successfully.`
    );
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedBooks();
