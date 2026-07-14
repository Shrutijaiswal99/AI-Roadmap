// NeuroPath AI - Core Application Logic & State Orchestrator

// Global Application State
const state = {
  currentView: 'landing',
  aiMode: 'simulated', // 'simulated' | 'gemini'
  apiKey: '',
  
  // Roadmap States
  activeRoadmap: null,
  activeNode: null,      // Currently selected topic or revision node
  nodeProgress: {},      // nodeId -> 'locked' | 'unlocked' | 'completed' | 'revision'
  activeRevisions: {},   // topicId -> revisionNodeObject
  
  // Quiz States
  activeQuiz: null
};

// ----------------------------------------------------
// View Routing & Dom Bindings
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initAppState();
  bindUIEvents();
  renderAppModeIndicator();
});

// Load settings from local storage
function initAppState() {
  const savedMode = localStorage.getItem('neuropath_ai_mode');
  const savedKey = localStorage.getItem('neuropath_api_key');
  
  if (savedMode) {
    state.aiMode = savedMode;
    document.getElementById('settings-radio-' + savedMode).checked = true;
    if (savedMode === 'gemini') {
      document.getElementById('api-key-input-container').classList.remove('hide');
    }
  }
  
  if (savedKey) {
    state.apiKey = savedKey;
    document.getElementById('input-api-key').value = savedKey;
  }
}

// Switches visible layout screen
function switchView(viewId) {
  const views = ['landing', 'roadmap', 'study', 'quiz', 'results'];
  views.forEach(v => {
    const el = document.getElementById('view-' + v);
    if (v === viewId) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
  state.currentView = viewId;
  window.scrollTo(0, 0);
}

// Render mode indicators
function renderAppModeIndicator() {
  const engineText = document.getElementById('active-engine-text');
  if (state.aiMode === 'gemini') {
    engineText.textContent = "Gemini Live API Mode";
    engineText.parentElement.className = "active-engine-badge"; // resets style to blue
  } else {
    engineText.textContent = "AI Simulated Engine";
    engineText.parentElement.className = "active-engine-badge";
  }
}

// Bind UI actions, buttons and listeners
function bindUIEvents() {
  // Navigation / Logo
  document.getElementById('header-logo-trigger').addEventListener('click', () => {
    switchView('landing');
  });

  // Settings Modal Open/Close
  const settingsModal = document.getElementById('modal-settings');
  document.getElementById('btn-show-settings').addEventListener('click', () => {
    settingsModal.classList.remove('hide');
    settingsModal.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => {
    settingsModal.classList.add('hide');
    settingsModal.setAttribute('aria-hidden', 'true');
  });

  // Settings API key Toggle input visibility
  document.getElementById('settings-radio-simulated').addEventListener('change', () => {
    document.getElementById('api-key-input-container').classList.add('hide');
  });
  document.getElementById('settings-radio-gemini').addEventListener('change', () => {
    document.getElementById('api-key-input-container').classList.remove('hide');
  });

  // Toggle API key visibility inside field
  document.getElementById('btn-toggle-key-visibility').addEventListener('click', () => {
    const keyInput = document.getElementById('input-api-key');
    const eyeIcon = document.getElementById('btn-toggle-key-visibility').querySelector('i');
    if (keyInput.type === 'password') {
      keyInput.type = 'text';
      eyeIcon.className = "fa-solid fa-eye-slash";
    } else {
      keyInput.type = 'password';
      eyeIcon.className = "fa-solid fa-eye";
    }
  });

  // Save Settings actions
  document.getElementById('btn-save-settings').addEventListener('click', () => {
    const selectedMode = document.querySelector('input[name="ai-engine-mode"]:checked').value;
    const apiKey = document.getElementById('input-api-key').value.trim();
    
    if (selectedMode === 'gemini' && !apiKey) {
      alert("Please enter a valid Gemini API Key to enable live calls!");
      return;
    }
    
    state.aiMode = selectedMode;
    state.apiKey = apiKey;
    
    localStorage.setItem('neuropath_ai_mode', selectedMode);
    localStorage.setItem('neuropath_api_key', apiKey);
    
    renderAppModeIndicator();
    settingsModal.classList.add('hide');
    settingsModal.setAttribute('aria-hidden', 'true');
  });

  // Custom roadmap generation click
  document.getElementById('btn-generate-roadmap').addEventListener('click', () => {
    const input = document.getElementById('input-custom-roadmap');
    const topic = input.value.trim();
    if (!topic) {
      alert("Please specify what technology or role you want to learn today!");
      return;
    }
    triggerRoadmapGeneration(topic);
  });
  // Enter key trigger
  document.getElementById('input-custom-roadmap').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const topic = e.target.value.trim();
      if (topic) triggerRoadmapGeneration(topic);
    }
  });

  // Curated presets click
  document.querySelectorAll('.track-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const trackId = btn.getAttribute('data-track');
      let trackTitle = trackId === 'frontend-dev' ? "Frontend Web Developer" : "Python & Machine Learning Foundations";
      triggerRoadmapGeneration(trackTitle, trackId);
    });
  });

  // Back Navigation
  document.getElementById('btn-back-to-landing').addEventListener('click', () => {
    switchView('landing');
  });
  document.getElementById('btn-back-to-roadmap').addEventListener('click', () => {
    switchView('roadmap');
  });

  // Study view trigger
  document.getElementById('btn-start-learning').addEventListener('click', () => {
    if (!state.activeNode) return;
    renderStudyView();
  });

  // Ready for quiz trigger
  document.getElementById('btn-trigger-quiz').addEventListener('click', () => {
    if (!state.activeNode) return;
    initiateQuiz();
  });

  // Options selections inside Quiz
  document.getElementById('quiz-options-container').addEventListener('click', (e) => {
    const optionCard = e.target.closest('.quiz-option-item');
    if (!optionCard) return;
    
    // Clear selections
    document.querySelectorAll('.quiz-option-item').forEach(item => item.classList.remove('selected'));
    
    // Select clicked
    optionCard.classList.add('selected');
    document.getElementById('btn-submit-answer').disabled = false;
  });

  // Submit Answer in Quiz
  document.getElementById('btn-submit-answer').addEventListener('click', () => {
    submitActiveAnswer();
  });

  // Results View Continue
  document.getElementById('btn-results-continue').addEventListener('click', () => {
    switchView('roadmap');
    renderRoadmapTree();
  });
}

