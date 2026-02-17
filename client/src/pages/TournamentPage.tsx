import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Calendar, Users, Clock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TournamentPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            to="/tournaments"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tournaments
          </Link>
          
          <div className="flex items-center gap-4 mb-4">
            <Trophy className="h-8 w-8 text-yellow-500" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Weekly Blitz Championship
            </h1>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-400">Swiss System</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-400">3+0 Blitz</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-400">64/128 players</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-400">$500 Prize Pool</span>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Current Standings
              </h2>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((rank) => (
                  <div key={rank} className="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-700 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center font-semibold text-sm">
                        {rank}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        Player {rank}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {6 - rank}.5
                      </div>
                      <div className="text-xs text-slate-500">
                        {5 - rank}W {rank - 1}L
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Round Schedule
              </h2>
              <div className="space-y-2">
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  Tournament rounds will be displayed here
                </p>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Tournament Info
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Status:</span>
                  <span className="text-green-600 font-medium">Registration Open</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Starts:</span>
                  <span className="text-slate-900 dark:text-white">In 2 hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Duration:</span>
                  <span className="text-slate-900 dark:text-white">~3 hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Entry Fee:</span>
                  <span className="text-slate-900 dark:text-white">Free</span>
                </div>
              </div>
              
              <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold mt-6">
                Register Now
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Prize Distribution
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">1st Place:</span>
                  <span className="text-slate-900 dark:text-white font-medium">$200</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">2nd Place:</span>
                  <span className="text-slate-900 dark:text-white font-medium">$150</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">3rd Place:</span>
                  <span className="text-slate-900 dark:text-white font-medium">$100</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">4th-10th:</span>
                  <span className="text-slate-900 dark:text-white font-medium">$50</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentPage;