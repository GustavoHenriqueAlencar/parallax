import React from 'react';

export const ObsidianIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M12 2l-9 6.53v8.94L12 22l9-6.53v-8.94L12 2zM12 2v7.5M12 22v-7.5M12 9.5L3 15.03M12 9.5l9 5.53M3 8.5l9 5.5M21 8.5l-9 5.5"></path>
    </svg>
);
