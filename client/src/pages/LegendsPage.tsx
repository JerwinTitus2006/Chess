import React from 'react';
import { motion } from 'framer-motion';
import { 
  Crown, 
  Trophy, 
  Star, 
  Calendar,
  TrendingUp,
  Award,
  Target,
  Clock
} from 'lucide-react';

const LegendsPage: React.FC = () => {
  const legends = [
    {
      id: 1,
      name: "Magnus Carlsen",
      title: "Grandmaster",
      country: "Norway",
      rating: 2831,
      peakRating: 2882,
      worldChampion: "2013-2023",
      specialties: ["Endgames", "Positional Play"],
      achievements: [
        "World Champion (2013-2023)",
        "Highest rating in history",
        "5-time World Champion"
      ],
      gamesPlayed: 1247,
      winRate: 89.2,
      avatar: "/api/avatars/carlsen.jpg"
    },
    {
      id: 2,
      name: "Garry Kasparov",
      title: "Grandmaster",
      country: "Russia",
      rating: 2812,
      peakRating: 2851,
      worldChampion: "1985-2000",
      specialties: ["Tactical Brilliance", "Opening Preparation"],
      achievements: [
        "World Champion (1985-2000)",
        "Defeated Deep Blue",
        "Youngest World Champion"
      ],
      gamesPlayed: 2156,
      winRate: 87.4,
      avatar: "/api/avatars/kasparov.jpg"
    },
    {
      id: 3,
      name: "Mikhail Tal",
      title: "Grandmaster",
      country: "Latvia",
      rating: 2705,
      peakRating: 2705,
      worldChampion: "1960-1961",
      specialties: ["Tactical Sacrifices", "Intuitive Play"],
      achievements: [
        "Magician from Riga",
        "Most brilliant tactician",
        "8-time Soviet Champion"
      ],
      gamesPlayed: 1879,
      winRate: 85.1,
      avatar: "/api/avatars/tal.jpg"
    },
    {
      id: 4,
      name: "Anatoly Karpov",
      title: "Grandmaster",
      country: "Russia",
      rating: 2780,
      peakRating: 2780,
      worldChampion: "1975-1985",
      specialties: ["Positional Understanding", "Endgame Mastery"],
      achievements: [
        "World Champion (1975-1985)",
        "Over 160 tournament wins",
        "Exceptional endgame player"
      ],
      gamesPlayed: 2234,
      winRate: 86.8,
      avatar: "/api/avatars/karpov.jpg"
    },
    {
      id: 5,
      name: "Bobby Fischer",
      title: "Grandmaster",
      country: "USA",
      rating: 2785,
      peakRating: 2785,
      worldChampion: "1972-1975",
      specialties: ["Opening Innovation", "Calculated Precision"],
      achievements: [
        "Broke Soviet dominance",
        "Perfect 11-0 Candidates score",
        "Chess prodigy phenomenon"
      ],
      gamesPlayed: 1456,
      winRate: 88.7,
      avatar: "/api/avatars/fischer.jpg"
    },
    {
      id: 6,
      name: "José Capablanca",
      title: "Grandmaster",
      country: "Cuba",
      rating: 2725,
      peakRating: 2725,
      worldChampion: "1921-1927",
      specialties: ["Natural Talent", "Endgame Genius"],
      achievements: [
        "Chess machine",
        "Lost only 34 games in career",
        "Endgame virtuoso"
      ],
      gamesPlayed: 1678,
      winRate: 90.3,
      avatar: "/api/avatars/capablanca.jpg"
    },
  ];

  const topPlayers = legends.slice(0, 3);
  const allTimePairs = [
    { label: "Highest Peak Rating", value: "2882", player: "Magnus Carlsen" },
    { label: "Most World Championships", value: "5", player: "Magnus Carlsen" },
    { label: "Longest Championship Reign", value: "15 years", player: "Kasparov" },
    { label: "Highest Win Rate", value: "90.3%", player: "Capablanca" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-center gap-3">
            <Crown className="h-10 w-10 text-yellow-500" />
            Chess Legends
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            Celebrating the greatest minds to ever play the royal game
          </p>
        </motion.div>

        {/* Hall of Fame - Top 3 */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Hall of Fame
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {topPlayers.map((legend, index) => (
              <motion.div
                key={legend.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`relative bg-gradient-to-br ${
                  index === 0 
                    ? 'from-yellow-400 to-yellow-600' 
                    : index === 1 
                    ? 'from-gray-300 to-gray-500' 
                    : 'from-orange-400 to-orange-600'
                } p-6 rounded-xl text-white shadow-lg transform hover:scale-105 transition-transform`}
              >
                <div className="absolute top-4 right-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'
                  }`}>
                    {index + 1}
                  </div>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-2xl font-bold mb-1">{legend.name}</h3>
                  <p className="opacity-90">{legend.country}</p>
                </div>
                
                <div className="space-y-2 text-sm opacity-90">
                  <div className="flex justify-between">
                    <span>Peak Rating:</span>
                    <span className="font-semibold">{legend.peakRating}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>World Champion:</span>
                    <span className="font-semibold">{legend.worldChampion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Win Rate:</span>
                    <span className="font-semibold">{legend.winRate}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* All-Time Records */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-blue-500" />
            All-Time Records
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {allTimePairs.map((record, index) => (
              <motion.div
                key={record.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm text-center"
              >
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {record.value}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                  {record.label}
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  {record.player}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Complete Legends List */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Star className="h-6 w-6 text-purple-500" />
            All Legends
          </h2>
          <div className="grid lg:grid-cols-2 gap-6">
            {legends.map((legend, index) => (
              <motion.div
                key={legend.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {legend.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>
                  
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {legend.name}
                      </h3>
                      <Crown className="h-5 w-5 text-yellow-500" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <div className="text-slate-600 dark:text-slate-400">Country</div>
                        <div className="font-medium text-slate-900 dark:text-white">{legend.country}</div>
                      </div>
                      <div>
                        <div className="text-slate-600 dark:text-slate-400">Peak Rating</div>
                        <div className="font-medium text-slate-900 dark:text-white">{legend.peakRating}</div>
                      </div>
                      <div>
                        <div className="text-slate-600 dark:text-slate-400">World Champion</div>
                        <div className="font-medium text-slate-900 dark:text-white">{legend.worldChampion}</div>
                      </div>
                      <div>
                        <div className="text-slate-600 dark:text-slate-400">Win Rate</div>
                        <div className="font-medium text-slate-900 dark:text-white">{legend.winRate}%</div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Specialties</div>
                      <div className="flex flex-wrap gap-1">
                        {legend.specialties.map((specialty) => (
                          <span
                            key={specialty}
                            className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">Key Achievements</div>
                      <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
                        {legend.achievements.slice(0, 2).map((achievement, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <Award className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                            {achievement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default LegendsPage;