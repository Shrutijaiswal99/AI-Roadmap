// AI Layer Service - Handles Simulated Mode and live Gemini API calls
const AIService = {
  
  // Generates a complete learning roadmap path
  async generateRoadmap(topicQuery, mode, apiKey) {
    if (mode === 'gemini' && apiKey) {
      return await this._generateGeminiRoadmap(topicQuery, apiKey);
    } else {
      return await this._generateSimulatedRoadmap(topicQuery);
    }
  },

  // Analyzes incorrect answers to identify specific knowledge gaps
  async analyzeGap(topic, subtopics, answers, mode, apiKey) {
    // answers is an array: [{ questionId, subtopic, isCorrect, explanation }]
    const failedSubtopics = [...new Set(answers.filter(a => !a.isCorrect).map(a => a.subtopic))];
    const passedSubtopics = subtopics.filter(s => !failedSubtopics.includes(s));

    if (mode === 'gemini' && apiKey && failedSubtopics.length > 0) {
      return await this._analyzeGeminiGap(topic, failedSubtopics, passedSubtopics, apiKey);
    } else {
      return this._analyzeSimulatedGap(topic, failedSubtopics, passedSubtopics);
    }
  },

  // INTERNAL: Simulated Roadmap Generation
  _generateSimulatedRoadmap(topicQuery) {
    return new Promise((resolve) => {
      // Simulate network delay
      setTimeout(() => {
        const query = topicQuery.toLowerCase().trim();
        
        // Match preset baselines
        if (query.includes('front') || query.includes('html') || query.includes('css') || query.includes('js') || query.includes('web')) {
          resolve(PresetRoadmaps['frontend-dev']);
          return;
        }
        if (query.includes('python') || query.includes('ml') || query.includes('machine') || query.includes('learn') || query.includes('data')) {
          resolve(PresetRoadmaps['python-ml']);
          return;
        }

        // Fallback: Dynamically fabricate a custom roadmap for the user's custom prompt!
        resolve(this._fabricateCustomRoadmap(topicQuery));
      }, 1500);
    });
  },

  // Dynamically fabricates a high-quality mock roadmap if user enters a random search term
  _fabricateCustomRoadmap(topic) {
    const formattedTitle = topic.charAt(0).toUpperCase() + topic.slice(1);
    return {
      title: formattedTitle,
      description: `Tailored curriculum to master the core principles and workflows of ${formattedTitle}.`,
      difficulty: "Intermediate",
      duration: "8 Weeks",
      topics: [
        {
          id: "custom-topic-1",
          title: `Foundations of ${formattedTitle}`,
          description: `Grasp the essential building blocks, tools, and environments of ${formattedTitle}.`,
          subtopics: ["Core Architecture", "Environment Configuration", "Syntax & Standards"],
          content: `### Foundations of ${formattedTitle}
Welcome to your adaptive guide. To succeed in **${formattedTitle}**, you must first lock down the operational core.

#### 1. Core Architecture
Understanding how execution channels coordinate and compile commands allows you to troubleshoot configuration conflicts. Focus on the engine boundaries and compile flows.

#### 2. Environment Configuration
Setting up local workspaces, variables paths, and dependency packages correctly prevents initialization failures. Always employ compartmentalized project dependencies (e.g. virtualenvs or container instances).

#### 3. Syntax & Standards
Consistently write code matching style guidelines. Adopt structural layouts that enhance maintainability and reduce refactoring friction.`,
          questions: [
            {
              id: "cq_1_1",
              question: `Which configuration pattern is best practice when initializing a modern ${formattedTitle} workspace?`,
              options: [
                "Install all dependencies globally to share packages across projects.",
                "Isolate project dependencies using local virtualization or container structures.",
                "Avoid using dependency managers and manually download source folders.",
                "Run configurations exclusively with root administration rights."
              ],
              answer: 1,
              subtopic: "Environment Configuration",
              explanation: "Dependency isolation prevents version conflicts between projects and makes builds reproducible."
            },
            {
              id: "cq_1_2",
              question: `What is the primary benefit of adhering strictly to standard syntax standards in ${formattedTitle}?`,
              options: [
                "It makes the compiled code execute twice as fast.",
                "It ensures code readability, linting correctness, and ease of collaborative reviews.",
                "It automatically encrypts the application during build steps.",
                "It eliminates the need for unit testing suites."
              ],
              answer: 1,
              subtopic: "Syntax & Standards",
              explanation: "Coding standards improve collaborative speed and reduce codebase technical debt."
            },
            {
              id: "cq_1_3",
              question: `How does understanding the core architecture of ${formattedTitle} prevent runtime bottlenecks?`,
              options: [
                "It helps identify where threads block, allowing you to design efficient execution channels.",
                "It automatically expands server hardware resources.",
                "It prevents memory allocations from writing data to RAM blocks.",
                "It bypasses standard security check steps."
              ],
              answer: 0,
              subtopic: "Core Architecture",
              explanation: "Grasping execution paths lets you map performance boundaries and prevent deadlock blocks."
            }
          ]
        },
        {
          id: "custom-topic-2",
          title: `Advanced ${formattedTitle} Practices`,
          description: "Explore optimization boundaries, error logging, and scaling models.",
          subtopics: ["Performance Optimization", "Exception Handling", "Integration Pipelines"],
          content: `### Advanced ${formattedTitle} Applications
Once core pathways compile, you must study how to optimize speed and handle boundary exceptions.

#### 1. Performance Optimization
Identify operational limits. Streamline asset loaders, remove dead variables, and cache heavy computation nodes.

#### 2. Exception Handling
Implement robust code loops using explicit guard blocks. Log failures using detailed trackers rather than discarding stack details.

#### 3. Integration Pipelines
Automate testing blocks and compile checks inside CI/CD chains to ensure standard builds run correctly before deployment.`,
          questions: [
            {
              id: "cq_2_1",
              question: "How should computational overhead be managed when scale load starts to spike?",
              options: [
                "Add infinite loops to hold variable calculations in storage.",
                "Employ memoization or caching blocks to reuse pre-calculated values.",
                "Disable exceptions handling modules to free processor cycles.",
                "Recompile the program as a shell script."
              ],
              answer: 1,
              subtopic: "Performance Optimization",
              explanation: "Caching resolves redundant processing, decreasing system load on scaling boundaries."
            },
            {
              id: "cq_2_2",
              question: "What is a standard best practice when designing catch/rescue exception handlers?",
              options: [
                "Discard the error silently so the UI never displays warning signs.",
                "Log complete stack trace contexts and recover gracefully where possible.",
                "Forcibly restart the hosting device on any error event.",
                "Write files directly to disk without verifying permission statuses."
              ],
              answer: 1,
              subtopic: "Exception Handling",
              explanation: "Proper logging provides debug paths, and graceful recovery ensures program continuity."
            },
            {
              id: "cq_2_3",
              question: "What is the primary role of Integration Pipelines (CI/CD) in production releases?",
              options: [
                "To optimize styling code sizes dynamically.",
                "To automate compile checks, verify unit tests, and validate build files.",
                "To encrypt communication channels against hackers.",
                "To host client database tables."
              ],
              answer: 1,
              subtopic: "Integration Pipelines",
              explanation: "Integration pipelines run automated tests to catch bugs before code reaches production environments."
            }
          ]
        }
      ]
    };
  },

  // INTERNAL: Simulated Gap analysis
  _analyzeSimulatedGap(topic, failedSubtopics, passedSubtopics) {
    if (failedSubtopics.length === 0) {
      return {
        statement: `Excellent work! You demonstrated complete mastery over all subtopics within "${topic}". The next milestone is unlocked.`,
        revisionContent: null
      };
    }

    const subtopicsText = failedSubtopics.join(', ');
    return {
      statement: `AI analysis completed. We detected gaps in your understanding of: **${subtopicsText}**. Let's review these concepts.`,
      revisionContent: {
        title: `Reinforcement: ${topic}`,
        content: `### Targeted Revision: ${topic}
Our evaluation indicates you encountered difficulty with: ${subtopicsText}. Let's address these weak zones.

${failedSubtopics.map(sub => {
  if (sub === 'Box Model') {
    return `#### Deep Dive: Box Model
Remember, under \`box-sizing: border-box\`, the dimensions of borders and padding are calculated **inside** the specified width and height. If you specify \`width: 200px\`, the visual element is always exactly 200px wide, and the inner content area shrinks to accommodate borders and padding.`;
  }
  if (sub === 'Flexbox Axis') {
    return `#### Deep Dive: Flexbox Main vs Cross Axis
The main axis is determined by \`flex-direction\`.
- If \`flex-direction: row\` (default): Main axis is Horizontal; Cross axis is Vertical.
- If \`flex-direction: column\`: Main axis is Vertical; Cross axis is Horizontal.
Align items along the main axis using \`justify-content\`. Align items along the cross axis using \`align-items\`.`;
  }
  if (sub === 'Accessibility (ARIA)') {
    return `#### Deep Dive: Accessible Input-Label Associations
Screen readers rely on explicit links to read out forms. Always pair standard inputs with HTML labels:
\`\`\`html
<label for="username">Username:</label>
<input id="username" type="text" />
\`\`\`
Simply wrapping them inside a div is not enough for screen readers.`;
  }
  // Generic fallback explanation generator
  return `#### Concept Focus: ${sub}
Ensure you carefully review the core requirements of this subtopic. Check definitions, verify execution steps, and look at syntax guidelines. Let's make sure you isolate variables correctly and write test scenarios to verify this logic works.`;
}).join('\n\n')}`,
        // Fabricate a targeted retry quiz focusing strictly on the failed subtopics
        questions: failedSubtopics.map((sub, idx) => {
          return {
            id: `rq_${idx}`,
            question: `Targeted review: Which option describes the correct core principle of '${sub}'?`,
            options: [
              "It is a deprecated standard that shouldn't be used in production.",
              "It represents a foundational mechanism designed to solve specific scaling and layout problems.",
              "It is an styling filter used exclusively in old web browsers.",
              "It is an optimization rule that deletes logs dynamically."
            ],
            answer: 1,
            subtopic: sub,
            explanation: `Focusing on ${sub} ensures your build follows correct architectural patterns.`
          };
        })
      }
    };
  },

  // INTERNAL: Live Gemini API Roadmap Generation
  async _generateGeminiRoadmap(topicQuery, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const prompt = `You are an expert AI educator. Generate a structured adaptive learning syllabus/roadmap for the learning path: "${topicQuery}".
