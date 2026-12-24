import connectToDb, { isDbConfigured } from '@/database/index';
import { getJwtSecret } from '@/middleware/AuthUser';
import User from '@/models/user';
import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please enter both email and password.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: 'Database is not configured. Set MONGO_URI to enable user accounts.',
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
    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const checkPassword = await compare(password, existingUser.password);
    if (!checkPassword) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      {
        id: String(existingUser._id),
        email: existingUser.email,
        role: existingUser.role,
        name: existingUser.name,
      },
      getJwtSecret(),
      { expiresIn: '1d' }
    );

    cookies().set({
      name: 'access_token',
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    return NextResponse.json({
      success: true,
      message: 'Welcome back to ElectroMart!',
      user: {
        id: String(existingUser._id),
        email: existingUser.email,
        name: existingUser.name,
        role: existingUser.role,
        address: existingUser.address || '',
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}
