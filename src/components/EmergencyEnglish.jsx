import React, { useState } from 'react';
import { emergencyEnglish } from '../data/questions';

const EmergencyEnglish = () => {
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
        <h3>Emergency English Phrases</h3>
        <p className="subtitle">
          Useful phrases to use when you don't understand the interviewer or need time to think.
        </p>
      </div>

      <div className="cheatsheet-list">
        {emergencyEnglish.map((item) => (
          <div 
            key={item.id} 
            className={`cheatsheet-card ${revealedIds[item.id] ? 'revealed' : ''}`}
            onClick={() => toggleReveal(item.id)}
          >
            <div className="cheatsheet-english">
              <span className="cheatsheet-index">{item.id}.</span>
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

export default EmergencyEnglish;
