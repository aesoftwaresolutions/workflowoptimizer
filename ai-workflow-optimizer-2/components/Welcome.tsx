import React from 'react';

const Welcome: React.FC = () => {
    return (
        <div className="text-center py-16 px-4">
             <div className="flex justify-center items-center mx-auto h-16 w-16 rounded-full bg-gray-200 dark:bg-gray-700">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9 text-apple-gray dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 22.5l-.648-1.938a3.375 3.375 0 00-2.672-2.672L11.25 18l1.938-.648a3.375 3.375 0 002.672-2.672L16.25 13.5l.648 1.938a3.375 3.375 0 002.672 2.672L21.75 18l-1.938.648a3.375 3.375 0 00-2.672 2.672z" />
                 </svg>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-apple-black dark:text-white">Ready to transform your business?</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-apple-gray dark:text-gray-400">
                Describe your current process in the box above. The more details you provide, the more tailored and effective the AI-powered suggestions will be.
            </p>
        </div>
    );
};

export default Welcome;