// ----------------------------------------------------
// AI Console Drawer Animation
// ----------------------------------------------------
function showTerminalOverlay(promptTopic, callback) {
  const terminal = document.getElementById('ai-terminal-drawer');
  const consoleOutput = document.getElementById('terminal-output-lines');
  
  consoleOutput.innerHTML = '';
  terminal.classList.remove('hide');
  
  const consoleLines = [
    { text: `> Connecting with NeuroPath Neural Engine [Mode: ${state.aiMode}]...`, type: 'primary' },
    { text: `> Running context ingestion wrapper for query: "${promptTopic}"`, type: 'primary' },
    { text: `> Analysing pedagogical structures and curriculum dependencies...`, type: 'primary' },
    { text: `> Synthesizing lessons arrays and evaluation criteria metadata...`, type: 'primary' },
    { text: `> Compiling structured node layout mapping definitions...`, type: 'success' },
    { text: `> Adaptive roadmap calculation completed. Injecting visual graph.`, type: 'success' }
  ];

  let currentLineIdx = 0;
  
  function printNextLine() {
    if (currentLineIdx < consoleLines.length) {
      const lineData = consoleLines[currentLineIdx];
      const p = document.createElement('p');
      p.className = `console-line ${lineData.type === 'success' ? 'success-line' : ''}`;
      p.textContent = lineData.text;
      consoleOutput.appendChild(p);
      
      // Auto scroll console
      const body = document.getElementById('terminal-body-console');
      body.scrollTop = body.scrollHeight;
      
      currentLineIdx++;
      setTimeout(printNextLine, 350);
    } else {
      setTimeout(() => {
        terminal.classList.add('hide');
        callback();
      }, 500);
    }
  }
  
  setTimeout(printNextLine, 200);
}

