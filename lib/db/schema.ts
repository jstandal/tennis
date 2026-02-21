import { sqliteTable, text, integer, real, primaryKey } from 'drizzle-orm/sqlite-core';
import { sql, relations } from 'drizzle-orm';

// Users table
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  email: text('email').unique(),
  elo: real('elo').default(1200), // Starting ELO rating
  createdAt: integer('created_at').default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
});

// Matches/Games table
export const matches = sqliteTable('matches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  player1Id: integer('player1_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  player2Id: integer('player2_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  player1Score: integer('player1_score').notNull(), // Sets won
  player2Score: integer('player2_score').notNull(), // Sets won
  tournamentId: integer('tournament_id').references(() => tournaments.id, { onDelete: 'set null' }),
  matchDate: integer('match_date').notNull(), // Unix timestamp
  notes: text('notes'),
  createdAt: integer('created_at').default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
});

// Tournaments table
export const tournaments = sqliteTable('tournaments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  startDate: integer('start_date'),
  endDate: integer('end_date'),
  status: text('status').default('active'), // active, completed, scheduled
  createdAt: integer('created_at').default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
});

// Tournament Participants table
export const tournamentParticipants = sqliteTable(
  'tournament_participants',
  {
    tournamentId: integer('tournament_id')
      .notNull()
      .references(() => tournaments.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    joinedAt: integer('joined_at').default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.tournamentId, table.userId] }),
  })
);

// ELO History table
export const eloHistory = sqliteTable('elo_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  matchId: integer('match_id')
    .notNull()
    .references(() => matches.id, { onDelete: 'cascade' }),
  eloChange: real('elo_change').notNull(), // Positive or negative ELO change
  previousElo: real('previous_elo').notNull(),
  newElo: real('new_elo').notNull(),
  createdAt: integer('created_at').default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  matchesAsPlayer1: many(matches, { relationName: 'player1' }),
  matchesAsPlayer2: many(matches, { relationName: 'player2' }),
  tournaments: many(tournamentParticipants),
  eloHistory: many(eloHistory),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  player1: one(users, {
    fields: [matches.player1Id],
    references: [users.id],
    relationName: 'player1',
  }),
  player2: one(users, {
    fields: [matches.player2Id],
    references: [users.id],
    relationName: 'player2',
  }),
  tournament: one(tournaments, {
    fields: [matches.tournamentId],
    references: [tournaments.id],
  }),
  eloHistory: many(eloHistory),
}));

export const tournamentsRelations = relations(tournaments, ({ many }) => ({
  participants: many(tournamentParticipants),
  matches: many(matches),
}));

export const tournamentParticipantsRelations = relations(tournamentParticipants, ({ one }) => ({
  user: one(users, {
    fields: [tournamentParticipants.userId],
    references: [users.id],
  }),
  tournament: one(tournaments, {
    fields: [tournamentParticipants.tournamentId],
    references: [tournaments.id],
  }),
}));
// Export types
export type User = typeof users.$inferSelect;
export type Match = typeof matches.$inferSelect;
export type Tournament = typeof tournaments.$inferSelect;
export type TournamentParticipant = typeof tournamentParticipants.$inferSelect;
export type EloHistory = typeof eloHistory.$inferSelect;
