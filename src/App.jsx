import React, { useState, useEffect } from 'react';
import { interviewQuestions } from './data/questions';
import QuestionCard from './components/QuestionCard';
import ProgressBar from './components/ProgressBar';
import EmergencyEnglish from './components/EmergencyEnglish';
import InterviewEnding from './components/InterviewEnding';
import Vocabulary from './components/Vocabulary';
import { speakText, stopSpeaking, isSpeechSupported } from './utils/speech';

// Helper function to shuffle an array
const shuffle = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

function App() {
  // Navigation tabs: 'practice' | 'listening' | 'vocabulary' | 'emergency' | 'ending'
  const [activeTab, setActiveTab] = useState('practice');

  // Filter mode for practice & listening: 'all' | 'needPractice'
  const [filterMode, setFilterMode] = useState('all');

  // Mock Interview Mode active state
  const [isMockMode, setIsMockMode] = useState(false);

  // Global settings for Speech Synthesis
  const [speechSpeed, setSpeechSpeed] = useState('slow'); // 'slow' | 'normal'
  const [autoReadMock, setAutoReadMock] = useState(false); // Auto read in mock mode

  // Listening Mode States
  const [showListeningQuestion, setShowListeningQuestion] = useState(false);
  const [showListeningAnswer, setShowListeningAnswer] = useState(false);

  // Status map of questions: { [id]: 'remember' | 'practice' }
  const [questionsState, setQuestionsState] = useState(() => {
    // Check new key first
    const newSaved = localStorage.getItem('interview_question_progress');
    if (newSaved) return JSON.parse(newSaved);

    // Fallback to migrate old key
    const oldSaved = localStorage.getItem('interview_progress');
    if (oldSaved) {
      localStorage.setItem('interview_question_progress', oldSaved);
      return JSON.parse(oldSaved);
    }
    return {};
  });

  // Current index in display list
  const [currentIndex, setCurrentIndex] = useState(0);

  // Shuffled list for Mock Interview mode
  const [mockQuestions, setMockQuestions] = useState([]);

  // Active question text (main or random variation)
  const [currentQuestionText, setCurrentQuestionText] = useState('');

  // Visibility states for translations and answers in standard Practice mode
  const [showVietnamese, setShowVietnamese] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Compute active list of questions based on filters (for practice/listening mode)
  const activeQuestions = interviewQuestions.filter(q => {
    if (filterMode === 'needPractice') {
      return questionsState[q.id] === 'practice';
    }
    return true;
  });

  // Determine current list to display
  const currentList = isMockMode ? mockQuestions : activeQuestions;

  // Keep index within bounds of current list
  const safeIndex = currentList.length > 0 ? Math.min(currentIndex, currentList.length - 1) : 0;
  const currentQuestionItem = currentList[safeIndex];

  // Randomize question text (select either main question or one of its variations)
  // in Mock Interview or Listening Mode. In standard Practice mode, use main question text.
  useEffect(() => {
    if (!currentQuestionItem) {
      setCurrentQuestionText('');
      return;
    }
    const isSpecialMode = isMockMode || activeTab === 'listening';
    if (isSpecialMode) {
      const allTextOptions = [
        currentQuestionItem.question,
        ...(currentQuestionItem.variations || [])
      ];
      const randomIndex = Math.floor(Math.random() * allTextOptions.length);
      setCurrentQuestionText(allTextOptions[randomIndex]);
    } else {
      setCurrentQuestionText(currentQuestionItem.question);
    }
  }, [currentQuestionItem, isMockMode, activeTab]);

  // Calculate overall stats for main questions
  const stats = interviewQuestions.reduce(
    (acc, q) => {
      if (questionsState[q.id] === 'remember') {
        acc.remembered += 1;
      } else if (questionsState[q.id] === 'practice') {
        acc.practice += 1;
      }
      return acc;
    },
    { remembered: 0, practice: 0 }
  );

  // Effect for Auto-Reading Questions in Mock Interview or Listening Mode
  useEffect(() => {
    const shouldAutoReadMock = activeTab === 'practice' && isMockMode && autoReadMock;
    const shouldAutoReadListening = activeTab === 'listening';

    if ((shouldAutoReadMock || shouldAutoReadListening) && currentQuestionItem && currentQuestionText) {
      stopSpeaking();
      const timer = setTimeout(() => {
        speakText(currentQuestionText, speechSpeed);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentQuestionItem, currentQuestionText, isMockMode, autoReadMock, speechSpeed, activeTab]);

  // Handle Tab Switch (cancel any active speech, reset sub-states)
  const handleTabChange = (newTab) => {
    stopSpeaking();
    setActiveTab(newTab);
    setShowVietnamese(false);
    setShowAnswer(false);
    setShowListeningQuestion(false);
    setShowListeningAnswer(false);
  };

  // Handle Mock Mode switching
  const handleToggleMockMode = (enableMock) => {
    stopSpeaking();
    if (enableMock) {
      setIsMockMode(true);
      setMockQuestions(shuffle(activeQuestions));
    } else {
      setIsMockMode(false);
    }
    setCurrentIndex(0);
    setShowVietnamese(false);
    setShowAnswer(false);
  };

  // Handle filter changes
  const handleFilterChange = (newFilter) => {
    stopSpeaking();
    setFilterMode(newFilter);
    setCurrentIndex(0);
    setShowVietnamese(false);
    setShowAnswer(false);
    setShowListeningQuestion(false);
    setShowListeningAnswer(false);

    if (isMockMode) {
      const newActive = interviewQuestions.filter(q => {
        if (newFilter === 'needPractice') {
          return questionsState[q.id] === 'practice';
        }
        return true;
      });
      setMockQuestions(shuffle(newActive));
    }
  };

  // Status modification
  const handleStatusChange = (id, newStatus) => {
    const updatedState = { ...questionsState };
    if (newStatus) {
      updatedState[id] = newStatus;
    } else {
      delete updatedState[id];
    }
    setQuestionsState(updatedState);
    localStorage.setItem('interview_question_progress', JSON.stringify(updatedState));
  };

  // Navigation handlers for Practice Mode
  const handleNext = () => {
    stopSpeaking();
    if (currentList.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % currentList.length);
    setShowVietnamese(false);
    setShowAnswer(false);
  };

  const handlePrev = () => {
    stopSpeaking();
    if (currentList.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + currentList.length) % currentList.length);
    setShowVietnamese(false);
    setShowAnswer(false);
  };

  const handleRandom = () => {
    stopSpeaking();
    if (currentList.length <= 1) return;
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * currentList.length);
    } while (randomIndex === currentIndex);
    setCurrentIndex(randomIndex);
    setShowVietnamese(false);
    setShowAnswer(false);
  };

  // Listening Mode Next Question (selects a random new question, resets text reveals)
  const handleListeningNext = () => {
    stopSpeaking();
    if (currentList.length === 0) return;

    setShowListeningQuestion(false);
    setShowListeningAnswer(false);

    if (currentList.length <= 1) {
      setCurrentIndex(0);
      // Manually replay TTS because index doesn't change
      speakText(currentQuestionText, speechSpeed);
      return;
    }

    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * currentList.length);
    } while (randomIndex === currentIndex);

    setCurrentIndex(randomIndex);
  };

  // Reset Progress handler
  const handleResetProgress = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ tiến trình (câu hỏi & từ vựng) và làm lại từ đầu?")) {
      stopSpeaking();
      localStorage.removeItem('interview_question_progress');
      localStorage.removeItem('interview_progress');
      localStorage.removeItem('interview_vocabulary_progress');
      window.location.reload();
    }
  };

  return (
    <div className="app-container">
      {/* Header Section */}
      <header className="app-header">
        <span className="brand-logo">DONGDANGCAP</span>
        <h1>English Interview Practice</h1>
        <p className="subtitle">Merchandiser / Order Management</p>
      </header>

      {/* Main Tab Navigation */}
      <nav className="tab-navigation">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'practice' ? 'active' : ''}`}
          onClick={() => handleTabChange('practice')}
        >
          Practice
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'listening' ? 'active' : ''}`}
          onClick={() => handleTabChange('listening')}
        >
          Listening
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'vocabulary' ? 'active' : ''}`}
          onClick={() => handleTabChange('vocabulary')}
        >
          Vocabulary
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'emergency' ? 'active' : ''}`}
          onClick={() => handleTabChange('emergency')}
        >
          Emergency
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'ending' ? 'active' : ''}`}
          onClick={() => handleTabChange('ending')}
        >
          Ending
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="app-content">
        {/* TAB 1: PRACTICE MODE */}
        {activeTab === 'practice' && (
          <div className="practice-section">
            {/* Mode & Filter Controls */}
            <div className="controls-panel">
              <div className="control-group">
                <span className="control-label">Interview Mode:</span>
                <div className="toggle-buttons">
                  <button
                    type="button"
                    className={`toggle-btn ${!isMockMode ? 'active' : ''}`}
                    onClick={() => handleToggleMockMode(false)}
                  >
                    Study Mode
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${isMockMode ? 'active' : ''}`}
                    onClick={() => handleToggleMockMode(true)}
                  >
                    Mock Interview
                  </button>
                </div>
              </div>

              <div className="control-group">
                <span className="control-label">Filter Questions:</span>
                <div className="toggle-buttons">
                  <button
                    type="button"
                    className={`toggle-btn ${filterMode === 'all' ? 'active' : ''}`}
                    onClick={() => handleFilterChange('all')}
                  >
                    All Questions
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${filterMode === 'needPractice' ? 'active' : ''}`}
                    onClick={() => handleFilterChange('needPractice')}
                  >
                    Need Practice Only
                  </button>
                </div>
              </div>

              {/* Speech Speed Setting */}
              <div className="control-group">
                <span className="control-label">Speech Speed:</span>
                <div className="toggle-buttons">
                  <button
                    type="button"
                    className={`toggle-btn ${speechSpeed === 'slow' ? 'active' : ''}`}
                    onClick={() => setSpeechSpeed('slow')}
                  >
                    Slow (0.75x)
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${speechSpeed === 'normal' ? 'active' : ''}`}
                    onClick={() => setSpeechSpeed('normal')}
                  >
                    Normal (0.95x)
                  </button>
                </div>
              </div>

              {/* Auto Read Question Setting (Visible in Mock Interview mode) */}
              {isMockMode && (
                <div className="control-group animate-fade">
                  <span className="control-label">Auto Read Question:</span>
                  <div className="toggle-buttons">
                    <button
                      type="button"
                      className={`toggle-btn ${autoReadMock ? 'active' : ''}`}
                      onClick={() => setAutoReadMock(true)}
                    >
                      ON
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${!autoReadMock ? 'active' : ''}`}
                      onClick={() => setAutoReadMock(false)}
                    >
                      OFF
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Progress Bar & Stats */}
            <ProgressBar
              currentIndex={safeIndex}
              totalCount={currentList.length}
              rememberCount={stats.remembered}
              practiceCount={stats.practice}
              totalMainQuestions={interviewQuestions.length}
            />

            {/* Question Card display */}
            {currentList.length > 0 ? (
              <>
                <QuestionCard
                  questionItem={currentQuestionItem}
                  showVietnamese={showVietnamese}
                  setShowVietnamese={setShowVietnamese}
                  showAnswer={showAnswer}
                  setShowAnswer={setShowAnswer}
                  status={currentQuestionItem ? questionsState[currentQuestionItem.id] : null}
                  onStatusChange={handleStatusChange}
                  isMockMode={isMockMode}
                  speechSpeed={speechSpeed}
                />

                {/* Mobile-first Navigation Layout */}
                <div className="navigation-controls">
                  <div className="secondary-nav-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-nav"
                      onClick={handlePrev}
                      disabled={currentList.length <= 1}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-nav"
                      onClick={handleRandom}
                      disabled={currentList.length <= 1}
                    >
                      ⚄ Random
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-nav-primary btn-block"
                    onClick={handleNext}
                    disabled={currentList.length <= 1}
                  >
                    Next Question →
                  </button>
                </div>
              </>
            ) : (
              <div className="card empty-card-info">
                <h3>No questions found!</h3>
                <p>
                  {filterMode === 'needPractice' 
                    ? "You haven't marked any questions as 'Need Practice' yet, or you have remembered them all!"
                    : "There are no questions in this list."}
                </p>
                {filterMode === 'needPractice' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleFilterChange('all')}
                  >
                    Show All Questions
                  </button>
                )}
              </div>
            )}

            {/* Reset Progress Section */}
            <div className="reset-container">
              <button
                type="button"
                className="btn-reset"
                onClick={handleResetProgress}
              >
                Reset Progress
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: LISTENING MODE */}
        {activeTab === 'listening' && (
          <div className="listening-section">
            {/* Filter controls panel */}
            <div className="controls-panel">
              <div className="control-group">
                <span className="control-label">Filter Questions:</span>
                <div className="toggle-buttons">
                  <button
                    type="button"
                    className={`toggle-btn ${filterMode === 'all' ? 'active' : ''}`}
                    onClick={() => handleFilterChange('all')}
                  >
                    All Questions
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${filterMode === 'needPractice' ? 'active' : ''}`}
                    onClick={() => handleFilterChange('needPractice')}
                  >
                    Need Practice Only
                  </button>
                </div>
              </div>

              {/* Speech Speed Setting */}
              <div className="control-group">
                <span className="control-label">Speech Speed:</span>
                <div className="toggle-buttons">
                  <button
                    type="button"
                    className={`toggle-btn ${speechSpeed === 'slow' ? 'active' : ''}`}
                    onClick={() => setSpeechSpeed('slow')}
                  >
                    Slow (0.75x)
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${speechSpeed === 'normal' ? 'active' : ''}`}
                    onClick={() => setSpeechSpeed('normal')}
                  >
                    Normal (0.95x)
                  </button>
                </div>
              </div>
            </div>

            {/* Progress / Status counter */}
            <div className="progress-container">
              <div className="progress-meta" style={{ justifyContent: 'center' }}>
                <span className="question-counter" style={{ fontSize: '15px' }}>
                  Question {currentList.length > 0 ? safeIndex + 1 : 0} / {currentList.length}
                </span>
              </div>
            </div>

            {/* Listening Interface Card */}
            {currentList.length > 0 ? (
              <div className="card listening-card-custom">
                {/* Audio Status visual */}
                <div className="listening-audio-visual">
                  <div className="audio-wave-animation">
                    <span className="audio-bar"></span>
                    <span className="audio-bar"></span>
                    <span className="audio-bar"></span>
                    <span className="audio-bar"></span>
                    <span className="audio-bar"></span>
                  </div>
                  <p className="listening-status-text">Listen to the interviewer...</p>
                </div>

                {/* Show Question Revealed Text */}
                {showListeningQuestion && (
                  <div className="revealed-question-box animate-fade">
                    <span className="status-label">English Question:</span>
                    <h2 className="english-question" style={{ marginTop: '4px' }}>
                      {currentQuestionText}
                    </h2>
                  </div>
                )}

                {/* Show Answer Revealed Text */}
                {showListeningAnswer && (
                  <div className="revealed-answer-box answer-box animate-fade">
                    <div className="answer-english">
                      <strong>Answer:</strong>
                      <p>{currentQuestionItem.answer}</p>
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm btn-audio"
                          onClick={() => speakText(currentQuestionItem.answer, speechSpeed)}
                          style={{ marginTop: '8px' }}
                        >
                          🔊 Listen to Answer
                        </button>
                      )}
                    </div>
                    <div className="answer-vietnamese">
                      <strong>Nghĩa tiếng Việt:</strong>
                      <p>{currentQuestionItem.answerVi}</p>
                    </div>
                  </div>
                )}

                {/* Interactive Toggles */}
                <div className="listening-action-rows" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', marginTop: '16px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={() => speakText(currentQuestionText, speechSpeed)}
                  >
                    🔊 Listen Again
                  </button>

                  <div className="secondary-nav-row">
                    <button
                      type="button"
                      className={`btn btn-secondary btn-nav ${showListeningQuestion ? 'active-reveal' : ''}`}
                      onClick={() => setShowListeningQuestion(!showListeningQuestion)}
                    >
                      {showListeningQuestion ? 'Hide Question' : 'Show Question'}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-secondary btn-nav ${showListeningAnswer ? 'active-reveal' : ''}`}
                      onClick={() => setShowListeningAnswer(!showListeningAnswer)}
                    >
                      {showListeningAnswer ? 'Hide Answer' : 'Show Answer'}
                    </button>
                  </div>

                  {/* Practice progression status flags */}
                  <div className="divider" style={{ margin: '8px 0' }} />
                  
                  <div className="status-actions">
                    <span className="status-label">Mark Progress:</span>
                    <div className="status-buttons">
                      <button
                        type="button"
                        className={`btn btn-status btn-remember ${questionsState[currentQuestionItem.id] === 'remember' ? 'active' : ''}`}
                        onClick={() => handleStatusChange(currentQuestionItem.id, questionsState[currentQuestionItem.id] === 'remember' ? null : 'remember')}
                      >
                        ✓ I Remember
                      </button>
                      <button
                        type="button"
                        className={`btn btn-status btn-need-practice ${questionsState[currentQuestionItem.id] === 'practice' ? 'active' : ''}`}
                        onClick={() => handleStatusChange(currentQuestionItem.id, questionsState[currentQuestionItem.id] === 'practice' ? null : 'practice')}
                      >
                        ⚠ Need Practice
                      </button>
                    </div>
                  </div>

                  <div className="divider" style={{ margin: '8px 0' }} />

                  {/* Primary control */}
                  <button
                    type="button"
                    className="btn btn-primary btn-nav-primary btn-block"
                    onClick={handleListeningNext}
                  >
                    Next Question →
                  </button>
                </div>
              </div>
            ) : (
              <div className="card empty-card-info">
                <h3>No questions found!</h3>
                <p>Try switching filter to 'All Questions' or resetting progress.</p>
                {filterMode === 'needPractice' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleFilterChange('all')}
                  >
                    Show All Questions
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: VOCABULARY */}
        {activeTab === 'vocabulary' && (
          <Vocabulary speechSpeed={speechSpeed} />
        )}

        {/* TAB 4: EMERGENCY */}
        {activeTab === 'emergency' && <EmergencyEnglish />}

        {/* TAB 5: ENDING */}
        {activeTab === 'ending' && <InterviewEnding />}
      </main>

      {/* Footer Section */}
      <footer className="app-footer">
        <p>Interview Practice</p>
      </footer>
    </div>
  );
}

export default App;
