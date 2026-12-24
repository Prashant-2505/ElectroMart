import connectToDb, { isDbConfigured } from '@/database/index';
import { requireAuth } from '@/middleware/AuthUser';
import User from '@/models/user';
import { hash } from 'bcryptjs';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { user: authUser, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();
    const { name, address, password } = await req.json();

    const user = await User.findById(authUser.id);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    const updateFields = {};
    if (typeof name === 'string' && name.trim().length > 0) {
      updateFields.name = name.trim();
    }
    if (typeof address === 'string') {
      updateFields.address = address.trim();
    }
    if (typeof password === 'string' && password.length > 0) {
      if (password.length < 6) {
        return NextResponse.json(
          { success: false, message: 'New password must be at least 6 characters.' },
          { status: 400 }
        );
      }
      updateFields.password = await hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      authUser.id,
      { $set: updateFields },
      { new: true }
    )
      .select('-password')
      .lean();

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
      updatedUser: {
        id: String(updatedUser._id),
        name: updatedUser.name,
        email: updatedUser.email,
        address: updatedUser.address || '',
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error('Update user error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}