You MUST return a JSON object with the following schema:
{
  "title": "${topicQuery} Expert Path",
  "description": "A detailed syllabus summary",
  "difficulty": "Beginner | Intermediate | Advanced",
  "duration": "E.g. 10 Weeks",
  "topics": [
    {
      "id": "topic-unique-id-1",
      "title": "Clear Topic Title (e.g. Variables & Types)",
      "description": "Short summary",
      "subtopics": ["Subtopic Name A", "Subtopic Name B", "Subtopic Name C"],
      "content": "Comprehensive markdown study guide notes explaining these subtopics in detail, with headings, code snippets, and explanations.",
      "questions": [
        {
          "id": "q_1",
          "question": "A multiple choice question targeting Subtopic Name A?",
          "options": ["Option 0", "Option 1", "Option 2", "Option 3"],
          "answer": 0,
          "subtopic": "Subtopic Name A",
          "explanation": "Why Option 0 is correct."
        },
        {
          "id": "q_2",
          "question": "A multiple choice question targeting Subtopic Name B?",
          "options": ["Option 0", "Option 1", "Option 2", "Option 3"],
          "answer": 1,
          "subtopic": "Subtopic Name B",
          "explanation": "Why Option 1 is correct."
        },
        {
          "id": "q_3",
          "question": "A multiple choice question targeting Subtopic Name C?",
          "options": ["Option 0", "Option 1", "Option 2", "Option 3"],
          "answer": 2,
          "subtopic": "Subtopic Name C",
          "explanation": "Why Option 2 is correct."
        }
      ]
    }
  ]
}

