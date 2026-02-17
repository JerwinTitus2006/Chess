import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Brain, Target } from 'lucide-react';

const AnalysisPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Chess Analysis
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Analyze your games with powerful chess engines
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <div className="aspect-square bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                <p className="text-slate-600 dark:text-slate-400">
                  Analysis board will be rendered here
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Engine Analysis
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Upload a game or set up a position to start analysis
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Statistics
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                View detailed statistics and insights
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Target className="h-5 w-5" />
                Best Moves
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Get suggestions for the best moves
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPage;