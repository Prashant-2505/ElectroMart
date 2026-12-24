import { getTransporter } from '@/config/nodemailer';
import connectToDb, { isDbConfigured } from '@/database';
import ResetToken from '@/models/resetToken';
import User from '@/models/user';
import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database is not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();

    const existUser = await User.findOne({ email });
    if (!existUser) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists for that email, a reset link has been sent.',
      });
    }

    const existingToken = await ResetToken.findOne({ owner: existUser._id });
    if (existingToken) {
      return NextResponse.json(
        { success: false, message: 'A reset link was already requested recently. Please check your email.' },
        { status: 429 }
      );
    }

    const generatedToken = crypto.randomBytes(32).toString('hex');
    await ResetToken.create({
      owner: existUser._id,
      token: generatedToken,
    });

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      req.nextUrl?.origin ||
      'http://localhost:3000';
    const resetUrl = `${origin}/reset-password?token=${generatedToken}&id=${existUser._id}`;

    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER || process.env.MAIL,
      to: existUser.email,
      subject: 'Reset your ElectroMart password',
      html: `
        <div style="font-family: Inter, system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #0F172A;">ElectroMart Password Reset</h2>
          <p style="color: #475569;">Click the button below to choose a new password. This link expires in 1 hour.</p>
          <a href="${resetUrl}" style="display:inline-block;background:#0066FF;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">Reset Password</a>
          <p style="color:#94A3B8;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: 'Password reset link sent to your email.',
    });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Unable to send reset email right now.' },
      { status: 500 }
    );
  }
}
