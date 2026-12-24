import connectToDb, { isDbConfigured } from '@/database';
import { isValidObjectId } from '@/lib/format';
import { requireAdmin } from '@/middleware/AuthUser';
import User from '@/models/user';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function DELETE(req) {
  const { user: adminUser, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: 'Valid user ID is required.' },
        { status: 400 }
      );
    }

    if (id === adminUser.id) {
      return NextResponse.json(
        { success: false, message: 'You cannot delete your own admin account.' },
        { status: 400 }
      );
    }

    if (!isDbConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Database not configured.' },
        { status: 503 }
      );
    }

    await connectToDb();
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    console.error('Delete user error:', error.message);
    return NextResponse.json(
      { success: false, message: 'Error while deleting user.' },
      { status: 500 }
    );
  }
}
