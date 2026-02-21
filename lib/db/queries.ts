import { db } from './client';
import { users, matches, tournaments, tournamentParticipants } from './schema';
import { eq, and, desc, sql } from 'drizzle-orm';

// ==================== USER QUERIES ====================

export async function createUser(name: string, email?: string) {
  try {
    const result = await db
      .insert(users)
      .values({ name, email })
      .returning();
    return result[0];
  } catch (error) {
    throw new Error(`Failed to create user: ${error}`);
  }
}

export async function getUser(id: number) {
  return db.query.users.findFirst({
    where: eq(users.id, id),
  });
}

export async function getUserByName(name: string) {
  return db.query.users.findFirst({
    where: eq(users.name, name),
  });
}

export async function getAllUsers() {
  return db.query.users.findMany();
}

// ==================== MATCH QUERIES ====================

export async function createMatch(
  player1Id: number,
  player2Id: number,
  player1Score: number,
  player2Score: number,
  matchDate: number,
  tournamentId?: number,
  notes?: string
) {
  try {
    const result = await db
      .insert(matches)
      .values({
        player1Id,
        player2Id,
        player1Score,
        player2Score,
        matchDate,
        tournamentId,
        notes,
      })
      .returning();
    return result[0];
  } catch (error) {
    throw new Error(`Failed to create match: ${error}`);
  }
}

export async function getMatch(id: number) {
  return db.query.matches.findFirst({
    where: eq(matches.id, id),
    with: {
      player1: true,
      player2: true,
    },
  });
}

export async function getMatchesByPlayer(playerId: number) {
  return db.query.matches.findMany({
    where: (matches, { or, eq }) =>
      or(eq(matches.player1Id, playerId), eq(matches.player2Id, playerId)),
    orderBy: desc(matches.matchDate),
  });
}

export async function getMatchesByTournament(tournamentId: number) {
  return db.query.matches.findMany({
    where: eq(matches.tournamentId, tournamentId),
    orderBy: desc(matches.matchDate),
  });
}

export async function getAllMatches() {
  return db.query.matches.findMany({
    orderBy: desc(matches.matchDate),
  });
}

export async function getPlayerStats(playerId: number) {
  const allMatches = await getMatchesByPlayer(playerId);

  let wins = 0;
  let losses = 0;

  allMatches.forEach((match) => {
    if (match.player1Id === playerId) {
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

  const winRate = allMatches.length > 0 ? (wins / allMatches.length) * 100 : 0;

  return {
    wins,
    losses,
    totalMatches: allMatches.length,
    winRate: parseFloat(winRate.toFixed(1)),
  };
}

export async function getPlayerStatsWithElo(playerId: number) {
  const user = await getUser(playerId);
  if (!user) {
    throw new Error('User not found');
  }

  const stats = await getPlayerStats(playerId);

  return {
    ...stats,
    elo: user.elo || 1200,
  };
}

// ==================== TOURNAMENT QUERIES ====================

export async function createTournament(
  name: string,
  description?: string,
  startDate?: number,
  endDate?: number
) {
  try {
    const result = await db
      .insert(tournaments)
      .values({
        name,
        description,
        startDate,
        endDate,
        status: 'scheduled',
      })
      .returning();
    return result[0];
  } catch (error) {
    throw new Error(`Failed to create tournament: ${error}`);
  }
}

export async function getTournament(id: number) {
  return db.query.tournaments.findFirst({
    where: eq(tournaments.id, id),
    with: {
      participants: true,
      matches: true,
    },
  });
}

export async function getAllTournaments() {
  return db.query.tournaments.findMany({
    orderBy: desc(tournaments.startDate),
  });
}

export async function updateTournamentStatus(id: number, status: string) {
  return db
    .update(tournaments)
    .set({ status })
    .where(eq(tournaments.id, id))
    .returning();
}

// ==================== TOURNAMENT PARTICIPANT QUERIES ====================

export async function addParticipantToTournament(tournamentId: number, userId: number) {
  try {
    const result = await db
      .insert(tournamentParticipants)
      .values({ tournamentId, userId })
      .returning();
    return result[0];
  } catch (error) {
    throw new Error(`Failed to add participant: ${error}`);
  }
}

export async function getTournamentParticipants(tournamentId: number) {
  return db.query.tournamentParticipants.findMany({
    where: eq(tournamentParticipants.tournamentId, tournamentId),
    with: {
      user: true,
    },
  });
}

export async function removeParticipantFromTournament(tournamentId: number, userId: number) {
  return db
    .delete(tournamentParticipants)
    .where(
      and(
        eq(tournamentParticipants.tournamentId, tournamentId),
        eq(tournamentParticipants.userId, userId)
      )
    )
    .run();
}
