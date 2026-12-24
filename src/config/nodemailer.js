import nodemailer from 'nodemailer';

let cachedTransporter = null;

export function getTransporter() {
  const user = process.env.EMAIL_USER || process.env.MAIL;
  const pass = process.env.EMAIL_PASS || process.env.PASS;

  if (!user || !pass) {
    throw new Error('Email service credentials are not configured.');
  }

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user, pass },
    });
  }

  return cachedTransporter;
}

export default getTransporter;
