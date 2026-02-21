import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users, matches, eloHistory } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { calculateEloChange } from '@/lib/elo';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { player1, player2, player1Score, player2Score, matchDate } = body;

    // Validate input
    if (!player1 || !player2 || player1Score === undefined || player2Score === undefined) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (typeof matchDate !== 'number') {
      return NextResponse.json(
        { message: 'Invalid match date' },
        { status: 400 }
      );
    }

    // Get or create users
    let player1User = await db.query.users.findFirst({
      where: eq(users.name, player1),
    });

    if (!player1User) {
      const result = await db
        .insert(users)
        .values({ name: player1, elo: 1200 })
        .returning();
      player1User = result[0];
    }

    let player2User = await db.query.users.findFirst({
      where: eq(users.name, player2),
    });

    if (!player2User) {
      const result = await db
        .insert(users)
        .values({ name: player2, elo: 1200 })
        .returning();
      player2User = result[0];
    }

    // Calculate ELO changes
    const eloResult = calculateEloChange(
      player1User.elo || 1200,
      player2User.elo || 1200,
      player1Score,
      player2Score
    );

    // Create match
    const matchResult = await db
      .insert(matches)
      .values({
        player1Id: player1User.id,
        player2Id: player2User.id,
        player1Score,
        player2Score,
        matchDate,
      })
      .returning();

    const createdMatch = matchResult[0];

    // Update player ELO ratings
    await db
      .update(users)
      .set({ elo: eloResult.player1NewElo })
      .where(eq(users.id, player1User.id));

    await db
      .update(users)
      .set({ elo: eloResult.player2NewElo })
      .where(eq(users.id, player2User.id));

    // Record ELO history for player 1
    await db.insert(eloHistory).values({
      userId: player1User.id,
      matchId: createdMatch.id,
      eloChange: eloResult.player1Change,
      previousElo: player1User.elo || 1200,
      newElo: eloResult.player1NewElo,
    });

    // Record ELO history for player 2
    await db.insert(eloHistory).values({
      userId: player2User.id,
      matchId: createdMatch.id,
      eloChange: eloResult.player2Change,
      previousElo: player2User.elo || 1200,
      newElo: eloResult.player2NewElo,
    });

    return NextResponse.json(
      {
        message: 'Match registered successfully',
        match: createdMatch,
        eloChanges: {
          player1: {
            previousElo: player1User.elo || 1200,
            newElo: eloResult.player1NewElo,
            change: eloResult.player1Change,
          },
          player2: {
            previousElo: player2User.elo || 1200,
            newElo: eloResult.player2NewElo,
            change: eloResult.player2Change,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error registering match:', error);
    return NextResponse.json(
      { message: 'Failed to register match' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const allMatches = await db.query.matches.findMany({
      with: {
        player1: true,
        player2: true,
      },
    });

    return NextResponse.json(allMatches);
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { message: 'Failed to fetch matches' },
      { status: 500 }
    );
  }
}
