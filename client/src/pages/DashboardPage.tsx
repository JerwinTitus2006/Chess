import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '@store/authStore';
import { 
  Play, 
  Trophy, 
  BarChart3, 
  Users, 
  Clock, 
  Target,
  TrendingUp,
  Calendar,
  Star
} from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const quickActions = [
    {
      title: 'Quick Play',
      description: 'Find a game instantly',
      icon: <Play className="h-6 w-6" />,
      link: '/play',
      color: 'bg-blue-500',
    },
    {
      title: 'Tournaments',
      description: 'Join competitions',
      icon: <Trophy className="h-6 w-6" />,
      link: '/tournaments',
      color: 'bg-purple-500',
    },
    {
      title: 'Analysis',
      description: 'Analyze your games',
      icon: <BarChart3 className="h-6 w-6" />,
      link: '/analysis',
      color: 'bg-green-500',
    },
    {
      title: 'Legends',
      description: 'Play against AI masters',
      icon: <Star className="h-6 w-6" />,
      link: '/legends',
      color: 'bg-orange-500',
    },
  ];

  const stats = [
    { label: 'Rating', value: user?.rating || 1200, icon: <TrendingUp className="h-5 w-5" /> },
    { label: 'Games Played', value: '127', icon: <Target className="h-5 w-5" /> },
    { label: 'Hours Played', value: '42h', icon: <Clock className="h-5 w-5" /> },
    { label: 'Win Rate', value: '67%', icon: <BarChart3 className="h-5 w-5" /> },
  ];

  const recentGames = [
    {
      id: 1,
      opponent: 'ChessMaster92',
      result: 'win',
      timeControl: '10+0',
      date: '2 hours ago'
    },
    {
      id: 2,
      opponent: 'KnightRider',
      result: 'loss',
      timeControl: '5+3',
      date: '1 day ago'
    },
    {
      id: 3,
      opponent: 'PawnStorm',
      result: 'draw',
      timeControl: '15+10',
      date: '2 days ago'
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Welcome back, {user?.username || 'Player'}!
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Ready to play some chess?
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="text-blue-500">{stat.icon}</div>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {stat.label}
                </span>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </div>
            </div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.link}
                  className="group bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1"
                >
                  <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                    {action.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {action.description}
                  </p>
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Games */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
              Recent Games
            </h2>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
              <div className="space-y-4">
                {recentGames.map((game) => (
                  <div key={game.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-slate-900 dark:text-white">
                        vs {game.opponent}
                      </div>
                      <div className="text-sm text-slate-500">
                        {game.timeControl} • {game.date}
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
              <Link
                to="/profile"
                className="block text-center text-blue-600 hover:text-blue-700 text-sm font-medium mt-4 pt-4 border-t border-slate-200 dark:border-slate-700"
              >
                View All Games
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Upcoming Tournaments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Upcoming Tournaments
            </h2>
            <Link
              to="/tournaments"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <span className="font-medium text-slate-900 dark:text-white">
                    Weekly Blitz
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                  Starts in 2 hours
                </p>
                <p className="text-xs text-slate-500">
                  5+0 • 64 players
                </p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Trophy className="h-5 w-5 text-purple-500" />
                  <span className="font-medium text-slate-900 dark:text-white">
                    Monthly Rapid
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                  Starts tomorrow
                </p>
                <p className="text-xs text-slate-500">
                  15+10 • 128 players
                </p>
              </div>
              
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Users className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-slate-900 dark:text-white">
                    Team Arena
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                  Next week
                </p>
                <p className="text-xs text-slate-500">
                  10+0 • Teams of 4
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;