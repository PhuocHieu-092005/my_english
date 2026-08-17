import React from 'react';
import { speakText, isSpeechSupported } from '../utils/speech';

const QuestionCard = ({
  questionItem,
  showVietnamese,
  setShowVietnamese,
  showAnswer,
  setShowAnswer,
  status,
  onStatusChange,
  isMockMode,
  speechSpeed
}) => {
  if (!questionItem) {
    return (
      <div className="card empty-card">
        <p>No questions available. Try changing your filters or resetting progress.</p>
      </div>
    );
  }

  const { id, question, vietnamese, answer, answerVi } = questionItem;
  const speechAvailable = isSpeechSupported();

  return (
    <div className="card question-card">
      <div className="card-header">
        <span className="question-id-badge">Q{id}</span>
        {status && (
          <span className={`status-pill ${status}`}>
            {status === 'remember' ? 'Remembered' : 'Needs Practice'}
          </span>
        )}
      </div>

      <div className="question-content">
        <h2 className="english-question">{question}</h2>
        
        {/* Listen Button for Question */}
        <div className="speech-controls-inline">
          {speechAvailable ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-audio"
              onClick={() => speakText(question, speechSpeed)}
              title="Listen to question"
            >
              🔊 Listen
            </button>
          ) : (
            <span className="speech-unsupported-text">Speech is not supported on this browser.</span>
          )}
        </div>
        
        {/* Vietnamese translation of the question */}
        {!isMockMode && (
          <div className="translation-section">
            {showVietnamese && <p className="vietnamese-question">{vietnamese}</p>}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowVietnamese(!showVietnamese)}
            >
              {showVietnamese ? 'Hide Vietnamese' : 'Show Vietnamese'}
            </button>
          </div>
        )}
      </div>

      <div className="answer-section">
        {showAnswer && (
          <div className="answer-box">
            <div className="answer-english">
              <strong>Answer:</strong>
              <p>{answer}</p>
              
              {/* Listen Button for Answer */}
              {speechAvailable && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-audio"
                  onClick={() => speakText(answer, speechSpeed)}
                  style={{ marginTop: '8px' }}
                  title="Listen to answer"
                >
                  🔊 Listen to Answer
                </button>
              )}
            </div>
            
            <div className="answer-vietnamese">
              <strong>Nghĩa tiếng Việt:</strong>
              <p>{answerVi}</p>
            </div>
          </div>
        )}
        
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => setShowAnswer(!showAnswer)}
        >
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </button>
      </div>

      <div className="divider" />

      <div className="status-actions">
        <span className="status-label">Mark progress:</span>
        <div className="status-buttons">
          <button
            type="button"
            className={`btn btn-status btn-remember ${status === 'remember' ? 'active' : ''}`}
            onClick={() => onStatusChange(id, status === 'remember' ? null : 'remember')}
          >
            ✓ I Remember
          </button>
          <button
            type="button"
            className={`btn btn-status btn-need-practice ${status === 'practice' ? 'active' : ''}`}
            onClick={() => onStatusChange(id, status === 'practice' ? null : 'practice')}
          >
            ⚠ Need Practice
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
