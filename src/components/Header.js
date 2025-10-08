import React from 'react';

const Header = ({ 
  title, 
  onBack, 
  showBackButton = true 
}) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white">
      {showBackButton ? (
        <div
          onClick={onBack}
          className="p-2 cursor-pointer"
        >
          <img 
            src="/arrow-back.svg" 
            alt="Back" 
            className="w-8 h-8"
          />
        </div>
      ) : (
        <div className="w-12" />
      )}
      <h1 className="font-medium text-gray-900 text-xl absolute left-1/2 transform -translate-x-1/2">{title}</h1>
      <div className="w-12" />
    </div>
  );
};

export default Header;