import React, { useState, useMemo, useEffect } from 'react';
import { vocabularyData, usefulSentencePatterns, interviewKeywords } from '../data/vocabulary';
import { interviewQuestions } from '../data/questions';
import { speakText, isSpeechSupported } from '../utils/speech';

const categories = ['All', 'Order', 'Production', 'Communication', 'Problem Solving', 'Office', 'Interview'];

// Array shuffle helper
const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const Vocabulary = ({ speechSpeed }) => {
  // Sub-tab: 'general' | 'keywords'
  const [subTab, setSubTab] = useState('general');

  // Search state for general vocab
  const [searchQuery, setSearchQuery] = useState('');
  
  // Category filter for general vocab
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Progress filter for general vocab: 'all' | 'learning' | 'remembered'
  const [progressFilter, setProgressFilter] = useState('all');
  
  // Flashcard mode states
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [showFlashcardMeaning, setShowFlashcardMeaning] = useState(false);
  
  // Vocabulary progress state (loaded from key: interview_vocabulary_progress)
  const [vocabProgress, setVocabProgress] = useState(() => {
    const saved = localStorage.getItem('interview_vocabulary_progress');
    return saved ? JSON.parse(saved) : {};
  });

  // Sentence builder selections
  const [builderStart, setBuilderStart] = useState('I would');
  const [builderAction, setBuilderAction] = useState('check');
  const [builderObject, setBuilderObject] = useState('the order');

  // Keyword Training Mode states
  const [isTrainingMode, setIsTrainingMode] = useState(false);
  const [trainingQuestion, setTrainingQuestion] = useState(null);
  const [selectedChoice, setSelectedChoice] = useState(null);

  // Sync to localStorage
  const toggleVocabRemembered = (id) => {
    const updated = { ...vocabProgress, [id]: !vocabProgress[id] };
    setVocabProgress(updated);
    localStorage.setItem('interview_vocabulary_progress', JSON.stringify(updated));
  };

  // Filter vocabulary items based on search, category, and progress state
  const filteredVocabulary = useMemo(() => {
    return vocabularyData.filter((item) => {
      // Category match
      const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
      
      // Progress filter match
      const isRemembered = !!vocabProgress[item.id];
      let progressMatch = true;
      if (progressFilter === 'learning') progressMatch = !isRemembered;
      if (progressFilter === 'remembered') progressMatch = isRemembered;
      
      // Search match
      const query = searchQuery.toLowerCase().trim();
      const searchMatch = !query || 
        item.word.toLowerCase().includes(query) || 
        item.meaning.toLowerCase().includes(query);
        
      return categoryMatch && progressMatch && searchMatch;
    });
  }, [selectedCategory, progressFilter, searchQuery, vocabProgress]);

  // Reset flashcard index when filters change
  useEffect(() => {
    setFlashcardIndex(0);
    setShowFlashcardMeaning(false);
  }, [selectedCategory, progressFilter, searchQuery, isFlashcardMode]);

  // Flashcard navigation
  const handleFlashcardNext = () => {
    if (filteredVocabulary.length === 0) return;
    setFlashcardIndex((prev) => (prev + 1) % filteredVocabulary.length);
    setShowFlashcardMeaning(false);
  };

  const handleFlashcardRandom = () => {
    if (filteredVocabulary.length <= 1) return;
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * filteredVocabulary.length);
    } while (randomIndex === flashcardIndex);
    setFlashcardIndex(randomIndex);
    setShowFlashcardMeaning(false);
  };

  // Speak word + example helper
  const handleSpeakVocab = (word, example) => {
    speakText(`${word}. Example: ${example}`, speechSpeed);
  };

  // Count overall progress
  const rememberedCount = useMemo(() => {
    return vocabularyData.filter(item => vocabProgress[item.id]).length;
  }, [vocabProgress]);

  // Build sentence concatenation
  const builtSentence = `${builderStart} ${builderAction} ${builderObject}.`;

  const speechAvailable = isSpeechSupported();

  // Function to initialize or get a new training question
  const handleNextTrainingQuestion = () => {
    if (interviewQuestions.length === 0) return;
    
    // Choose random question
    const qItem = interviewQuestions[Math.floor(Math.random() * interviewQuestions.length)];
    
    // Combine question text and variations
    const allTextOptions = [qItem.question, ...(qItem.variations || [])];
    const chosenText = allTextOptions[Math.floor(Math.random() * allTextOptions.length)];
    
    const correctKeyword = qItem.keyword;
    
    // Get list of other keywords
    const otherKeywords = interviewKeywords
      .map(k => k.keyword)
      .filter(kw => kw !== correctKeyword);
      
    const shuffledOthers = shuffleArray(otherKeywords);
    const choices = shuffleArray([correctKeyword, shuffledOthers[0], shuffledOthers[1]]);
    
    setTrainingQuestion({
      questionText: chosenText,
      correctKeyword,
      choices
    });
    setSelectedChoice(null);
  };

  // Load first training question when entering training mode
  useEffect(() => {
    if (isTrainingMode) {
      handleNextTrainingQuestion();
    }
  }, [isTrainingMode]);

  return (
    <div className="vocabulary-section-wrapper">
      
      {/* Sub Tab Navigation */}
      <div className="vocab-subtab-navigation">
        <button
          type="button"
          className={`vocab-subtab-btn ${subTab === 'general' ? 'active' : ''}`}
          onClick={() => {
            setSubTab('general');
            setIsTrainingMode(false);
          }}
        >
          General Words
        </button>
        <button
          type="button"
          className={`vocab-subtab-btn ${subTab === 'keywords' ? 'active' : ''}`}
          onClick={() => setSubTab('keywords')}
        >
          Interview Keywords
        </button>
      </div>

      {/* GENERAL WORDS TAB */}
      {subTab === 'general' && (
        <>
          {/* Top Banner: Progress and Mode Selector */}
          <div className="vocab-header-panel">
            <div className="vocab-stats">
              <span className="vocab-progress-label">Words learned:</span>
              <span className="badge badge-remember">
                {rememberedCount} / {vocabularyData.length}
              </span>
            </div>
            
            <button
              type="button"
              className={`btn btn-sm ${isFlashcardMode ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsFlashcardMode(!isFlashcardMode)}
            >
              {isFlashcardMode ? 'Close Flashcards' : 'Flashcard Mode'}
            </button>
          </div>

          {!isFlashcardMode ? (
            <>
              {/* Search and Filters */}
              <div className="controls-panel">
                {/* Search Input */}
                <div className="search-wrapper">
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search vocabulary (English or Vietnamese)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button type="button" className="clear-search-btn" onClick={() => setSearchQuery('')}>×</button>
                  )}
                </div>

                {/* Category Filter Scroll */}
                <div className="category-scroll-container">
                  <span className="control-label">Categories:</span>
                  <div className="category-filter-scroll">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Progress filter */}
                <div className="control-group" style={{ marginTop: '4px' }}>
                  <span className="control-label">Status Filter:</span>
                  <div className="toggle-buttons">
                    <button
                      type="button"
                      className={`toggle-btn ${progressFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setProgressFilter('all')}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${progressFilter === 'learning' ? 'active' : ''}`}
                      onClick={() => setProgressFilter('learning')}
                    >
                      Learning
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${progressFilter === 'remembered' ? 'active' : ''}`}
                      onClick={() => setProgressFilter('remembered')}
                    >
                      Remembered
                    </button>
                  </div>
                </div>
              </div>

              {/* Vocabulary List display */}
              <div className="vocab-list">
                {filteredVocabulary.length > 0 ? (
                  filteredVocabulary.map((item) => {
                    const isRemembered = !!vocabProgress[item.id];
                    return (
                      <div key={item.id} className={`vocab-card ${isRemembered ? 'remembered-card' : ''}`}>
                        <div className="vocab-card-header">
                          <div className="vocab-word-info">
                            <span className="vocab-category-label">{item.category}</span>
                            <h4 className="vocab-word">{item.word}</h4>
                            <span className="vocab-meaning">{item.meaning}</span>
                          </div>
                          
                          <button
                            type="button"
                            className={`btn-vocab-remember ${isRemembered ? 'active' : ''}`}
                            onClick={() => toggleVocabRemembered(item.id)}
                          >
                            {isRemembered ? '✓ Learned' : 'Learn'}
                          </button>
                        </div>

                        <div className="vocab-example-box">
                          <p className="example-en"><strong>Ex:</strong> {item.example}</p>
                          <p className="example-vi">{item.exampleVi}</p>
                        </div>

                        {speechAvailable && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm btn-audio-small"
                            onClick={() => handleSpeakVocab(item.word, item.example)}
                          >
                            🔊 Listen
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="card empty-card-info">
                    <h3>No vocabulary found!</h3>
                    <p>Try resetting the search terms or filters.</p>
                  </div>
                )}
              </div>

              {/* Useful Sentence Patterns section */}
              <div className="sentence-patterns-wrapper">
                <div className="section-divider-title">
                  <h3>Useful Sentence Patterns</h3>
                  <p className="subtitle">Essential phrase structures for Merchandisers to construct responses</p>
                </div>
                
                <div className="patterns-list">
                  {usefulSentencePatterns.map((p) => (
                    <div key={p.id} className="pattern-card">
                      <div className="pattern-header">
                        <span className="pattern-index">Pattern {p.id}</span>
                        <h4 className="pattern-name">{p.pattern}</h4>
                        <span className="pattern-meaning">{p.meaning}</span>
                      </div>
                      
                      <div className="pattern-example">
                        <p className="pattern-ex-en"><strong>Example:</strong> {p.example}</p>
                        <p className="pattern-ex-vi">{p.exampleVi}</p>
                      </div>
                      
                      {speechAvailable && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm btn-audio-small"
                          onClick={() => speakText(p.example, speechSpeed)}
                        >
                          🔊 Listen
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Sentence Builder section */}
              <div className="sentence-builder-wrapper">
                <div className="section-divider-title">
                  <h3>Build a Sentence</h3>
                  <p className="subtitle">Combine structures to practice basic interview responses</p>
                </div>

                <div className="builder-panel">
                  {/* START column */}
                  <div className="builder-column">
                    <span className="builder-col-label">1. Start</span>
                    <div className="builder-pills">
                      {['I can', 'I would', 'I am willing to', 'I have experience in', 'I want to'].map(s => (
                        <button
                          key={s}
                          type="button"
                          className={`builder-pill ${builderStart === s ? 'active' : ''}`}
                          onClick={() => setBuilderStart(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ACTION column */}
                  <div className="builder-column">
                    <span className="builder-col-label">2. Action</span>
                    <div className="builder-pills">
                      {['check', 'contact', 'communicate with', 'follow up', 'report', 'organize', 'support', 'learn'].map(a => (
                        <button
                          key={a}
                          type="button"
                          className={`builder-pill ${builderAction === a ? 'active' : ''}`}
                          onClick={() => setBuilderAction(a)}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* OBJECT column */}
                  <div className="builder-column">
                    <span className="builder-col-label">3. Object</span>
                    <div className="builder-pills">
                      {['the order', 'the customer', 'the production progress', 'the related department', 'the information', 'the problem'].map(o => (
                        <button
                          key={o}
                          type="button"
                          className={`builder-pill ${builderObject === o ? 'active' : ''}`}
                          onClick={() => setBuilderObject(o)}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Results Output */}
                <div className="builder-result-card">
                  <span className="result-label">Combined Sentence:</span>
                  <p className="result-text">"{builtSentence}"</p>
                  
                  {speechAvailable && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-audio"
                      onClick={() => speakText(builtSentence, speechSpeed)}
                      style={{ marginTop: '12px' }}
                    >
                      🔊 Listen
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Flashcard Mode active display */
            <div className="flashcard-mode-container">
              <div className="flashcard-meta">
                <span>Flashcard {filteredVocabulary.length > 0 ? flashcardIndex + 1 : 0} / {filteredVocabulary.length}</span>
                {filteredVocabulary.length > 0 && (
                  <span className="vocab-category-label">{filteredVocabulary[flashcardIndex].category}</span>
                )}
              </div>

              {filteredVocabulary.length > 0 ? (
                (() => {
                  const currentItem = filteredVocabulary[flashcardIndex];
                  const isRemembered = !!vocabProgress[currentItem.id];

                  return (
                    <div className="flashcard-card-wrapper">
                      <div className="flashcard-card">
                        {/* Front of Card */}
                        <div className="flashcard-front">
                          <h2 className="flashcard-word">{currentItem.word}</h2>
                          
                          {speechAvailable && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => speakText(currentItem.word, speechSpeed)}
                            >
                              🔊 Listen
                            </button>
                          )}

                          {!showFlashcardMeaning && (
                            <button
                              type="button"
                              className="btn btn-primary btn-block"
                              style={{ marginTop: '30px' }}
                              onClick={() => setShowFlashcardMeaning(true)}
                            >
                              Show Meaning
                            </button>
                          )}
                        </div>

                        {/* Back of Card */}
                        {showFlashcardMeaning && (
                          <div className="flashcard-back">
                            <div className="divider" style={{ margin: '20px 0' }} />
                            
                            <div className="flashcard-meaning-box">
                              <span className="flashcard-meaning-label">Meaning:</span>
                              <p className="flashcard-meaning-text">{currentItem.meaning}</p>
                            </div>

                            <div className="flashcard-example-box">
                              <span className="flashcard-meaning-label">Example:</span>
                              <p className="example-en"><strong>Ex:</strong> {currentItem.example}</p>
                              <p className="example-vi">{currentItem.exampleVi}</p>
                            </div>

                            {speechAvailable && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleSpeakVocab(currentItem.word, currentItem.example)}
                              >
                                🔊 Listen Example
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Flashcard Action Buttons */}
                      <div className="flashcard-actions">
                        <span className="status-label">Mark Progress:</span>
                        <div className="status-buttons">
                          <button
                            type="button"
                            className={`btn btn-status btn-remember ${isRemembered ? 'active' : ''}`}
                            onClick={() => toggleVocabRemembered(currentItem.id)}
                          >
                            ✓ Remembered
                          </button>
                          <button
                            type="button"
                            className={`btn btn-status btn-need-practice ${!isRemembered ? 'active' : ''}`}
                            onClick={() => isRemembered && toggleVocabRemembered(currentItem.id)}
                          >
                            ⚠ Need Practice
                          </button>
                        </div>
                      </div>

                      {/* Flashcard Navigation */}
                      <div className="navigation-controls">
                        <div className="secondary-nav-row">
                          <button
                            type="button"
                            className="btn btn-secondary btn-nav"
                            onClick={handleFlashcardRandom}
                            disabled={filteredVocabulary.length <= 1}
                          >
                            ⚄ Random
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-nav-primary btn-block"
                            onClick={handleFlashcardNext}
                            disabled={filteredVocabulary.length <= 1}
                          >
                            Next Word →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="card empty-card-info">
                  <h3>No words available for flashcards!</h3>
                  <p>Try resetting filters.</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* INTERVIEW KEYWORDS TAB */}
      {subTab === 'keywords' && (
        <div className="keywords-tab-wrapper">
          
          {/* Header Panel with Mode Switch */}
          <div className="vocab-header-panel">
            <div className="vocab-stats">
              <span className="vocab-progress-label">Keywords Training:</span>
            </div>
            
            <button
              type="button"
              className={`btn btn-sm ${isTrainingMode ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setIsTrainingMode(!isTrainingMode);
                setSelectedChoice(null);
              }}
            >
              {isTrainingMode ? 'Exit Training' : 'Keyword Training Game'}
            </button>
          </div>

          {!isTrainingMode ? (
            /* Regular Keywords List */
            <div className="keywords-list-wrapper">
              <div className="section-intro">
                <h3>Interview Keywords Cheatsheet</h3>
                <p className="subtitle">Important keywords to catch in interviewer questions to identify themes.</p>
              </div>

              <div className="vocab-list">
                {interviewKeywords.map((item) => (
                  <div key={item.id} className="vocab-card keyword-card-custom">
                    <div className="vocab-card-header">
                      <div className="vocab-word-info">
                        <span className="vocab-category-label">Keyword</span>
                        <h4 className="vocab-word" style={{ color: 'var(--primary)', textTransform: 'uppercase' }}>
                          {item.keyword}
                        </h4>
                        <span className="vocab-meaning" style={{ color: 'var(--text-main)' }}>
                          {item.meaning}
                        </span>
                      </div>
                    </div>

                    <div className="vocab-example-box" style={{ borderLeft: '3px solid var(--primary-hover)' }}>
                      <p className="example-en"><strong>Question:</strong> {item.example}</p>
                      <p className="example-vi">{item.meaningEx}</p>
                    </div>

                    {speechAvailable && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-audio-small"
                        onClick={() => speakText(item.example, speechSpeed)}
                      >
                        🔊 Listen Question
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Keyword Training Mode Game */
            <div className="keyword-training-container">
              <div className="section-intro">
                <h3>Keyword Training</h3>
                <p className="subtitle">Listen to the question. What is the main keyword?</p>
              </div>

              {trainingQuestion ? (
                <div className="card training-card">
                  <div className="training-question-box">
                    <h3 className="training-question-title">"{trainingQuestion.questionText}"</h3>
                    
                    {speechAvailable && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-audio"
                        onClick={() => speakText(trainingQuestion.questionText, speechSpeed)}
                        style={{ marginTop: '12px' }}
                      >
                        🔊 Listen Question
                      </button>
                    )}
                  </div>

                  <div className="training-options-box">
                    <span className="status-label">Select the main keyword:</span>
                    <div className="training-choices-list">
                      {trainingQuestion.choices.map((choice) => {
                        const isCorrect = choice === trainingQuestion.correctKeyword;
                        const isSelected = selectedChoice === choice;
                        
                        let choiceClass = 'btn-choice';
                        if (selectedChoice !== null) {
                          if (isSelected) {
                            choiceClass += isCorrect ? ' choice-correct' : ' choice-incorrect';
                          } else if (isCorrect) {
                            // Optionally highlight correct one if they got it wrong
                            choiceClass += ' choice-correct-unselected';
                          }
                        }

                        return (
                          <button
                            key={choice}
                            type="button"
                            className={`btn btn-secondary btn-block ${choiceClass}`}
                            onClick={() => selectedChoice === null && setSelectedChoice(choice)}
                            disabled={selectedChoice !== null}
                            style={{ textTransform: 'uppercase' }}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Feedback Message */}
                  {selectedChoice !== null && (
                    <div className="training-feedback">
                      {selectedChoice === trainingQuestion.correctKeyword ? (
                        <p className="feedback-text text-correct">Correct ✓</p>
                      ) : (
                        <p className="feedback-text text-incorrect">Try again</p>
                      )}
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="training-nav-row" style={{ marginTop: '20px' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      onClick={handleNextTrainingQuestion}
                    >
                      Next Question →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card empty-card-info">
                  <p>Loading questions...</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Vocabulary;