// AI Console for Revision insertion
function showTerminalRevisionOverlay(failedList, callback) {
  const terminal = document.getElementById('ai-terminal-drawer');
  const consoleOutput = document.getElementById('terminal-output-lines');
  
  consoleOutput.innerHTML = '';
  terminal.classList.remove('hide');
  
  const consoleLines = [
    { text: `> Initializing knowledge gap analysis engine...`, type: 'primary' },
    { text: `> Checking evaluation vectors against test results...`, type: 'primary' },
    { text: `> Detected knowledge failure points in: [${failedList.join(', ')}]`, type: 'warn' },
    { text: `> Triggering AI Adaptive Curriculum Shifter...`, type: 'warn' },
    { text: `> Inserting targeted revision nodes to reinforce missed subtopics...`, type: 'primary' },
    { text: `> Rerouting roadmap links. Next core milestones blocked.`, type: 'success' }
  ];

  let currentLineIdx = 0;
  
  function printNextLine() {
    if (currentLineIdx < consoleLines.length) {
      const lineData = consoleLines[currentLineIdx];
      const p = document.createElement('p');
      p.className = `console-line ${lineData.type === 'success' ? 'success-line' : lineData.type === 'warn' ? 'warn-line' : ''}`;
      p.textContent = lineData.text;
      consoleOutput.appendChild(p);
      
      const body = document.getElementById('terminal-body-console');
      body.scrollTop = body.scrollHeight;
      
      currentLineIdx++;
      setTimeout(printNextLine, 400);
    } else {
      setTimeout(() => {
        terminal.classList.add('hide');
        callback();
      }, 600);
    }
  }
  
  setTimeout(printNextLine, 100);
}

// ----------------------------------------------------
// Core Generation Orchestration
// ----------------------------------------------------
async function triggerRoadmapGeneration(topicTitle, presetId = '') {
  // Show Loading
  const btn = document.getElementById('btn-generate-roadmap');
  btn.disabled = true;
  btn.querySelector('span').textContent = "Synthesizing...";
  
  try {
    // Generate AI Roadmap
    const data = await AIService.generateRoadmap(topicTitle, state.aiMode, state.apiKey);
    
    // Animate console terminal
    showTerminalOverlay(topicTitle, () => {
      // Save data
      state.activeRoadmap = data;
      state.activeRevisions = {};
      state.activeNode = null;
      
      // Initialize node progress states
      state.nodeProgress = {};
      data.topics.forEach((t, idx) => {
        state.nodeProgress[t.id] = (idx === 0) ? 'unlocked' : 'locked';
      });

      // Update sidebar metadata
      document.getElementById('sidebar-roadmap-title').textContent = data.title;
      document.getElementById('sidebar-roadmap-desc').textContent = data.description;
      updateOverallProgress();

      // Show details empty card
      document.getElementById('details-empty-state').classList.remove('hide');
      document.getElementById('details-active-state').classList.add('hide');
      
      // Switch view & render SVG tree graph
      switchView('roadmap');
      renderRoadmapTree();
    });
    
  } catch (error) {
    console.error(error);
    alert("Roadmap generation failed. Please try again.");
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = "Generate Path";
  }
}

// Re-computes progress percents
function updateOverallProgress() {
  if (!state.activeRoadmap) return;
  
  const totalTopics = state.activeRoadmap.topics.length;
  const completedCount = state.activeRoadmap.topics.filter(t => state.nodeProgress[t.id] === 'completed').length;
  
  const percentage = Math.round((completedCount / totalTopics) * 100);
  document.getElementById('roadmap-progress-indicator').style.width = percentage + '%';
  document.getElementById('roadmap-progress-percentage').textContent = `Progress: ${percentage}%`;
}

