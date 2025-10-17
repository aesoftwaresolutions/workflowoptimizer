import React from 'react';
import { type Conversation } from '../types';
import { marked } from 'marked';

const UserIcon: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-apple-gray dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
    </div>
);

const AiIcon: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-apple-black dark:bg-apple-light-gray flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white dark:text-apple-black" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-2 3.5a1 1 0 00.894 1.447h4a1 1 0 00.894-1.447l-2-3.5zM10 12a1 1 0 011 1v1l.007.006a1 1 0 11-1.421 1.414L10 14.414l-.593.593a1 1 0 11-1.414-1.414L9 14.001V13a1 1 0 011-1zm-6.5 1.5a1 1 0 000-2 1 1 0 000 2zM16.5 13.5a1 1 0 11-2 0 1 1 0 012 0zM5.5 6.5a1 1 0 100-2 1 1 0 000 2zM14.5 4.5a1 1 0 112 0 1 1 0 01-2 0z" />
        </svg>
    </div>
);


interface ConversationHistoryProps {
  history: Conversation[];
}

const ConversationHistory: React.FC<ConversationHistoryProps> = ({ history }) => {
  return (
    <div className="space-y-12">
      {[...history].reverse().map((conv, index) => (
        <div key={conv.id} className={`${index === 0 ? 'animate-fade-in' : ''}`}>
          {/* User Input */}
          <div className="flex items-start space-x-4">
            <UserIcon />
            <div className="flex-1 mt-1">
              <h2 className="font-semibold text-apple-black dark:text-white text-lg">Your Workflow</h2>
              <p className="mt-1 text-apple-gray dark:text-gray-300 whitespace-pre-wrap">{conv.userInput}</p>
            </div>
          </div>
          
          {/* AI Response */}
          <div className="flex items-start space-x-4 mt-8 bg-white dark:bg-[#1C1C1E] p-6 rounded-2xl">
            <AiIcon />
            <div className="flex-1 mt-1">
              <h2 className="font-semibold text-apple-black dark:text-white text-lg">Optimization Suggestions</h2>
              <div
                className="prose prose-blue max-w-none mt-2 text-apple-gray dark:text-gray-300 dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: marked(conv.aiResponse) }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConversationHistory;