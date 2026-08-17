import React, { useState } from 'react';
import { interviewEnding } from '../data/questions';

const InterviewEnding = () => {
  const [revealedIds, setRevealedIds] = useState({});

  const toggleReveal = (id) => {
    setRevealedIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="extra-section">
      <div className="section-intro">
        <h3>Interview Ending Phrases</h3>
        <p className="subtitle">
          Polite phrases to close the interview and leave a good impression.
        </p>
      </div>

      <div className="cheatsheet-list">
        {interviewEnding.map((item) => (
          <div 
            key={item.id} 
            className={`cheatsheet-card ${revealedIds[item.id] ? 'revealed' : ''}`}
            onClick={() => toggleReveal(item.id)}
          >
            <div className="cheatsheet-english">
              <span className="cheatsheet-index">✓</span>
              <p className="phrase-text">{item.phrase}</p>
            </div>
            
            <div className="cheatsheet-vietnamese">
              {revealedIds[item.id] ? (
                <p className="translation-text">{item.vietnamese}</p>
              ) : (
                <span className="tap-to-reveal">Tap to show Vietnamese</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InterviewEnding;