// ----------------------------------------------------
// Visual Graph / SVG Nodes Renderer
// ----------------------------------------------------
function renderRoadmapTree() {
  const canvas = document.getElementById('roadmap-nodes-container');
  const svg = document.getElementById('roadmap-svg-connections');
  
  // Clear canvases
  canvas.innerHTML = '';
  svg.innerHTML = '';
  
  if (!state.activeRoadmap) return;

  // Flatten active nodes including active revision blocks
  const renderList = [];
  state.activeRoadmap.topics.forEach(t => {
    renderList.push({
      id: t.id,
      title: t.title,
      type: 'core',
      status: state.nodeProgress[t.id],
      rawNode: t
    });
    
    // Check if there is an active revision node immediately after this core node
    if (state.activeRevisions[t.id]) {
      const rev = state.activeRevisions[t.id];
      renderList.push({
        id: rev.id,
        title: rev.title,
        type: 'revision',
        status: state.nodeProgress[rev.id],
        rawNode: rev
      });
    }
  });

  // Calculate sizes and margins
  const viewportWidth = document.getElementById('roadmap-tree-viewport').clientWidth;
  const centerX = viewportWidth > 0 ? viewportWidth / 2 : 250;
  const startY = 60;
  const stepY = 150;
  
  // Update canvas height dynamically based on nodes count
  const totalHeight = startY + (renderList.length * stepY) + 50;
  canvas.style.height = totalHeight + 'px';
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', totalHeight + 'px');

  // Compute node coordinates
  const plottedCoordinates = [];
  
  renderList.forEach((n, idx) => {
    let x, y;
    y = startY + (idx * stepY);
    
    if (n.type === 'core') {
      // Serpentine winding offset coordinate layout
      if (idx % 2 === 0) {
        x = centerX - 60;
      } else {
        x = centerX + 60;
      }
    } else {
      // Branching revision offsets: positioned on the opposite side of parent
      const parentCoord = plottedCoordinates[idx - 1];
      if (parentCoord.x < centerX) {
        x = centerX + 90;
      } else {
        x = centerX - 90;
      }
    }
    
    plottedCoordinates.push({ id: n.id, x, y, node: n });
  });

  // Render SVG connections links
  for (let i = 0; i < plottedCoordinates.length - 1; i++) {
    const c1 = plottedCoordinates[i];
    const c2 = plottedCoordinates[i + 1];
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    
    // Draw smooth quadratic bezier curve
    const xMid = (c1.x + c2.x) / 2;
    const yMid = (c1.y + c2.y) / 2;
    const dStr = `M ${c1.x} ${c1.y} Q ${xMid} ${c1.y} ${xMid} ${yMid} T ${c2.x} ${c2.y}`;
    
    path.setAttribute('d', dStr);
    
    // Determine path link line colors
    let lineClass = 'connection-line';
    if (c2.node.status === 'completed') {
      lineClass += ' completed';
    } else if (c2.node.status === 'revision') {
      lineClass += ' revision';
    } else if (c2.node.status === 'unlocked') {
      lineClass += ' unlocked';
    } else {
      lineClass += ' locked';
    }
    
    path.setAttribute('class', lineClass);
    svg.appendChild(path);
  }

  // Draw node elements to canvas
  plottedCoordinates.forEach((c) => {
    const div = document.createElement('div');
    div.className = `roadmap-node ${c.node.status}`;
    div.id = `node-element-${c.node.id}`;
    div.style.left = `${c.x - 35}px`; // center node (size = 70px)
    div.style.top = `${c.y - 35}px`;
    
    // Active highlight outline
    if (state.activeNode && state.activeNode.id === c.node.id) {
      div.classList.add('active-selected');
    }

    // Node icon select
    let iconClass = 'fa-solid ';
    if (c.node.type === 'revision') {
      iconClass += 'fa-triangle-exclamation';
    } else {
      if (c.node.status === 'completed') {
        iconClass += 'fa-circle-check';
      } else if (c.node.status === 'locked') {
        iconClass += 'fa-lock';
      } else {
        iconClass += 'fa-graduation-cap';
      }
    }

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'node-icon-wrapper';
    iconWrapper.innerHTML = `<i class="${iconClass}"></i>`;
    div.appendChild(iconWrapper);

    // Label underneath
    const label = document.createElement('span');
    label.className = 'node-label';
    label.textContent = c.node.title;
    div.appendChild(label);

    // Click handler to select node
    div.addEventListener('click', () => {
      selectRoadmapNode(c.node);
    });

    canvas.appendChild(div);
  });
}

