import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { like } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';

    if (query.length === 0) {
      return NextResponse.json([]);
    }

    // Search for users by name (case-insensitive)
    const results = await db.query.users.findMany({
      where: like(users.name, `%${query}%`),
      limit: 10,
    });

    return NextResponse.json(
      results.map((user) => ({
        id: user.id,
        name: user.name,
        elo: user.elo || 1200,
      }))
    );
  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json(
      { message: 'Failed to search users' },
      { status: 500 }
    );
  }
}
