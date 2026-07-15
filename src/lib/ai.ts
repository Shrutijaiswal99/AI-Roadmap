import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const hasApiKey = apiKey.trim() !== '';

// Initialize Gemini API if key is present
const genAI = hasApiKey ? new GoogleGenerativeAI(apiKey) : null;

// Preset data for simulated engine
const PRESETS: Record<string, any> = {
  frontend: {
    title: 'Frontend Web Developer',
    description: 'Master modern, responsive web development from semantic HTML markup to stateful framework components.',
    difficulty: 'Beginner to Intermediate',
    duration: '12 Weeks',
    topics: [
      {
        title: 'HTML & Semantic Markup',
        description: 'Learn how to structure content correctly, optimize for search engines (SEO), and ensure accessibility.',
        orderIndex: 0,
        subtopics: ['Semantic Elements', 'Accessibility (ARIA)', 'Forms & Validation', 'Metadata & SEO'],
        content: `HTML & Semantic Web Structures\nSemantic HTML elements clearly describe their meaning in a human- and machine-readable way. Instead of relying heavily on generic divs, semantic tags communicate the structure and purpose of content.`,
        questions: [
          {
            questionText: 'Which HTML5 tag is most appropriate for a self-contained blog post or news card?',
            options: ['<section>', '<div>', '<article>', '<aside>'],
            correctIndex: 2,
            subtopic: 'Semantic Elements',
            explanation: 'The <article> element represents a self-contained composition in a document, page, or site.',
          }
        ]
      }
    ]
  }
};

export async function generateRoadmap(topicQuery: string): Promise<{
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  topics: Array<{
    title: string;
    description: string;
    orderIndex: number;
    subtopics: string[];
    content: string;
    questions: Array<{
      questionText: string;
      options: string[];
      correctIndex: number;
      subtopic: string;
      explanation: string;
    }>;
  }>;
}> {
  if (hasApiKey && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `You are an expert curriculum designer. Generate a structured learning roadmap for the topic: "${topicQuery}".
Return the response strictly as a JSON object matching this schema:
{
  "title": "A short descriptive title for the roadmap",
  "description": "A high-level description of what the student will learn",
  "difficulty": "Beginner | Intermediate | Advanced",
  "duration": "e.g., 8 Weeks or 12 Weeks",
  "topics": [
    {
      "title": "Topic title",
      "description": "Short description of this topic milestone",
      "orderIndex": 0,
      "subtopics": ["Subtopic A", "Subtopic B", "Subtopic C"],
      "content": "A detailed study guide in plain text (at least 3-4 paragraphs, well structured with clear section labels, explaining key concepts of these subtopics). Do not use markdown symbols like #, ##, or ** for formatting - use plain text headings and paragraphs only.",
      "questions": [
        {
          "questionText": "A challenging multiple choice question testing these subtopics",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctIndex": 0, // 0-based index of correct option
          "subtopic": "Which specific subtopic this question maps to",
          "explanation": "Why this option is correct and others are not"
        }
      ]
    }
  ]
}

Generate exactly 3 sequential topics, each with exactly 3 multiple choice questions testing different subtopics. The content should be comprehensive. Do not use markdown formatting symbols such as #, ##, ###, or ** anywhere in the output - write in plain text only. Make sure your JSON output is valid and does not contain markdown backticks wrappers like \`\`\`json.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      });

      const responseText = result.response.text();
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Gemini live API error, falling back to simulated:', error);
      return runSimulatedRoadmap(topicQuery);
    }
  } else {
    return runSimulatedRoadmap(topicQuery);
  }
}

export async function generateRemediation(
  topicTitle: string,
  failedSubtopics: string[]
): Promise<{
  title: string;
  description: string;
  content: string;
}> {
  const subtopicsText = failedSubtopics.join(', ');
  if (hasApiKey && genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `A student just failed a quiz for the topic: "${topicTitle}".
They specifically struggled with the following subtopics: ${subtopicsText}.
Generate a personalized remedial study lesson to address these specific gaps.
Return the response strictly as a JSON object matching this schema:
{
  "title": "Remedial Path: Topic Name Remediation",
  "description": "Brief summary of what this remedial branch focuses on",
  "content": "A highly targeted, encouraging lesson in plain text explaining the concepts in detail, addressing common misconceptions about the failed subtopics: ${subtopicsText}. Do not use markdown symbols like #, ##, or ** for formatting - use plain text headings and paragraphs only."
}
Do not use markdown backticks wrappers around the JSON output, and do not use markdown formatting symbols such as #, ##, or ** anywhere in the content field.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      });

      const responseText = result.response.text();
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Gemini live API error for remediation, falling back to simulated:', error);
      return runSimulatedRemediation(topicTitle, failedSubtopics);
    }
  } else {
    return runSimulatedRemediation(topicTitle, failedSubtopics);
  }
}

