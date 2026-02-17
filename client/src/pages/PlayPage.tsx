import React from 'react';
import { motion } from 'framer-motion';
import { Play, Users, Bot, Settings, Clock } from 'lucide-react';

const PlayPage: React.FC = () => {
  const gameTypes = [
    {
      title: 'Quick Play',
      description: 'Get matched with a player of similar skill',
      icon: <Play className="h-8 w-8" />,
      color: 'bg-blue-500',
      action: 'Find Game'
    },
    {
      title: 'Play with Friends',
      description: 'Create a custom game and invite friends',
      icon: <Users className="h-8 w-8" />,
      color: 'bg-green-500',
      action: 'Create Game'
    },
    {
      title: 'vs Computer',
      description: 'Practice against AI opponents',
      icon: <Bot className="h-8 w-8" />,
      color: 'bg-purple-500',
      action: 'Start Game'
    },
  ];

  const timeControls = [
    { name: 'Bullet', time: '1+0', duration: '1 min' },
    { name: 'Blitz', time: '3+0', duration: '3 min' },
    { name: 'Blitz', time: '5+0', duration: '5 min' },
    { name: 'Rapid', time: '10+0', duration: '10 min' },
    { name: 'Rapid', time: '15+10', duration: '15+10' },
    { name: 'Classical', time: '30+0', duration: '30 min' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Choose Your Game
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Select a game type and time control to start playing
          </p>
        </motion.div>

        {/* Game Types */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-3 gap-6 mb-8"
        >
          {gameTypes.map((gameType, index) => (
            <div
              key={gameType.title}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className={`w-16 h-16 ${gameType.color} rounded-lg flex items-center justify-center text-white mb-4 mx-auto`}>
                {gameType.icon}
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2 text-center">
                {gameType.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-center mb-4">
                {gameType.description}
              </p>
              <button className={`w-full ${gameType.color} text-white py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity`}>
                {gameType.action}
              </button>
            </div>
          ))}
        </motion.div>

        {/* Time Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Time Controls
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {timeControls.map((control, index) => (
              <button
                key={index}
                className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-center"
              >
                <div className="font-semibold text-slate-900 dark:text-white">
                  {control.name}
                </div>
                <div className="text-2xl font-bold text-blue-600 my-1">
                  {control.time}
                </div>
                <div className="text-sm text-slate-500">
                  {control.duration}
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center"
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
              Find Quick Game (5+0)
            </button>
            <button className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-semibold">
              Create Custom Game
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PlayPage;