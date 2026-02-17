import React from 'react';
import { motion } from 'framer-motion';

const GamePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">
          Chess Game
        </h1>
        
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Chess Board Area */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <div className="aspect-square bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                <p className="text-slate-600 dark:text-slate-400">
                  Chess board will be rendered here
                </p>
              </div>
            </div>
          </div>
          
          {/* Game Info */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Players
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900 dark:text-white">White</span>
                  <span className="text-slate-600 dark:text-slate-400">Player 1</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900 dark:text-white">Black</span>
                  <span className="text-slate-600 dark:text-slate-400">Player 2</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Game Info
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Time Control:</span>
                  <span className="text-slate-900 dark:text-white">5+3</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Move:</span>
                  <span className="text-slate-900 dark:text-white">1</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default GamePage;