Generate EXACTLY 3 topics. Each topic MUST have exactly 3 subtopics and exactly 3 multiple choice questions (one targeting each subtopic).
Output ONLY the raw JSON object inside JSON format. Do not write text outside the JSON.`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Gemini API responded with status ${response.status}`);
      }

      const resData = await response.json();
      const rawText = resData.candidates[0].content.parts[0].text;
      return JSON.parse(rawText);
    } catch (error) {
      console.error("Gemini Roadmap generation error:", error);
      alert("Gemini API Error. Falling back to Simulated AI Engine to keep the app working!");
      return this._generateSimulatedRoadmap(topicQuery);
    }
  },

  // INTERNAL: Live Gemini API Gap Analysis
  async _analyzeGeminiGap(topicTitle, failedSubtopics, passedSubtopics, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const prompt = `You are an AI teacher. A student has failed some subtopics during an evaluation on "${topicTitle}".
Passed subtopics: ${passedSubtopics.join(', ')}
Failed subtopics: ${failedSubtopics.join(', ')}

Provide a targeted adaptive revision package in JSON format matching this schema:
{
  "statement": "An encouraging statement highlighting their knowledge gaps (e.g. Detected weaknesses in X, Y. Let's reinforce them.)",
  "revisionContent": {
    "title": "Targeted Revision: ${topicTitle}",
    "content": "Detailed study guide notes in markdown explaining only the failed subtopics: ${failedSubtopics.join(', ')} with code snippets and helpful analogies.",
    "questions": [
      {
        "id": "rev_q_0",
        "question": "A multiple choice question targeting one of the failed subtopics?",
        "options": ["A", "B", "C", "D"],
        "answer": 0,
        "subtopic": "Failed Subtopic Name",
        "explanation": "Explanation text."
      }
    ]
  }
}

Generate EXACTLY one multiple choice question for each failed subtopic. Output ONLY raw JSON.`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Gemini API responded with status ${response.status}`);
      }

      const resData = await response.json();
      const rawText = resData.candidates[0].content.parts[0].text;
      return JSON.parse(rawText);
    } catch (error) {
      console.error("Gemini Gap Analysis error:", error);
      return this._analyzeSimulatedGap(topicTitle, failedSubtopics, passedSubtopics);
    }
  }

};
