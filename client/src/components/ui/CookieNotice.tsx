import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X, Settings, ExternalLink } from 'lucide-react';

const CookieNotice: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Check if user has already accepted cookies
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (!cookieConsent) {
      // Show notice after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    localStorage.setItem('cookieConsentDate', new Date().toISOString());
    setIsVisible(false);
  };

  const acceptEssentialOnly = () => {
    localStorage.setItem('cookieConsent', 'essential');
    localStorage.setItem('cookieConsentDate', new Date().toISOString());
    setIsVisible(false);
  };

  const dismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:max-w-md bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 z-50"
      >
        <button
          onClick={dismiss}
          className="absolute top-3 right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3">
          <Cookie className="h-6 w-6 text-amber-500 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
              We use cookies
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
              We use cookies to enhance your chess experience, analyze gameplay patterns, 
              and remember your preferences. Your privacy is important to us.
            </p>

            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="mb-4 space-y-3"
              >
                <div className="text-sm">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-1">
                    Essential Cookies
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Required for basic functionality like authentication and game state.
                  </p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-1">
                    Analytics Cookies
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Help us understand how you use the platform to improve your experience.
                  </p>
                </div>
                <div className="text-sm">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-1">
                    Preference Cookies
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Remember your settings like theme, board style, and game preferences.
                  </p>
                </div>
                <a
                  href="/privacy"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                >
                  View Privacy Policy
                  <ExternalLink className="h-3 w-3" />
                </a>
              </motion.div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={acceptCookies}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Accept All
              </button>
              <button
                onClick={acceptEssentialOnly}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Essential Only
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-3 py-2 text-slate-600 dark:text-slate-400 text-sm hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1"
              >
                <Settings className="h-3 w-3" />
                {showDetails ? 'Less' : 'Details'}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CookieNotice;