// SIMULATED ROADMAP GENERATION
function runSimulatedRoadmap(topicQuery: string) {
  const query = topicQuery.toLowerCase().trim();
  const title = topicQuery.charAt(0).toUpperCase() + topicQuery.slice(1);

  // Return realistic mock roadmaps based on query
  return {
    title: `${title} Masterclass`,
    description: `A dynamically generated learning pathway targeting standard core competencies, practices, and advanced architectures in ${title}.`,
    difficulty: 'Intermediate',
    duration: '8 Weeks',
    topics: [
      {
        title: `Foundations of ${title}`,
        description: `Grasp the essential building blocks, workspace settings, and conventions of ${title}.`,
        orderIndex: 0,
        subtopics: ['Core Architecture', 'Environment Setup', 'Syntax Rules'],
        content: `Foundations of ${title}\n\nTo master ${title}, you must build an unshakeable operational foundation.\n\n1. Core Architecture\nUnderstanding how systems execute and allocate memory is crucial for scale. Pay close attention to compiler bounds and concurrency layers.\n\n2. Environment Setup\nIsolating dependencies via virtualization or container configurations ensures builds are deterministic and reproducible. Avoid global namespace pollution.\n\n3. Syntax Rules\nAdhering to community-standard styles reduces technical debt. Write clean, readable code and configure standard linter suites.`,
        questions: [
          {
            questionText: `Which pattern is a best practice when configuring a modern ${title} project workspace?`,
            options: [
              'Install all packages globally to conserve space.',
              'Isolate project dependencies using containers or local virtualization.',
              'Avoid package managers entirely and copy raw source code.',
              'Run execution steps exclusively as root administrator.',
            ],
            correctIndex: 1,
            subtopic: 'Environment Setup',
            explanation: 'Isolating dependencies keeps projects clean and avoids library version conflicts.',
          },
          {
            questionText: `What is the primary benefit of adhering to standard code syntax rules in ${title}?`,
            options: [
              'It speeds up runtime execution by 50%.',
              'It improves readability, making code maintenance and peer reviews easier.',
              'It renders unit testing packages redundant.',
              'It automatically obfuscates the built package.',
            ],
            correctIndex: 1,
            subtopic: 'Syntax Rules',
            explanation: 'Coding standards ensure consistent styles across team boundaries, speeding up review time.',
          },
          {
            questionText: `Which component of the ${title} architecture handles initial configuration parses?`,
            options: [
              'The Memory Garbage Collector',
              'The Parsing and Lexing Engine',
              'The Global Thread Scheduler',
              'The Production Bundler',
            ],
            correctIndex: 1,
            subtopic: 'Core Architecture',
            explanation: 'The parsing and lexing engine reads raw text instructions and compiles them into tokens.',
          },
        ],
      },
      {
        title: `Advanced ${title} Design Patterns`,
        description: 'Explore decoupled designs, state management, and optimized execution pipelines.',
        orderIndex: 1,
        subtopics: ['Design Patterns', 'Concurrency Control', 'Memory Optimizations'],
        content: `Advanced ${title} Architectures\n\nTransitioning from basic implementations to production-grade applications requires mastering professional design patterns.\n\n1. Design Patterns\nDecoupling components using factories or microservices prevents system rigidity. Keep interfaces slim and cohesive.\n\n2. Concurrency Control\nManaging shared resource access safely prevents deadlocks and data races. Use non-blocking abstractions like queues or semaphores.\n\n3. Memory Optimizations\nProfile systems to eliminate leaks. Use object pools, reuse buffers, and release objects once out of scope.`,
        questions: [
          {
            questionText: 'What is a common symptom of a memory leak in a long-running service?',
            options: [
              'Immediate program crash upon startup.',
              'Gradual increase in system memory usage leading to Out-Of-Memory termination.',
              'Sudden change in database schema names.',
              'Auto-encryption of incoming network requests.',
            ],
            correctIndex: 1,
            subtopic: 'Memory Optimizations',
            explanation: 'A memory leak fails to release allocated memory blocks, gradually consuming resources until the OS kills the process.',
          },
          {
            questionText: 'How is a data race best mitigated in a concurrent environment?',
            options: [
              'By running threads in sequential series only.',
              'By utilizing mutexes or read-write locks to gate shared variable writes.',
              'By doubling system CPU resources.',
              'By ignoring thread return codes.',
            ],
            correctIndex: 1,
            subtopic: 'Concurrency Control',
            explanation: 'Locks and mutexes ensure that only one thread can modify a shared address space at any given moment, preventing race conditions.',
          },
          {
            questionText: 'Which structural design pattern decouples an object creation request from its instantiation details?',
            options: [
              'The Factory Method Pattern',
              'The Observer Pattern',
              'The Iterator Pattern',
              'The Singleton Pattern',
            ],
            correctIndex: 0,
            subtopic: 'Design Patterns',
            explanation: 'The Factory Method pattern allows subclasses to defer instantiation decisions, decoupling client calls from raw constructor details.',
          },
        ],
      },
      {
        title: `Production Deployment of ${title}`,
        description: 'Scale systems using caching, load-balancing, and secure network gateways.',
        orderIndex: 2,
        subtopics: ['Load Balancing', 'Caching Strategies', 'Security Hardening'],
        content: `Production-Scale ${title}\n\nScaling systems globally requires hardening network ports and setting up responsive gateways.\n\n1. Load Balancing\nDistributing requests evenly prevents single points of overload. Deploy reverse proxies to route queries based on capacity.\n\n2. Caching Strategies\nReduce database hits by caching static configurations in memory. Define strict Time-To-Live (TTL) bounds to avoid stale state.\n\n3. Security Hardening\nAlways encrypt communication tunnels (TLS). Sanitize inputs to prevent injection queries, and enforce rate limits to protect endpoints.`,
        questions: [
          {
            questionText: 'What is the primary risk of using an infinite Cache Time-To-Live (TTL) bound?',
            options: [
              'The cache server will overheat.',
              'Users will get served stale or outdated database results.',
              'Static assets will compile slower.',
              'The cache will auto-format the database.',
            ],
            correctIndex: 1,
            subtopic: 'Caching Strategies',
            explanation: 'Without a TTL limit, changes in the source database will never propagate to the cache layer, resulting in stale data reads.',
          },
          {
            questionText: 'Which mechanism is highly effective against brute-force rate exhaustion attacks?',
            options: [
              'Database Schema Partitioning',
              'Rate Limiting Middelwares',
              'Increasing disk storage',
              'Static site pre-rendering',
            ],
            correctIndex: 1,
            subtopic: 'Security Hardening',
            explanation: 'Rate limiting restricts the volume of requests a client IP can trigger in a given window, protecting compute pipelines.',
          },
          {
            questionText: 'What algorithm does a basic Round-Robin load balancer employ?',
            options: [
              'Selects the node with the highest CPU capacity.',
              'Distributes incoming calls sequentially across the pool list in order.',
              'Routes all calls to a single database server.',
              'Randomly terminates slow client requests.',
            ],
            correctIndex: 1,
            subtopic: 'Load Balancing',
            explanation: 'Round-robin selects server nodes in a cyclical list sequence, distributing requests evenly under uniform load.',
          },
        ],
      },
    ],
  };
}

