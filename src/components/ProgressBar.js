import React from 'react';

const ProgressBar = ({ progress }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">
          Step {progress.currentStep} of {progress.totalSteps}
        </span>
        <span className="text-sm text-gray-600">{progress.percentage}%</span>
      </div>
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progress.percentage}%` }} 
        />
      </div>
    </div>
  );
};

export default ProgressBar;