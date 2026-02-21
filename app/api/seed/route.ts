import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users, matches } from '@/lib/db/schema';
import { calculateEloChange } from '@/lib/elo';
import { eloHistory } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST() {
  try {
    // Create test users
    const testUsers = [
      { name: 'Alice Johnson', email: 'alice@example.com' },
      { name: 'Bob Smith', email: 'bob@example.com' },
      { name: 'Charlie Brown', email: 'charlie@example.com' },
      { name: 'Diana Prince', email: 'diana@example.com' },
      { name: 'Eve Wilson', email: 'eve@example.com' },
    ];

    const createdUsers = [];
    for (const user of testUsers) {
      const result = await db
        .insert(users)
        .values({
          name: user.name,
          email: user.email,
          elo: 1200,
        })
        .returning();
      createdUsers.push(result[0]);
    }

    // Create test matches with dates spread over time
    const baseDate = new Date('2026-01-01').getTime();
    const testMatches = [
      {
        player1Id: createdUsers[0].id, // Alice
        player2Id: createdUsers[1].id, // Bob
        player1Score: 2,
        player2Score: 1,
        matchDate: baseDate,
      },
      {
        player1Id: createdUsers[1].id, // Bob
        player2Id: createdUsers[2].id, // Charlie
        player1Score: 1,
        player2Score: 2,
        matchDate: baseDate + 86400000, // +1 day
      },
      {
        player1Id: createdUsers[0].id, // Alice
        player2Id: createdUsers[2].id, // Charlie
        player1Score: 2,
        player2Score: 0,
        matchDate: baseDate + 172800000, // +2 days
      },
      {
        player1Id: createdUsers[3].id, // Diana
        player2Id: createdUsers[4].id, // Eve
        player1Score: 1,
        player2Score: 2,
        matchDate: baseDate + 259200000, // +3 days
      },
      {
        player1Id: createdUsers[0].id, // Alice
        player2Id: createdUsers[3].id, // Diana
        player1Score: 2,
        player2Score: 1,
        matchDate: baseDate + 345600000, // +4 days
      },
      {
        player1Id: createdUsers[1].id, // Bob
        player2Id: createdUsers[4].id, // Eve
        player1Score: 0,
        player2Score: 2,
        matchDate: baseDate + 432000000, // +5 days
      },
      {
        player1Id: createdUsers[2].id, // Charlie
        player2Id: createdUsers[3].id, // Diana
        player1Score: 2,
        player2Score: 1,
        matchDate: baseDate + 518400000, // +6 days
      },
      {
        player1Id: createdUsers[0].id, // Alice
        player2Id: createdUsers[4].id, // Eve
        player1Score: 2,
        player2Score: 0,
        matchDate: baseDate + 604800000, // +7 days
      },
    ];

    // Process each match and calculate ELO
    for (const testMatch of testMatches) {
      const player1 = createdUsers.find((u) => u.id === testMatch.player1Id)!;
      const player2 = createdUsers.find((u) => u.id === testMatch.player2Id)!;

      // Calculate ELO changes
      const eloResult = calculateEloChange(
        player1.elo || 1200,
        player2.elo || 1200,
        testMatch.player1Score,
        testMatch.player2Score
      );

      // Create match
      const matchResult = await db
        .insert(matches)
        .values({
          player1Id: testMatch.player1Id,
          player2Id: testMatch.player2Id,
          player1Score: testMatch.player1Score,
          player2Score: testMatch.player2Score,
          matchDate: testMatch.matchDate,
        })
        .returning();

      const createdMatch = matchResult[0];

      // Update player ELO ratings
      await db
        .update(users)
        .set({ elo: eloResult.player1NewElo })
        .where(eq(users.id, testMatch.player1Id));

      await db
        .update(users)
        .set({ elo: eloResult.player2NewElo })
        .where(eq(users.id, testMatch.player2Id));

      // Record ELO history for both players
      await db.insert(eloHistory).values({
        userId: testMatch.player1Id,
        matchId: createdMatch.id,
        eloChange: eloResult.player1Change,
        previousElo: player1.elo || 1200,
        newElo: eloResult.player1NewElo,
      });

      await db.insert(eloHistory).values({
        userId: testMatch.player2Id,
        matchId: createdMatch.id,
        eloChange: eloResult.player2Change,
        previousElo: player2.elo || 1200,
        newElo: eloResult.player2NewElo,
      });

      // Update the users in memory for next match calculation
      const updatedPlayer1 = createdUsers.find((u) => u.id === testMatch.player1Id)!;
      const updatedPlayer2 = createdUsers.find((u) => u.id === testMatch.player2Id)!;
      updatedPlayer1.elo = eloResult.player1NewElo;
      updatedPlayer2.elo = eloResult.player2NewElo;
    }

    return NextResponse.json(
      {
        message: 'Test data seeded successfully',
        users: createdUsers,
        matchesCreated: testMatches.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json(
      { message: 'Failed to seed database', error: String(error) },
      { status: 500 }
    );
  }
}
