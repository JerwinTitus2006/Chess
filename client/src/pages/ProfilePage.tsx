import React from 'react';
import { motion } from 'framer-motion';
import { User, Settings, Mail, Calendar, Trophy, BarChart3 } from 'lucide-react';
import { useAuthStore } from '@store/authStore';

const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();

  const stats = [
    { label: 'Rating', value: user?.rating || 1200, change: '+25' },
    { label: 'Games Played', value: '127', change: '+5' },
    { label: 'Win Rate', value: '67%', change: '+2%' },
    { label: 'Best Win Streak', value: '8', change: 'New!' },
  ];

  const recentGames = [
    { opponent: 'ChessMaster92', result: 'win', rating: '1245', timeControl: '10+0' },
    { opponent: 'KnightRider', result: 'loss', rating: '1220', timeControl: '5+3' },
    { opponent: 'PawnStorm', result: 'draw', rating: '1200', timeControl: '15+10' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.username?.charAt(0)?.toUpperCase() || 'P'}
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                {user?.username || 'Player'}
              </h1>
              <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {user?.email || 'player@example.com'}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Joined February 2026
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  Rating: {user?.rating || 1200}
                </div>
              </div>
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
              <Settings className="h-4 w-4" />
              Edit Profile
            </button>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
              Statistics
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    {stat.label}
                  </div>
                  <div className="text-xs text-green-600 font-medium">
                    {stat.change}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
              Recent Games
            </h2>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-6">
              <div className="space-y-4">
                {recentGames.map((game, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-700 last:border-0">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">
                        vs {game.opponent}
                      </div>
                      <div className="text-sm text-slate-500">
                        {game.timeControl} • Rating: {game.rating}
                      </div>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        game.result === 'win'
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                          : game.result === 'loss'
                          ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                          : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}
                    >
                      {game.result.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
            Rating Progress
          </h2>
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-center h-64 text-slate-500">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-slate-400" />
                <p>Rating chart will be displayed here</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;