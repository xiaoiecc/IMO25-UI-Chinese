
import React from 'react';

interface HeaderProps {
  onOpenApiSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenApiSettings }) => {
  return (
    <header className="py-4">
      <div className="container mx-auto">
         <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-brand-dark">
                      <path d="M12 2L14.09 8.26L20 9.27L15.55 13.97L16.62 20L12 17.27L7.38 20L8.45 13.97L4 9.27L9.91 8.26L12 2Z" fill="currentColor" />
                  </svg>
                  <span className="font-serif font-bold text-xl text-brand-dark">Math Solver</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-serif font-bold text-brand-dark leading-tight tracking-tight">
                自主数学求解智能体
              </h1>
              <p className="text-brand-gray mt-4 text-xl font-sans max-w-xl">
                部署 AI 智能体以协同解决和验证复杂的数学问题。
              </p>
            </div>
            <button 
                onClick={onOpenApiSettings}
                className="p-2 rounded-full text-brand-gray hover:bg-brand-light-gray hover:text-brand-dark transition-colors"
                aria-label="API Settings"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
         </div>
      </div>
    </header>
  );
};

export default Header;
