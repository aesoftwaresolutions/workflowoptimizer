import React, { useState, useEffect } from 'react';
import { getOllamaModels, generateResponse, downloadOllamaModel } from './services/geminiService';
import { type Conversation } from './types';
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import ConversationHistory from './components/ConversationHistory';
import Loader from './components/Loader';
import ErrorMessage from './components/ErrorMessage';
import Welcome from './components/Welcome';
import ModelDownloader from './components/ModelDownloader';

interface ModelSelectorProps {
  models: string[];
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({ models, selectedModel, onModelChange }) => {
  return (
    <div className="mb-8">
      <label className="block text-sm font-medium text-apple-gray dark:text-gray-400 mb-3" id="model-selector-label">
        AVAILABLE MODELS
      </label>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="model-selector-label">
        {models.map(model => (
          <div key={model}>
            <input
              type="radio"
              id={model}
              name="model-selector"
              value={model}
              checked={selectedModel === model}
              onChange={(e) => onModelChange(e.target.value)}
              className="sr-only"
            />
            <label
              htmlFor={model}
              className={`cursor-pointer px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 ${
                selectedModel === model
                  ? 'bg-apple-black text-white dark:bg-apple-light-gray dark:text-apple-black'
                  : 'bg-gray-200/80 text-apple-black hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {model.replace(/:\w+$/, '')}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as 'light' | 'dark') || 'light');
  
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [modelError, setModelError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<string>('');
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const fetchModels = async () => {
    try {
      setModelError(null);
      const models = await getOllamaModels();
      if (models.length > 0) {
        setAvailableModels(models);
        // Preserve selection if possible, otherwise select the first
        if (!models.includes(selectedModel)) {
          setSelectedModel(models[0]);
        }
      } else {
        setAvailableModels([]);
        setSelectedModel('');
        setModelError("No models found. Please check your Ollama host or download a model below.");
      }
    } catch (err) {
      setModelError(err instanceof Error ? err.message : 'An unknown error occurred while fetching models.');
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleDownloadModel = async (modelName: string) => {
    setIsDownloading(true);
    setDownloadProgress('');
    setDownloadError(null);
    try {
      await downloadOllamaModel(modelName, (progress) => {
        setDownloadProgress(prev => prev + progress + '\n');
      });
      await fetchModels(); // Refresh the model list after successful download
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'An unknown error occurred during download.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePromptSubmit = async (prompt: string) => {
    if (!prompt.trim() || !selectedModel) return;

    setIsLoading(true);
    setError(null);

    try {
      const aiResponse = await generateResponse(prompt, selectedModel);
      const newConversation: Conversation = {
        id: Date.now().toString(),
        userInput: prompt,
        aiResponse: aiResponse,
      };
      setHistory(prevHistory => [...prevHistory, newConversation]);
    } catch (err)
 {
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-apple-black dark:text-apple-light-gray font-sans">
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-bg-main dark:bg-[#1C1C1E] p-8 md:p-10 rounded-3xl">
          {modelError && <ErrorMessage message={modelError} />}
          {!modelError && availableModels.length > 0 ? (
            <ModelSelector 
              models={availableModels} 
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
            />
          ) : (
            !modelError && <div className="text-center py-4 text-apple-gray dark:text-gray-400">Connecting to Ollama...</div>
          )}
          
          <div className="my-8 border-t border-gray-200 dark:border-gray-700"></div>

          <ModelDownloader 
            onDownload={handleDownloadModel}
            isDownloading={isDownloading}
            progress={downloadProgress}
            error={downloadError}
          />
          
          <div className="my-8 border-t border-gray-200 dark:border-gray-700"></div>

          <PromptInput onSubmit={handlePromptSubmit} isLoading={isLoading} isModelReady={!!selectedModel} />
          {isLoading && <Loader />}
          {error && !modelError && <ErrorMessage message={error} />}
        </div>
        
        <div className="mt-12">
          {history.length > 0 ? (
            <ConversationHistory history={history} />
          ) : (
            !isLoading && !error && <Welcome />
          )}
        </div>
      </main>
      <footer className="text-center py-10 text-xs text-apple-gray dark:text-gray-500">
        <p>Powered by Ollama.</p>
        <p className="mt-1">&copy; {new Date().getFullYear()} AI Workflow Optimizer. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;