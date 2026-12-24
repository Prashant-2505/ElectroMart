import connectToDb, { isDbConfigured } from '@/database';
import ResetToken from '@/models/resetToken';
import User from '@/models/user';
import { compare, hash } from 'bcryptjs';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { token, id, password } = await req.json();

    if (!token || !id || !password) {
      return NextResponse.json(
        { success: false, message: 'Invalid password reset request.' },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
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

    const existUser = await User.findById(id);
    if (!existUser) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired reset link.' },
        { status: 400 }
      );
    }

    const resetToken = await ResetToken.findOne({ owner: existUser._id });
    if (!resetToken) {
      return NextResponse.json(
        { success: false, message: 'Reset token expired or not found.' },
        { status: 400 }
      );
    }

    const isValid = await compare(token, resetToken.token);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Reset token is invalid.' },
        { status: 400 }
      );
    }

    const hashedPassword = await hash(password, 10);
    await User.findByIdAndUpdate(id, { password: hashedPassword });
    await ResetToken.deleteMany({ owner: existUser._id });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully. You can now log in.',
    });
  } catch (error) {
    console.error('Reset password verify error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Internal server error.' },
      { status: 500 }
    );
  }
}
