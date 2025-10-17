import React, { useState } from 'react';
import ErrorMessage from './ErrorMessage';

interface ModelDownloaderProps {
  onDownload: (modelName: string) => void;
  isDownloading: boolean;
  progress: string;
  error: string | null;
}

const ModelDownloader: React.FC<ModelDownloaderProps> = ({ onDownload, isDownloading, progress, error }) => {
  const [modelName, setModelName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim() || isDownloading) return;
    onDownload(modelName);
  };

  return (
    <div>
      <label htmlFor="model-download" className="block text-sm font-medium text-apple-gray dark:text-gray-400 mb-3">
        DOWNLOAD NEW MODEL
      </label>
      <form onSubmit={handleSubmit} className="flex items-start space-x-2">
        <input
          id="model-download"
          type="text"
          value={modelName}
          onChange={(e) => setModelName(e.target.value)}
          placeholder="e.g., llama3:8b"
          className="flex-grow p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-apple-blue focus:border-transparent transition duration-200 text-base dark:text-gray-200 dark:placeholder-gray-500"
          disabled={isDownloading}
        />
        <button
          type="submit"
          disabled={isDownloading || !modelName.trim()}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-semibold rounded-xl shadow-sm text-white bg-apple-blue hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-apple-blue disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {isDownloading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Downloading
            </>
          ) : (
            'Download'
          )}
        </button>
      </form>
      {error && <ErrorMessage message={error} />}
      {isDownloading && progress && (
        <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-xl max-h-48 overflow-y-auto">
          <pre className="text-xs text-apple-gray dark:text-gray-400 whitespace-pre-wrap font-mono">{progress}</pre>
        </div>
      )}
    </div>
  );
};

export default ModelDownloader;
