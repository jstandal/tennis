'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

interface UserSuggestion {
  id: number;
  name: string;
  elo: number;
}

export default function RegisterMatch() {
  const [formData, setFormData] = useState({
    player1: '',
    player2: '',
    player1Score: '',
    player2Score: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [player1Suggestions, setPlayer1Suggestions] = useState<UserSuggestion[]>([]);
  const [player2Suggestions, setPlayer2Suggestions] = useState<UserSuggestion[]>([]);
  const [showPlayer1Suggestions, setShowPlayer1Suggestions] = useState(false);
  const [showPlayer2Suggestions, setShowPlayer2Suggestions] = useState(false);
  const player1InputRef = useRef<HTMLDivElement>(null);
  const player2InputRef = useRef<HTMLDivElement>(null);

  // Search for users
  const searchUsers = async (query: string) => {
    if (query.length < 1) {
      return [];
    }
    try {
      const response = await fetch(`/api/users?q=${encodeURIComponent(query)}`);
      if (!response.ok) return [];
      return await response.json();
    } catch (err) {
      return [];
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);

    // Handle autocomplete
    if (name === 'player1') {
      if (value.length > 0) {
        searchUsers(value).then((results) => {
          setPlayer1Suggestions(results);
          setShowPlayer1Suggestions(true);
        });
      } else {
        setPlayer1Suggestions([]);
        setShowPlayer1Suggestions(false);
      }
    } else if (name === 'player2') {
      if (value.length > 0) {
        searchUsers(value).then((results) => {
          setPlayer2Suggestions(results);
          setShowPlayer2Suggestions(true);
        });
      } else {
        setPlayer2Suggestions([]);
        setShowPlayer2Suggestions(false);
      }
    }
  };

  const selectSuggestion = (playerField: 'player1' | 'player2', name: string) => {
    setFormData((prev) => ({
      ...prev,
      [playerField]: name,
    }));
    if (playerField === 'player1') {
      setShowPlayer1Suggestions(false);
    } else {
      setShowPlayer2Suggestions(false);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (player1InputRef.current && !player1InputRef.current.contains(event.target as Node)) {
        setShowPlayer1Suggestions(false);
      }
      if (player2InputRef.current && !player2InputRef.current.contains(event.target as Node)) {
        setShowPlayer2Suggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validate form data
    if (!formData.player1 || !formData.player2 || formData.player1Score === '' || formData.player2Score === '') {
      setError('Please fill in all fields');
      return;
    }

    if (formData.player1.toLowerCase() === formData.player2.toLowerCase()) {
      setError('Players must be different');
      return;
    }

    const score1 = parseInt(formData.player1Score);
    const score2 = parseInt(formData.player2Score);

    if (score1 < 0 || score1 > 3 || score2 < 0 || score2 > 3) {
      setError('Scores must be between 0 and 3');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          player1: formData.player1.trim(),
          player2: formData.player2.trim(),
          player1Score: score1,
          player2Score: score2,
          matchDate: new Date(formData.date).getTime(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to register match');
      }

      setSuccess(true);
      setFormData({
        player1: '',
        player2: '',
        player1Score: '',
        player2Score: '',
        date: new Date().toISOString().split('T')[0],
      });

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-8">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-green-600 hover:text-green-700 mb-6 inline-block">
          ← Back to Home
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Register Tennis Match</h1>
          <p className="text-gray-600 mb-8">Record the results of a tennis match</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              ✓ Match registered successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                Match Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                disabled={isLoading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
              />
            </div>

            {/* Players Container */}
            <div className="grid grid-cols-2 gap-4">
              {/* Player 1 */}
              <div ref={player1InputRef} className="relative">
                <label htmlFor="player1" className="block text-sm font-medium text-gray-700 mb-2">
                  Player 1 Name
                </label>
                <input
                  type="text"
                  id="player1"
                  name="player1"
                  value={formData.player1}
                  onChange={handleChange}
                  onFocus={() => formData.player1.length > 0 && setShowPlayer1Suggestions(true)}
                  placeholder="Enter player name"
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                  autoComplete="off"
                />
                {showPlayer1Suggestions && player1Suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                    {player1Suggestions.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => selectSuggestion('player1', user.name)}
                        className="w-full text-left px-4 py-2 hover:bg-green-50 border-b border-gray-200 last:border-b-0 transition"
                      >
                        <div className="font-medium text-gray-800">{user.name}</div>
                        <div className="text-sm text-gray-500">ELO: {user.elo}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Player 2 */}
              <div ref={player2InputRef} className="relative">
                <label htmlFor="player2" className="block text-sm font-medium text-gray-700 mb-2">
                  Player 2 Name
                </label>
                <input
                  type="text"
                  id="player2"
                  name="player2"
                  value={formData.player2}
                  onChange={handleChange}
                  onFocus={() => formData.player2.length > 0 && setShowPlayer2Suggestions(true)}
                  placeholder="Enter player name"
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                  autoComplete="off"
                />
                {showPlayer2Suggestions && player2Suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                    {player2Suggestions.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => selectSuggestion('player2', user.name)}
                        className="w-full text-left px-4 py-2 hover:bg-green-50 border-b border-gray-200 last:border-b-0 transition"
                      >
                        <div className="font-medium text-gray-800">{user.name}</div>
                        <div className="text-sm text-gray-500">ELO: {user.elo}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Player 1 Score */}
              <div>
                <label htmlFor="player1Score" className="block text-sm font-medium text-gray-700 mb-2">
                  Player 1 Score
                </label>
                <input
                  type="number"
                  id="player1Score"
                  name="player1Score"
                  min="0"
                  max="3"
                  value={formData.player1Score}
                  onChange={handleChange}
                  placeholder="Sets won (0-3)"
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                />
              </div>

              {/* Player 2 Score */}
              <div>
                <label htmlFor="player2Score" className="block text-sm font-medium text-gray-700 mb-2">
                  Player 2 Score
                </label>
                <input
                  type="number"
                  id="player2Score"
                  name="player2Score"
                  min="0"
                  max="3"
                  value={formData.player2Score}
                  onChange={handleChange}
                  placeholder="Sets won (0-3)"
                  disabled={isLoading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition duration-200"
            >
              {isLoading ? 'Registering...' : 'Register Match'}
            </button>
          </form>

          {/* Navigation Link */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <Link
              href="/leaderboard"
              className="text-green-600 hover:text-green-700 font-medium"
            >
              View Leaderboard →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