// Sets the active clicked node and fills sidebar
function selectRoadmapNode(nodeObj) {
  // Update highlights
  document.querySelectorAll('.roadmap-node').forEach(n => n.classList.remove('active-selected'));
  const activeEl = document.getElementById(`node-element-${nodeObj.id}`);
  if (activeEl) activeEl.classList.add('active-selected');

  state.activeNode = nodeObj;
  
  // Display active sidebar card
  document.getElementById('details-empty-state').classList.add('hide');
  const details = document.getElementById('details-active-state');
  details.classList.remove('hide');

  // Fill data
  document.getElementById('details-node-title').textContent = nodeObj.title;
  
  let descText = "";
  let badgeText = "";
  if (nodeObj.type === 'revision') {
    badgeText = "AI Revision Node";
    descText = "Targeted review module created dynamically to reinforce missed topics.";
  } else {
    // find index in roadmap topics
    const idx = state.activeRoadmap.topics.findIndex(t => t.id === nodeObj.id);
    badgeText = `Milestone ${idx + 1}`;
    descText = nodeObj.rawNode.description;
  }
  
  document.getElementById('details-node-badge').textContent = badgeText;
  document.getElementById('details-node-status').textContent = nodeObj.status;
  document.getElementById('details-node-status').className = `node-status-tag ${nodeObj.status}`;
  document.getElementById('details-node-desc').textContent = descText;

  // Render Subtopics syllabus
  const sublist = document.getElementById('details-subtopics-list');
  sublist.innerHTML = '';
  
  if (nodeObj.type === 'revision') {
    // Revision subtopics
    nodeObj.rawNode.questions.forEach(q => {
      const li = document.createElement('li');
      li.className = 'weak';
      li.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>Reinforce: ${q.subtopic}</span>`;
      sublist.appendChild(li);
    });
  } else {
    // Core subtopics
    nodeObj.rawNode.subtopics.forEach(sub => {
      const li = document.createElement('li');
      const isWeak = isSubtopicWeak(nodeObj.id, sub);
      if (isWeak) {
        li.className = 'weak';
        li.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>${sub} (Needs review)</span>`;
      } else {
        li.className = '';
        li.innerHTML = `<i class="fa-solid fa-circle-notch"></i> <span>${sub}</span>`;
      }
      sublist.appendChild(li);
    });
  }

  // Adjust Actions buttons based on locked states
  const startBtn = document.getElementById('btn-start-learning');
  const testBtn = document.getElementById('btn-start-assessment');

  if (nodeObj.status === 'locked') {
    startBtn.disabled = true;
    testBtn.disabled = true;
  } else if (nodeObj.status === 'completed') {
    startBtn.disabled = false;
    testBtn.disabled = true; // completed already
  } else {
    // Unlocked or revision
    startBtn.disabled = false;
    testBtn.disabled = false;
  }
}

// Helpers checking weak subtopics
function isSubtopicWeak(topicId, subName) {
  // If there is an active revision node immediately following, we look up if this subName is inside
  const rev = state.activeRevisions[topicId];
  if (!rev) return false;
  return rev.rawNode.questions.some(q => q.subtopic === subName);
}

// ----------------------------------------------------
// Course Study Viewer
// ----------------------------------------------------
function renderStudyView() {
  switchView('study');
  
  const node = state.activeNode;
  document.getElementById('study-topic-title').textContent = node.title;
  
  const body = document.getElementById('study-article-content');
  
  // Convert simple markdown strings to HTML tags
  const rawContent = node.rawNode.content || node.rawNode.revisionContent.content;
  body.innerHTML = parseMarkdownToHTML(rawContent);

  // If node is already completed, hide ready for test trigger
  const triggerBtn = document.getElementById('btn-trigger-quiz');
  if (node.status === 'completed') {
    triggerBtn.classList.add('hide');
  } else {
    triggerBtn.classList.remove('hide');
  }
}

