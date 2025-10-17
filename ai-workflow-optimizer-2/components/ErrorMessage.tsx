import React from 'react';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <div className="p-4 my-4 text-red-600 dark:text-red-400 rounded-lg" role="alert">
      <div className="flex items-center">
        <svg className="fill-current h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 9a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zM9 11a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z"/>
        </svg>
        <div>
          <p className="text-sm font-semibold">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;