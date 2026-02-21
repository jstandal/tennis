import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { users, matches } from '@/lib/db/schema';

export async function GET() {
  try {
    // Get all users
    const allUsers = await db.query.users.findMany();

    // Calculate stats for each user
    const playerStats = await Promise.all(
      allUsers.map(async (user) => {
        // Get all matches for this user
        const userMatches = await db.query.matches.findMany({
          where: (matches, { or, eq }) =>
            or(eq(matches.player1Id, user.id), eq(matches.player2Id, user.id)),
        });

        // Calculate wins and losses
        let wins = 0;
        let losses = 0;

        userMatches.forEach((match) => {
          if (match.player1Id === user.id) {
            if (match.player1Score > match.player2Score) {
              wins++;
            } else {
              losses++;
            }
          } else {
            if (match.player2Score > match.player1Score) {
              wins++;
            } else {
              losses++;
            }
          }
        });

        const totalMatches = wins + losses;
        const winRate = totalMatches > 0 ? (wins / totalMatches) * 100 : 0;

        return {
          name: user.name,
          wins,
          losses,
          totalMatches,
          winRate: parseFloat(winRate.toFixed(1)),
          elo: Math.round(user.elo || 1200),
        };
      })
    );

    // Filter out users with no matches and sort by ELO
    const leaderboard = playerStats
      .filter((player) => player.totalMatches > 0)
      .sort((a, b) => b.elo - a.elo);

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { message: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
