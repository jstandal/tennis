'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface PlayerStats {
  name: string;
  wins: number;
  losses: number;
  totalMatches: number;
  winRate: number;
  elo: number;
}

export default function Leaderboard() {
  const [players, setPlayers] = useState<PlayerStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/leaderboard');
      
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }

      const data = await response.json();
      
      // Sort by ELO (already sorted by API)
      setPlayers(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setPlayers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getEloCategory = (elo: number): string => {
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
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-blue-600 hover:text-blue-700 mb-6 inline-block">
          ← Back to Home
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">Tennis Leaderboard</h1>
              <p className="text-gray-600">Player rankings based on match results</p>
            </div>
            <button
              onClick={fetchLeaderboard}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition"
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {isLoading && players.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading leaderboard...</p>
            </div>
          ) : players.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-500 mb-4">No matches recorded yet</p>
              <Link
                href="/register"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Register the first match →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700 bg-gray-50">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700 bg-gray-50">
                      Player Name
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-bold text-gray-700 bg-gray-50">
                      Wins
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-bold text-gray-700 bg-gray-50">
                      Losses
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-bold text-gray-700 bg-gray-50">
                      Total Matches
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-bold text-gray-700 bg-gray-50">
                      Win Rate
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-bold text-gray-700 bg-gray-50">
                      ELO Rating
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((player, index) => {
                    const isTopThree = index < 3;

                    return (
                      <tr
                        key={player.name}
                        className={`border-b border-gray-200 hover:bg-gray-50 transition ${
                          isTopThree ? 'bg-yellow-50' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-white ${
                              index === 0
                                ? 'bg-yellow-500'
                                : index === 1
                                  ? 'bg-gray-400'
                                  : index === 2
                                    ? 'bg-orange-600'
                                    : 'bg-gray-300'
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-800">
                          {player.name}
                        </td>
                        <td className="px-6 py-4 text-center text-green-600 font-bold">
                          {player.wins}
                        </td>
                        <td className="px-6 py-4 text-center text-red-600 font-bold">
                          {player.losses}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700">
                          {player.totalMatches}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700">
                          {player.winRate}%
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="font-bold text-lg text-purple-600">
                            {player.elo}
                          </div>
                          <div className="text-xs text-gray-500">
                            {getEloCategory(player.elo)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Navigation Link */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <Link
              href="/register"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Register New Match →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
