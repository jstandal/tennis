import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">🎾 Tennis Tracker</h1>
          <p className="text-xl text-gray-600">Track matches and rankings</p>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Register Match Card */}
          <Link href="/register">
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition cursor-pointer h-full">
              <div className="text-4xl mb-4">📝</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Register Match</h2>
              <p className="text-gray-600 mb-4">
                Record the results of a tennis match and update player statistics.
              </p>
              <span className="text-green-600 font-bold hover:text-green-700">
                Start Recording →
              </span>
            </div>
          </Link>

          {/* Leaderboard Card */}
          <Link href="/leaderboard">
            <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition cursor-pointer h-full">
              <div className="text-4xl mb-4">🏆</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">View Leaderboard</h2>
              <p className="text-gray-600 mb-4">
                Check player rankings, win rates, and match statistics.
              </p>
              <span className="text-blue-600 font-bold hover:text-blue-700">
                View Rankings →
              </span>
            </div>
          </Link>
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 rounded-lg p-8 border border-blue-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4">How to Use</h3>
          <ul className="space-y-2 text-gray-700">
            <li>✓ Go to "Register Match" to record new match results</li>
            <li>✓ Check the "Leaderboard" to see all player rankings</li>
            <li>✓ Rankings are updated automatically after each match</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
