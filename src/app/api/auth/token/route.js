import connectToDb, { isDbConfigured } from '@/database';
import AuthUser from '@/middleware/AuthUser';
import User from '@/models/user';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const authUser = await AuthUser();
    if (!authUser) {
      return NextResponse.json({
        success: false,
        authenticated: false,
        user: null,
      });
    }

    let userPayload = {
      id: authUser.id,
      email: authUser.email,
      name: authUser.name || authUser.email?.split('@')[0] || 'Customer',
      role: authUser.role || 'customer',
      address: '',
    };

    if (isDbConfigured()) {
      const conn = await connectToDb();
      if (conn) {
        const dbUser = await User.findById(authUser.id).select('-password').lean();
        if (!dbUser) {
          return NextResponse.json({
            success: false,
            authenticated: false,
            user: null,
          });
        }
        userPayload = {
          id: String(dbUser._id),
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
          address: dbUser.address || '',
        };
      }
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      user: userPayload,
    });
  } catch (error) {
    console.error('Token verify error:', error.message);
    return NextResponse.json({
      success: false,
      authenticated: false,
      user: null,
    });
  }
}