function runSimulatedRemediation(topicTitle: string, failedSubtopics: string[]) {
  const subtopicStr = failedSubtopics.join(', ');
  return {
    title: `Remedial Path: ${topicTitle} Reinforcement`,
    description: `Targeted conceptual bridge focusing on: ${subtopicStr}`,
    content: `Reinforcement Lesson: Bridging Gaps in ${topicTitle}

It looks like you encountered some difficulty on the quiz regarding the following areas: ${subtopicStr}. Let's review these concepts in a targeted way to clear up any confusion!

Deep Dive: Resolving Key Concepts

1. ${failedSubtopics[0] || 'Core Mechanics'}:
   - Remember that in a production-grade application, we must isolate side-effects. 
   - A common pitfall is over-coupling code, which causes modifications in one system to break adjacent systems. Focus on writing clean interfaces and validating boundaries.

${failedSubtopics[1] ? `2. ${failedSubtopics[1]}:
   - Ensure you are adhering strictly to modern standards.
   - Standardize setups across environments to eliminate the "works on my machine" class of bugs. Profile memory allocation regularly to detect resource leaks before they impact servers.
` : ''}

Core Misconceptions

"Global scope is harmless in dev": No, global scopes leak references, making test mockings difficult and introducing race conditions. Always scope your variables local to the execution context.
"Caching doesn't need expiration": Stale data triggers silent logical failures. Always establish a clear eviction mechanism (TTL) for cached memory blocks.

Review this guide carefully, and once ready, mark this node as completed to unlock the next major milestone in your learning path!`,
  };
}