// Basic markdown Parser for curriculum files
function parseMarkdownToHTML(mdText) {
  if (!mdText) return '';
  let html = mdText;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
  
  // Code snippets blocks
  html = html.replace(/```javascript([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/```html([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/```python([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Inline code ticks
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // List blocks
  html = html.replace(/^\s*-\s*(.*$)/gim, '<li>$1</li>');
  html = html.replace(/^\s*\d+\.\s*(.*$)/gim, '<li>$1</li>');
  
  // Wrap list items
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');
  // Clean duplicate wraps
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  
  // Paragraph wraps (non-headers/lists/code blocks)
  html = html.split('\n\n').map(p => {
    if (p.trim().startsWith('<h') || p.trim().startsWith('<pre') || p.trim().startsWith('<ul')) {
      return p;
    }
    return `<p>${p}</p>`;
  }).join('\n');

  return html;
}

// ----------------------------------------------------
// Quiz / Assessment System
// ----------------------------------------------------
function initiateQuiz() {
  const node = state.activeNode;
  const questions = node.rawNode.questions || node.rawNode.revisionContent.questions;
  
  state.activeQuiz = {
    topicId: node.id,
    questions: shuffleArray([...questions]),
    currentIdx: 0,
    answers: [],
    seconds: 0,
    timerId: null
  };

  switchView('quiz');
  renderQuizQuestion();
  startQuizTimer();
}

// Helper shuffles arrays randomly
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Starts the seconds timer tick
function startQuizTimer() {
  const display = document.getElementById('timer-sec');
  state.activeQuiz.seconds = 0;
  display.textContent = "00";
  
  state.activeQuiz.timerId = setInterval(() => {
    state.activeQuiz.seconds++;
    const s = state.activeQuiz.seconds;
    display.textContent = s < 10 ? '0' + s : s;
  }, 1000);
}

// Renders the active question
function renderQuizQuestion() {
  const quiz = state.activeQuiz;
  const q = quiz.questions[quiz.currentIdx];
  
  // Counter
  document.getElementById('quiz-question-counter').textContent = `Question ${quiz.currentIdx + 1} of ${quiz.questions.length}`;
  
  // Label name
  document.getElementById('quiz-topic-name').textContent = state.activeNode.title;
  
  // Question text
  document.getElementById('quiz-question-text').textContent = q.question;
  
  // Render options list
  const container = document.getElementById('quiz-options-container');
  container.innerHTML = '';
  
  q.options.forEach((opt, idx) => {
    const div = document.createElement('button');
    div.className = 'quiz-option-item';
    div.setAttribute('data-idx', idx);
    div.innerHTML = `
      <div class="quiz-checkbox"></div>
      <span class="option-text">${opt}</span>
    `;
    container.appendChild(div);
  });
  
  document.getElementById('btn-submit-answer').disabled = true;
}

// Check correctness and move to next / results
function submitActiveAnswer() {
  const quiz = state.activeQuiz;
  const q = quiz.questions[quiz.currentIdx];
  
  const selectedBtn = document.querySelector('.quiz-option-item.selected');
  if (!selectedBtn) return;
  
  const selectedIdx = parseInt(selectedBtn.getAttribute('data-idx'));
  const isCorrect = (selectedIdx === q.answer);
  
  // Log answer metrics
  quiz.answers.push({
    questionId: q.id,
    questionText: q.question,
    selectedIdx,
    correctIdx: q.answer,
    isCorrect,
    subtopic: q.subtopic,
    explanation: q.explanation
  });

  quiz.currentIdx++;
  
  if (quiz.currentIdx < quiz.questions.length) {
    // Next question
    renderQuizQuestion();
  } else {
    // Terminate timer and calculate results
    clearInterval(quiz.timerId);
    processEvaluationResults();
  }
}

// ----------------------------------------------------
// Results & Adaptive Engine Shifts
// ----------------------------------------------------
async function processEvaluationResults() {
  const quiz = state.activeQuiz;
  const total = quiz.questions.length;
  const correctCount = quiz.answers.filter(a => a.isCorrect).length;
  const scorePercent = Math.round((correctCount / total) * 100);
  
  // Render score details
  document.getElementById('results-score-text').textContent = `${scorePercent}%`;
  const dial = document.getElementById('results-score-dial');
  
  if (scorePercent === 100) {
    dial.className = "results-score-circle pass";
    document.getElementById('results-headline').textContent = "Milestone Mastered!";
    document.getElementById('results-summary-statement').textContent = "Perfect score! You showed absolute clarity on all subtopic criteria.";
    document.getElementById('results-remedy-card').classList.add('hide');
  } else {
    dial.className = "results-score-circle"; // red/amber warnings glow
    document.getElementById('results-headline').textContent = "Curriculum Review Required";
    document.getElementById('results-summary-statement').textContent = "Excellent effort, but some specific subtopics require adjustment shifts.";
    document.getElementById('results-remedy-card').classList.remove('hide');
  }

  // Draw performance rows list
  const perfContainer = document.getElementById('results-performance-container');
  perfContainer.innerHTML = '';
  
  quiz.answers.forEach(ans => {
    const card = document.createElement('div');
    card.className = 'performance-row-card';
    card.innerHTML = `
      <div class="performance-meta">
        <span class="perf-title">${ans.subtopic}</span>
        <span class="perf-detail">${ans.isCorrect ? 'Correct Answer' : ans.explanation}</span>
      </div>
      <span class="performance-tag ${ans.isCorrect ? 'correct' : 'incorrect'}">
        ${ans.isCorrect ? 'Mastered' : 'Needs Review'}
      </span>
    `;
    perfContainer.appendChild(card);
  });

  switchView('results');

  // Trigger Adaptive changes
  const activeNode = state.activeNode;
  const failedAnswers = quiz.answers.filter(a => !a.isCorrect);

  if (scorePercent === 100) {
    // PASSING MODULE
    if (activeNode.type === 'revision') {
      // If it is a revision node passing, we delete the revision block from our state!
      const parentTopicId = activeNode.id.replace('rev-', '');
      delete state.activeRevisions[parentTopicId];
      
      // Update parent status to completed
      state.nodeProgress[parentTopicId] = 'completed';
      
      // Unlock the next core node
      unlockNextCoreNode(parentTopicId);
    } else {
      // Core node passing
      state.nodeProgress[activeNode.id] = 'completed';
      unlockNextCoreNode(activeNode.id);
    }
    updateOverallProgress();
  } else {
    // FAILING OR PARTIAL PASS MODULE -> Trigger Adaptive adjustments
    const failedList = [...new Set(failedAnswers.map(a => a.subtopic))];
    
    // Switch cursor state to loading
    document.getElementById('btn-results-continue').disabled = true;
    
    // Get target lists
    let targetCoreId = activeNode.type === 'revision' ? activeNode.id.replace('rev-', '') : activeNode.id;
    let targetCoreNode = state.activeRoadmap.topics.find(t => t.id === targetCoreId);
    
    // Run AI gap analysis (fetching custom markdown notes and sub-questions)
    try {
      const remedy = await AIService.analyzeGap(
        targetCoreNode.title,
        targetCoreNode.subtopics,
        quiz.answers,
        state.aiMode,
        state.apiKey
      );

      // Slide open the terminal overlay to animate the roadmap recalculation
      showTerminalRevisionOverlay(failedList, () => {
        // Construct the revision node payload
        const revNode = {
          id: `rev-${targetCoreId}`,
          title: `Revision: ${targetCoreNode.title}`,
          type: 'revision',
          rawNode: remedy.revisionContent
        };
        
        // Append revision node block to active state
        state.activeRevisions[targetCoreId] = revNode;
        state.nodeProgress[revNode.id] = 'revision';
        
        // Parent core node transitions to completed internally (as it was studied)
        state.nodeProgress[targetCoreId] = 'completed';
        
        // Keep next core nodes locked, blocked by this revision node
        blockNextCoreNodes(targetCoreId);
        
        document.getElementById('btn-results-continue').disabled = false;
      });
      
    } catch (e) {
      console.error(e);
      document.getElementById('btn-results-continue').disabled = false;
    }
  }
}

// Unlocks the next core node sequentially
function unlockNextCoreNode(currentCoreId) {
  const topics = state.activeRoadmap.topics;
  const idx = topics.findIndex(t => t.id === currentCoreId);
  if (idx !== -1 && idx < topics.length - 1) {
    const nextTopic = topics[idx + 1];
    state.nodeProgress[nextTopic.id] = 'unlocked';
  }
}

// Forces next core nodes to remain locked
function blockNextCoreNodes(currentCoreId) {
  const topics = state.activeRoadmap.topics;
  const idx = topics.findIndex(t => t.id === currentCoreId);
  if (idx !== -1) {
    for (let i = idx + 1; i < topics.length; i++) {
      state.nodeProgress[topics[i].id] = 'locked';
    }
  }
}
