import connectToDb, { isDbConfigured } from '@/database';
import { requireAdmin } from '@/middleware/AuthUser';
import User from '@/models/user';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    if (!isDbConfigured()) {
      return NextResponse.json({
        success: true,
        users: [],
        message: 'Database not configured.',
      });
    }

    await connectToDb();
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      message: 'All users fetched successfully.',
      users,
    });
  } catch (error) {
    console.error('Admin allUser error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Internal server error while fetching users.' },
      { status: 500 }
    );
  }
}