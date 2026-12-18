const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

let cachedTransporter = null;
let transporterMode = 'smtp';

const getTransporter = async () => {
  if (cachedTransporter) return { transporter: cachedTransporter, mode: transporterMode };

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    transporterMode = 'smtp';
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  if (process.env.LOCAL_EMAIL_MODE === 'true') {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    transporterMode = 'local';
    return { transporter: cachedTransporter, mode: transporterMode };
  }

  try {
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    transporterMode = 'ethereal';
  } catch {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    transporterMode = 'local';
  }

  return { transporter: cachedTransporter, mode: transporterMode };
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const sendRentalConfirmationEmail = async ({ user, order }) => {
  const { transporter, mode } = await getTransporter();
  const fromAddress =
    process.env.SMTP_FROM || '"Library Book Rental" <no-reply@libraryrental.local>';

  const itemRowsHtml = order.books
    .map(
      (b) => `
      <tr>
        <td style="padding:8px;border:1px solid #ddd;">${b.title}</td>
        <td style="padding:8px;border:1px solid #ddd;">${b.format}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:center;">${b.quantity}</td>
        <td style="padding:8px;border:1px solid #ddd;text-align:right;">LKR ${b.subtotal.toFixed(2)}</td>
      </tr>`
    )
    .join('');

  const itemLinesText = order.books
    .map(
      (b) =>
        `- ${b.title} (${b.format}) x${b.quantity} - LKR ${b.subtotal.toFixed(2)}`
    )
    .join('\n');

  const orderDateStr = formatDate(order.orderDate);
  const dueDateStr = formatDate(order.rentalDueDate);

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <h2>Rental Confirmation</h2>
      <p>Hi ${user.name},</p>
      <p>Thank you for renting with the Library &amp; Book Rental Management System. Here are your rental order details:</p>
      <p>
        <strong>Order ID:</strong> ${order._id}<br/>
        <strong>Rental Date:</strong> ${orderDateStr}<br/>
        <strong>Due Date:</strong> ${dueDateStr}
      </p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <thead>
          <tr style="background:#f4f4f4;">
            <th style="padding:8px;border:1px solid #ddd;text-align:left;">Book Title</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:left;">Format</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:center;">Qty</th>
            <th style="padding:8px;border:1px solid #ddd;text-align:right;">Fee</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>
      <p style="font-size:16px;"><strong>Total Rental Fee:</strong> LKR ${order.totalRentalFee.toFixed(2)}</p>
      <p>Please return physical copies on or before <strong>${dueDateStr}</strong>.</p>
    </div>
  `;

  const text = [
    `Hi ${user.name},`,
    '',
    'Your book rental order has been confirmed.',
    `Order ID: ${order._id}`,
    `Rental Date: ${orderDateStr}`,
    `Due Date: ${dueDateStr}`,
    '',
    'Rental Summary:',
    itemLinesText,
    '',
    `Total Rental Fee: LKR ${order.totalRentalFee.toFixed(2)}`,
    '',
    `Please return physical copies by ${dueDateStr}.`,
  ].join('\n');

  const info = await transporter.sendMail({
    from: fromAddress,
    to: user.email,
    subject: `Book Rental Confirmation - Order #${order._id}`,
    text,
    html,
  });

  let localEmailFile = null;
  if (mode === 'local') {
    const emailsDir = path.resolve(__dirname, '../../emails');
    fs.mkdirSync(emailsDir, { recursive: true });
    localEmailFile = path.join(emailsDir, `order-${order._id}.html`);
    fs.writeFileSync(localEmailFile, html, 'utf-8');
    console.log(`Local confirmation email saved to: ${localEmailFile}`);
  }

  const previewUrl = mode === 'ethereal' ? nodemailer.getTestMessageUrl(info) || null : null;
  if (previewUrl) {
    console.log(`Nodemailer Ethereal preview URL: ${previewUrl}`);
  }

  return {
    messageId: info.messageId,
    previewUrl,
    localEmailFile,
  };
};

module.exports = { sendRentalConfirmationEmail };
