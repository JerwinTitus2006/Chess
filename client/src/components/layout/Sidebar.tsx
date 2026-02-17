import React from 'react';
import { motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Play,
  Trophy,
  BarChart3,
  Crown,
  Users,
  Settings,
  HelpCircle,
  Book
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      description: 'Overview and quick access'
    },
    {
      name: 'Play',
      href: '/play',
      icon: Play,
      description: 'Start a new game'
    },
    {
      name: 'Tournaments',
      href: '/tournaments',
      icon: Trophy,
      description: 'Join competitions'
    },
    {
      name: 'Analysis',
      href: '/analysis',
      icon: BarChart3,
      description: 'Analyze your games'
    },
    {
      name: 'Legends',
      href: '/legends',
      icon: Crown,
      description: 'Chess hall of fame'
    },
  ];

  const accountItems = [
    {
      name: 'Profile',
      href: '/profile',
      icon: Users,
      description: 'Your chess profile'
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      description: 'Preferences and config'
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-full bg-white dark:bg-slate-800 overflow-y-auto"
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Crown className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">ChessMaster</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Pro Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 space-y-8">
        {/* Main Navigation */}
        <div>
          <h3 className="px-2 mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Main
          </h3>
          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive: navIsActive }) =>
                    `group flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      navIsActive || isActive(item.href)
                        ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className={`mr-3 h-5 w-5 flex-shrink-0 ${
                    isActive(item.href)
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{item.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.description}
                    </div>
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Account */}
        <div>
          <h3 className="px-2 mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Account
          </h3>
          <nav className="space-y-1">
            {accountItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive: navIsActive }) =>
                    `group flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      navIsActive || isActive(item.href)
                        ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className={`mr-3 h-5 w-5 flex-shrink-0 ${
                    isActive(item.href)
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{item.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.description}
                    </div>
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Quick Stats */}
        <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
          <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-3">
            Quick Stats
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Rating</span>
              <span className="font-medium text-slate-900 dark:text-white">1247</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Games</span>
              <span className="font-medium text-slate-900 dark:text-white">156</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Win Rate</span>
              <span className="font-medium text-green-600 dark:text-green-400">67%</span>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
          <button className="group flex items-center w-full px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors">
            <HelpCircle className="mr-3 h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">Help & Support</span>
          </button>
          <button className="group flex items-center w-full px-3 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors">
            <Book className="mr-3 h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">Chess Rules</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;