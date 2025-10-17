import React, { useState } from 'react';

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
  isModelReady: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({ onSubmit, isLoading, isModelReady }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading || !isModelReady) return;
    onSubmit(prompt);
    setPrompt('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="workflow-prompt" className="block text-xl font-semibold text-apple-black dark:text-white mb-2">
        Describe Your Current Workflow
      </label>
      <p className="text-base text-apple-gray dark:text-gray-400 mb-4">
        The more detail you provide, the better the AI's suggestions will be.
      </p>
      <textarea
        id="workflow-prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g., 'When a customer calls, I write down their order on a notepad, then manually enter it into our spreadsheet...'"
        className="w-full h-48 p-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-apple-blue focus:border-transparent transition duration-200 resize-y text-base dark:text-gray-200 dark:placeholder-gray-500"
        disabled={isLoading || !isModelReady}
      />
      <div className="flex justify-end mt-4">
        <button
          type="submit"
          disabled={isLoading || !prompt.trim() || !isModelReady}
          className="inline-flex items-center px-8 py-3 border border-transparent text-base font-semibold rounded-full shadow-sm text-white bg-apple-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-apple-blue disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors dark:bg-apple-light-gray dark:text-apple-black dark:hover:bg-white"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Optimizing...
            </>
          ) : (
            'Optimize Workflow'
          )}
        </button>
      </div>
    </form>
  );
};

export default PromptInput;