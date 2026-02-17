import React from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Volume2, 
  Monitor,
  Moon,
  Sun
} from 'lucide-react';

const SettingsPage: React.FC = () => {
  const settingsSections = [
    {
      title: 'Account',
      icon: <User className="h-5 w-5" />,
      settings: [
        { name: 'Username', value: 'ChessPlayer123', type: 'input' },
        { name: 'Email', value: 'player@example.com', type: 'input' },
        { name: 'Password', value: '••••••••', type: 'button', action: 'Change Password' },
      ]
    },
    {
      title: 'Appearance',
      icon: <Palette className="h-5 w-5" />,
      settings: [
        { name: 'Theme', value: 'system', type: 'select', options: ['Light', 'Dark', 'System'] },
        { name: 'Board Theme', value: 'classic', type: 'select', options: ['Classic', 'Wood', 'Modern'] },
        { name: 'Piece Set', value: 'standard', type: 'select', options: ['Standard', 'Alpha', 'Beta'] },
      ]
    },
    {
      title: 'Notifications',
      icon: <Bell className="h-5 w-5" />,
      settings: [
        { name: 'Game Invitations', value: true, type: 'toggle' },
        { name: 'Tournament Reminders', value: true, type: 'toggle' },
        { name: 'Friend Requests', value: false, type: 'toggle' },
        { name: 'Email Notifications', value: true, type: 'toggle' },
      ]
    },
    {
      title: 'Game Settings',
      icon: <Monitor className="h-5 w-5" />,
      settings: [
        { name: 'Auto-Queen Promotion', value: false, type: 'toggle' },
        { name: 'Show Coordinates', value: true, type: 'toggle' },
        { name: 'Highlight Last Move', value: true, type: 'toggle' },
        { name: 'Show Legal Moves', value: false, type: 'toggle' },
      ]
    },
    {
      title: 'Sound',
      icon: <Volume2 className="h-5 w-5" />,
      settings: [
        { name: 'Move Sounds', value: true, type: 'toggle' },
        { name: 'Game Start Sound', value: true, type: 'toggle' },
        { name: 'Check Sound', value: true, type: 'toggle' },
        { name: 'Volume', value: 75, type: 'slider' },
      ]
    },
    {
      title: 'Privacy & Security',
      icon: <Shield className="h-5 w-5" />,
      settings: [
        { name: 'Profile Visibility', value: 'public', type: 'select', options: ['Public', 'Friends Only', 'Private'] },
        { name: 'Game History', value: 'public', type: 'select', options: ['Public', 'Private'] },
        { name: 'Two-Factor Auth', value: false, type: 'button', action: 'Enable 2FA' },
      ]
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Customize your chess experience
          </p>
        </motion.div>

        <div className="space-y-6">
          {settingsSections.map((section, sectionIndex) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIndex * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="text-blue-500">{section.icon}</div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-4">
                {section.settings.map((setting) => (
                  <div key={setting.name} className="flex items-center justify-between py-2">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">
                        {setting.name}
                      </div>
                    </div>
                    
                    <div>
                      {setting.type === 'toggle' && (
                        <button
                          className={`w-12 h-6 rounded-full p-1 transition-colors ${
                            setting.value
                              ? 'bg-blue-500'
                              : 'bg-slate-300 dark:bg-slate-600'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-white transition-transform ${
                              setting.value ? 'translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      )}
                      
                      {setting.type === 'select' && (
                        <select className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                          {setting.options?.map((option) => (
                            <option key={option} value={option.toLowerCase()}>
                              {option}
                            </option>
                          ))}
                        </select>
                      )}
                      
                      {setting.type === 'input' && (
                        <input
                          type="text"
                          value={setting.value}
                          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                        />
                      )}
                      
                      {setting.type === 'button' && (
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          {setting.action}
                        </button>
                      )}
                      
                      {setting.type === 'slider' && (
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-slate-600 dark:text-slate-400 w-8">
                            {setting.value}%
                          </span>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={setting.value}
                            className="w-24"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 flex justify-end gap-4"
        >
          <button className="px-6 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            Reset to Defaults
          </button>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Save Changes
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;