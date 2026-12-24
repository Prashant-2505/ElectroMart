import { NextResponse } from 'next/server';
import { cacheGet, cacheSet } from '@/lib/redis';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const existing = (await cacheGet('newsletter:subscribers')) || [];
    if (existing.includes(email)) {
      return NextResponse.json({
        success: true,
        message: 'You are already subscribed to ElectroMart updates.',
      });
    }

    await cacheSet('newsletter:subscribers', [...existing, email], 60 * 60 * 24 * 30);

    return NextResponse.json({
      success: true,
      message: 'Thanks for subscribing! Watch your inbox for drops & offers.',
    });
  } catch (error) {
    console.error('Newsletter API error:', error);
    return NextResponse.json(
      { success: false, message: 'Could not subscribe right now. Please try again.' },
      { status: 500 }
    );
  }
}
