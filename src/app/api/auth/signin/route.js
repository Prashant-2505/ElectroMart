import connectToDb, { isDbConfigured } from '@/database/index';
import User from '@/models/user';
import { hash } from 'bcryptjs';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields.' },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: 'Database is not configured. Set MONGO_URI to create accounts.',
        },
        { status: 503 }
      );
    }

    const conn = await connectToDb();
    if (!conn) {
      return NextResponse.json(
        { success: false, message: 'Could not connect to database. Please try again.' },
        { status: 503 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const hashedPassword = await hash(password, 10);
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'customer',
    });

    return NextResponse.json(
      { success: true, message: 'Account created successfully! Please log in.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}