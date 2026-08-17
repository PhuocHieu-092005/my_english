import React from 'react';

const ProgressBar = ({ currentIndex, totalCount, rememberCount, practiceCount, totalMainQuestions }) => {
  const progressPercent = totalCount > 0 ? ((currentIndex + 1) / totalCount) * 100 : 0;

  return (
    <div className="progress-container">
      <div className="progress-bar-wrapper">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${progressPercent}%` }}
          aria-valuenow={progressPercent}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
      
      <div className="progress-meta">
        <span className="question-counter">
          Question {totalCount > 0 ? currentIndex + 1 : 0} / {totalCount}
        </span>
        <div className="stats-badge-container">
          <span className="badge badge-remember">
            Remembered: {rememberCount} / {totalMainQuestions}
          </span>
          <span className="badge badge-practice">
            Need Practice: {practiceCount}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
