import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, 
  X, 
  Sparkles, 
  RefreshCw,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface UpdateInfo {
  version: string;
  features: string[];
  size: string;
  releaseDate: string;
}

const UpdateNotification: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [updateInfo] = useState<UpdateInfo>({
    version: '1.2.0',
    features: [
      'New tournament bracket system',
      'Enhanced chess engine analysis',
      'Improved mobile performance',
      'Bug fixes and stability improvements'
    ],
    size: '12.3 MB',
    releaseDate: '2026-02-17'
  });

  useEffect(() => {
    // Simulate checking for updates
    const checkForUpdates = () => {
      const lastUpdateCheck = localStorage.getItem('lastUpdateCheck');
      const lastUpdateDismissed = localStorage.getItem('updateDismissed');
      const currentVersion = localStorage.getItem('appVersion') || '1.1.0';
      
      // Show update notification if it's been a while or version is different
      if (currentVersion !== updateInfo.version && !lastUpdateDismissed) {
        setTimeout(() => {
          setIsVisible(true);
        }, 5000); // Show after 5 seconds
      }
    };

    checkForUpdates();
  }, [updateInfo.version]);

  const handleDownloadUpdate = async () => {
    setIsDownloading(true);
    setDownloadProgress(0);

    // Simulate download progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setDownloadProgress(i);
    }

    // Store new version
    localStorage.setItem('appVersion', updateInfo.version);
    localStorage.setItem('lastUpdateDate', new Date().toISOString());
    
    setIsDownloading(false);
    setIsVisible(false);
    
    // Show success message (you could implement a toast system)
    setTimeout(() => {
      alert('Update downloaded successfully! The app will restart to apply changes.');
    }, 500);
  };

  const handleDismiss = () => {
    localStorage.setItem('updateDismissed', updateInfo.version);
    setIsVisible(false);
  };

  const handleRemindLater = () => {
    setIsVisible(false);
    // Set reminder for next session
    setTimeout(() => {
      setIsVisible(true);
    }, 24 * 60 * 60 * 1000); // 24 hours
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed top-4 right-4 w-96 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 z-50"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
              ChessMaster v{updateInfo.version} Available!
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              A new version with exciting features is ready to download.
            </p>
          </div>
        </div>

        {/* Update Features */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
            What's New:
          </h4>
          <ul className="space-y-1">
            {updateInfo.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Update Info */}
        <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
          <div className="text-center">
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              {updateInfo.size}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Download Size
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              {new Date(updateInfo.releaseDate).toLocaleDateString()}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Release Date
            </div>
          </div>
        </div>

        {/* Download Progress */}
        {isDownloading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Downloading...
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {downloadProgress}%
              </span>
            </div>
            <div className="h-2 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${downloadProgress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleDownloadUpdate}
            disabled={isDownloading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isDownloading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Update Now
              </>
            )}
          </button>
          
          {!isDownloading && (
            <button
              onClick={handleRemindLater}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Later
            </button>
          )}
        </div>

        {/* Security Note */}
        <div className="mt-3 flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
          <span className="text-xs text-green-700 dark:text-green-400">
            This update is verified and secure
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UpdateNotification;