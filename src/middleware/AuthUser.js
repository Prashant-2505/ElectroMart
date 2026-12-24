import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  return 'electromart-dev-secret-change-in-production';
}

const AuthUser = async () => {
  try {
    const cookieStore = cookies();
    const accessToken = cookieStore.get('access_token');
    if (!accessToken?.value) return null;

    const extracted = jwt.verify(accessToken.value, getJwtSecret());
    if (!extracted || !extracted.id) return null;
    return extracted;
  } catch {
    return null;
  }
};

export async function requireAuth() {
  const user = await AuthUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: 'Authentication required. Please log in.' },
        { status: 401 }
      ),
    };
  }
  return { user, errorResponse: null };
}

export async function requireAdmin() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return { user: null, errorResponse };

  if (user.role !== 'admin') {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: 'Admin privileges required.' },
        { status: 403 }
      ),
    };
  }
  return { user, errorResponse: null };
}

export default AuthUser;