/**
 * ELO Rating System for Tennis
 * Standard ELO rating system with K-factor adjustments
 */

interface EloResult {
  player1NewElo: number;
  player2NewElo: number;
  player1Change: number;
  player2Change: number;
}

/**
 * Calculate expected score for a player based on current ratings
 * Formula: 1 / (1 + 10^((opponentRating - playerRating) / 400))
 */
function getExpectedScore(playerRating: number, opponentRating: number): number {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

/**
 * Get K-factor based on player rating and game importance
 * Higher K-factor = bigger rating swings
 */
function getKFactor(playerRating: number): number {
  // For professional players
  if (playerRating >= 2400) {
    return 8; // Very small changes
  }
  // For advanced players
  if (playerRating >= 2000) {
    return 16;
  }
  // For intermediate players
  if (playerRating >= 1600) {
    return 24;
  }
  // For beginners
  return 32;
}

/**
 * Calculate new ELO ratings after a match
 * @param player1Rating - Current rating of player 1
 * @param player2Rating - Current rating of player 2
 * @param player1Score - Sets won by player 1
 * @param player2Score - Sets won by player 2
 * @returns New ELO ratings and changes for both players
 */
export function calculateEloChange(
  player1Rating: number,
  player2Rating: number,
  player1Score: number,
  player2Score: number
): EloResult {
  // Determine match result (1 = win for player1, 0 = win for player2)
  const player1Won = player1Score > player2Score ? 1 : 0;
  const player2Won = player1Won ? 0 : 1;

  // Get expected scores
  const player1Expected = getExpectedScore(player1Rating, player2Rating);
  const player2Expected = getExpectedScore(player2Rating, player1Rating);

  // Get K-factors
  const player1K = getKFactor(player1Rating);
  const player2K = getKFactor(player2Rating);

  // Calculate rating changes
  const player1Change = player1K * (player1Won - player1Expected);
  const player2Change = player2K * (player2Won - player2Expected);

  // Calculate new ratings
  const player1NewElo = Math.round(player1Rating + player1Change);
  const player2NewElo = Math.round(player2Rating + player2Change);

  return {
    player1NewElo,
    player2NewElo,
    player1Change: Math.round(player1Change * 100) / 100, // Round to 2 decimals
    player2Change: Math.round(player2Change * 100) / 100,
  };
}

/**
 * Get ELO rating description
 */
export function getEloRating(elo: number): string {
  if (elo >= 2400) return 'Super Grandmaster';
  if (elo >= 2300) return 'Grandmaster';
  if (elo >= 2200) return 'International Master';
  if (elo >= 2100) return 'Master';
  if (elo >= 2000) return 'Expert';
  if (elo >= 1900) return 'Advanced';
  if (elo >= 1800) return 'Strong Amateur';
  if (elo >= 1700) return 'Intermediate';
  if (elo >= 1600) return 'Intermediate Amateur';
  if (elo >= 1400) return 'Novice';
  if (elo >= 1200) return 'Beginner';
  return 'Unrated';
}
