import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Calendar, Users, Clock } from 'lucide-react';

const TournamentsPage: React.FC = () => {
  const tournaments = [
    {
      id: 1,
      name: 'Weekly Blitz Championship',
      type: 'Swiss',
      timeControl: '3+0',
      players: '64/128',
      prize: '$500',
      starts: 'In 2 hours',
      status: 'upcoming'
    },
    {
      id: 2,
      name: 'Monthly Rapid Tournament',
      type: 'Round Robin',
      timeControl: '15+10',
      players: '32/32',
      prize: '$1000',
      starts: 'Tomorrow',
      status: 'upcoming'
    },
    {
      id: 3,
      name: 'Sunday Arena',
      type: 'Arena',
      timeControl: '5+3',
      players: '156',
      prize: 'Rating points',
      starts: 'Live',
      status: 'active'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Tournaments
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Join competitive tournaments and climb the rankings
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {tournaments.map((tournament) => (
            <div
              key={tournament.id}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Trophy className="h-5 w-5 text-yellow-500" />
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                      {tournament.name}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        tournament.status === 'active'
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                      }`}
                    >
                      {tournament.status === 'active' ? 'LIVE' : 'UPCOMING'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600 dark:text-slate-400">
                        {tournament.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600 dark:text-slate-400">
                        {tournament.timeControl}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600 dark:text-slate-400">
                        {tournament.players}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600 dark:text-slate-400">
                        {tournament.prize}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 md:ml-6">
                  <div className="text-right mb-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {tournament.starts}
                    </p>
                  </div>
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                    {tournament.status === 'active' ? 'Join Now' : 'Register'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default TournamentsPage;