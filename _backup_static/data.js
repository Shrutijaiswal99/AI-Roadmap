// Preset learning paths and questions database
const PresetRoadmaps = {
  "frontend-dev": {
    title: "Frontend Web Developer",
    description: "Master modern, responsive web development from semantic markup to stateful framework components.",
    difficulty: "Beginner to Intermediate",
    duration: "12 Weeks",
    topics: [
      {
        id: "html-semantics",
        title: "HTML & Semantic Markup",
        description: "Learn how to structure content correctly, optimize for search engines (SEO), and ensure accessibility.",
        subtopics: ["Semantic Elements", "Accessibility (ARIA)", "Forms & Validation", "Metadata & SEO", "Document Outline"],
        content: `### HTML & Semantic Web Structures
Semantic HTML elements clearly describe their meaning in a human- and machine-readable way. Instead of relying heavily on generic divs (\`<div>\`) and spans (\`<span>\`), semantic tags communicate the structure and purpose of content.

#### Why Semantic Markup Matters
1. **Accessibility (a11y)**: Screen readers use semantic outlines to navigate pages. Tags like \`<nav>\`, \`<main>\`, and \`<article>\` act as landmarks.
2. **SEO**: Search engine crawlers parse your document structure. Clear header tags (\`<h1>\` through \`<h6>\`) and semantic structures help crawlers index content correctly.
3. **Maintainability**: Clear, structured code is easier to read and maintain for teams.

#### Key Semantic Landmarks
- \`<header>\`: Container for introductory content or navigational links.
- \`<nav>\`: Set of navigation links.
- \`<main>\`: The dominant content of the \`<body>\`. Should only appear once per document.
- \`<article>\`: A self-contained composition (e.g., a blog post, interactive widget, or forum card).
- \`<section>\`: A thematic grouping of content, typically with a heading.
- \`<aside>\`: Content indirectly related to the main content (e.g., sidebars, callouts).
- \`<footer>\`: Footer for its nearest ancestor (e.g., copyright info, links).

#### Accessible Forms and Validation
Using semantic forms ensures users can enter details cleanly. Always link tags using \`<label for="inputId">\` to input elements with \`id="inputId"\`. Use HTML5 validators like \`required\`, \`minlength\`, and \`pattern\` to restrict data entries natively before running JavaScript validation.

#### ARIA (Accessible Rich Internet Applications)
When standard HTML elements are insufficient, use ARIA attributes like \`aria-label\`, \`aria-live="polite"\` (for dynamic contents), and roles (\`role="dialog"\`) to bridge accessibility gaps.`,
        questions: [
          {
            id: "q_html_1",
            question: "Which HTML5 tag is most appropriate for a self-contained blog post or news card that could be distributed independently?",
            options: ["<section>", "<div>", "<article>", "<aside>"],
            answer: 2, // <article>
            subtopic: "Semantic Elements",
            explanation: "The <article> element represents a self-contained composition in a document, page, application, or site, which is intended to be independently distributable or reusable."
          },
          {
            id: "q_html_2",
            question: "How should a label be correctly associated with a text input element for accessibility?",
            options: [
              "Wrap them in a generic div tag.",
              "Use the label's 'for' attribute matching the input's 'id' attribute.",
              "Set a placeholder attribute on the input field.",
              "Use class names 'label' and 'input' on both elements."
            ],
            answer: 1,
            subtopic: "Accessibility (ARIA)",
            explanation: "To associate a label with an input, use the label's 'for' attribute matching the input's 'id'. This makes it readable by screen readers and increases the clickable hit area."
          },
          {
            id: "q_html_3",
            question: "What is the purpose of native HTML5 form attributes like 'required', 'pattern', and 'type=\"email\"'?",
            options: [
              "They style form fields with red borders automatically.",
              "They enable client-side validation natively in the browser without writing custom JavaScript.",
              "They securely encrypt the inputs before transmitting data to the server.",
              "They automatically translate input languages."
            ],
            answer: 1,
            subtopic: "Forms & Validation",
            explanation: "Native form validation constraints allow the browser to block invalid submissions and show styled error prompts without relying on JavaScript."
          },
          {
            id: "q_html_4",
            question: "Which header tag hierarchy is most appropriate for SEO guidelines?",
            options: [
              "A page should contain exactly one <h1>, followed by sequential subheadings like <h2>, then <h3>.",
              "Use <h1> tags for all headings on the page to emphasize text size.",
              "Use headings randomly based on default sizing preferences.",
              "Skip <h2> tags and go straight to <h3> for smaller subheadings."
            ],
            answer: 0,
            subtopic: "Metadata & SEO",
            explanation: "A single <h1> element must outline the main page theme. Subsections should follow in strict nesting order (h2, h3, etc.) to establish a logical outline for search engines."
          },
          {
            id: "q_html_5",
            question: "What does the '<main>' element represent in a document structure?",
            options: [
              "The sidebar panel containing links and advertisements.",
              "The primary, non-repeated content of the page body.",
              "The primary navigation menu bar.",
              "A container that holds headers, footers, and all wrapper elements."
            ],
            answer: 1,
            subtopic: "Document Outline",
            explanation: "The <main> tag encloses the core content unique to that page. It must exclude logos, primary nav links, sidebars, and copyright blocks that are replicated across the site."
          }
        ]
      },
      {
        id: "css-layout",
        title: "CSS Layouts (Flexbox & Grid)",
        description: "Master modern layout engines to build responsive, fluid, and scalable UI designs.",
        subtopics: ["Box Model", "Flexbox Axis", "Grid Areas", "Selectors & Cascade", "Media Queries"],
        content: `### Modern CSS layouts & The Box Model
Before designing pages, you must grasp how the CSS layout flow works, how the browser calculates element boundaries, and how Flexbox and Grid models manage coordinate space.

#### The CSS Box Model
Every element in HTML is modeled as a rectangular box. It comprises:
1. **Content**: The text or image itself.
2. **Padding**: Transparent spacing around content (inside borders).
3. **Border**: The bounding outline around the padding.
4. **Margin**: Transparent spacing outside borders, separating boxes.

Set \`box-sizing: border-box;\` on all elements to ensure padding and borders do not expand the overall width/height values.

#### Flexbox: One-Dimensional Layouts
Flexbox is designed for laying items out along a single dimension—either a row (horizontal) or column (vertical).
- **Flex Container**: Declared with \`display: flex;\`.
- **Main Axis**: Directed by \`flex-direction\` (defaults to \`row\`). Items are aligned along this axis using \`justify-content\`.
- **Cross Axis**: Orthogonal to the main axis. Items are aligned along this axis using \`align-items\`.
- **Shrinking & Growing**: The properties \`flex-grow\`, \`flex-shrink\`, and \`flex-basis\` control how items expand or shrink to occupy empty container space.

#### CSS Grid: Two-Dimensional Layouts
CSS Grid is designed to organize space along columns and rows simultaneously.
- **Declaration**: \`display: grid;\`.
- **Tracks**: Define layouts using \`grid-template-columns\` and \`grid-template-rows\` (often employing fractional units: \`1fr\`).
- **Areas**: Map layout zones visually using \`grid-template-areas\` and placing items with \`grid-area\`.
- **Alignment**: Align contents inside slots using \`justify-items\` (row-wise) and \`align-items\` (column-wise).

#### Responsive Breakpoints
Employ \`@media\` rules to adapt dimensions fluidly. Design mobile-first (using min-width rules) to minimize CSS override complexities.`,
        questions: [
          {
            id: "q_css_1",
            question: "If an element has 'width: 200px; padding: 20px; border: 5px solid black; margin: 10px;', what is the calculated visual width in the browser under 'box-sizing: border-box'?",
            options: ["200px", "250px", "210px", "260px"],
            answer: 0, // 200px
            subtopic: "Box Model",
            explanation: "With 'box-sizing: border-box', the padding and border are absorbed inside the specified width, meaning the outer edge of the border is exactly 200px wide."
          },
          {
            id: "q_css_2",
            question: "In a flex container with 'flex-direction: column', which property aligns items horizontally across the cross axis?",
            options: ["justify-content", "align-items", "flex-wrap", "align-content"],
            answer: 1, // align-items
            subtopic: "Flexbox Axis",
            explanation: "When flex-direction is 'column', the main axis runs vertically, and the cross axis runs horizontally. Therefore, align-items controls horizontal alignment."
          },
          {
            id: "q_css_3",
            question: "Which CSS Grid property provides a visual ASCII-like layout mapping system for structural positioning?",
            options: ["grid-template-areas", "grid-gap", "grid-column-start", "grid-auto-flow"],
            answer: 0, // grid-template-areas
            subtopic: "Grid Areas",
            explanation: "grid-template-areas lets you define rows and columns using literal text names (e.g. 'header header' 'sidebar main'), allowing elements to assign themselves via 'grid-area: header'."
          },
          {
            id: "q_css_4",
            question: "Given the selector specificity rules, which selector will override the others for an anchor tag inside a list?",
            options: [
              "ul li a { color: blue; }",
              "#menu a { color: red; }",
              "a { color: green; }",
              ".nav-item { color: purple; }"
            ],
            answer: 1, // #menu a
            subtopic: "Selectors & Cascade",
            explanation: "An ID selector (#menu) has much higher specificity (100) than class selectors (10) or tag selectors (1), making it override other style bindings."
          },
          {
            id: "q_css_5",
            question: "What is the best practice for implementing a 'Mobile First' responsive layout layout strategy?",
            options: [
              "Write desktop styles first, then override using max-width media queries.",
              "Write base rules for mobile views, then scale up using min-width media queries.",
              "Write styling rules in separate JS scripts loading based on screen sizes.",
              "Write all sizing parameters exclusively in viewport height (vh) units."
            ],
            answer: 1, // min-width
            subtopic: "Media Queries",
            explanation: "Mobile-first patterns style smaller screen environments as default, then append features and columns as the screen expands using 'min-width' queries, reducing code redundancy."
          }
        ]
      },
      {
        id: "js-basics",
        title: "JavaScript Basics & DOM",
        description: "Explore variables, functions, scopes, and interact with live page nodes via the Document Object Model.",
        subtopics: ["Variables & Scopes", "DOM Selection", "Event Listeners", "Data Manipulation", "Local Storage"],
        content: `### JavaScript Foundations & The DOM
JavaScript is a single-threaded, prototype-based language that breathes life into static HTML documents.

#### Variables & Scopes
- \`const\`: Declares block-scoped bindings that cannot be reassigned. Use by default.
- \`let\`: Declares block-scoped variables that can be reassigned.
- \`var\`: Declares function-scoped variables. Susceptible to hosting bugs and should be avoided.

#### Document Object Model (DOM) Interaction
The DOM is a structured tree representing elements loaded in the browser. JavaScript communicates with this tree using the global \`document\` API.
- **Selection**: Prefer modern selectors like \`document.querySelector()\` (selects the first matching node) and \`document.querySelectorAll()\` (returns a static NodeList).
- **Manipulation**: Alter element contents with \`element.textContent\` or update style bindings using \`element.classList.add('active')\`. Avoid raw \`innerHTML\` modifications where users input data, as it exposes the site to Cross-Site Scripting (XSS) attacks.

#### Event Handling
Interactive events (clicks, input, form submissions) propagate using capturing and bubbling flows.
- Attach observers via \`element.addEventListener('click', callback)\`.
- Prevent standard form navigations using \`event.preventDefault()\` inside submission handlers to capture payloads locally.

#### Local Storage
Store simple persistent string datasets inside the browser using \`localStorage.setItem('key', value)\` and decode items with \`localStorage.getItem('key')\`.`,
        questions: [
          {
            id: "q_js_1",
            question: "What is the difference between 'let' and 'const' variable bindings in ES6?",
            options: [
              "let is function-scoped while const is block-scoped.",
              "let variables can be reassigned, whereas const variables cannot be reassigned.",
              "const freezes the contents of objects and arrays dynamically preventing changes.",
              "const variables are hoisted to the top of the file, whereas let variables are not."
            ],
            answer: 1,
            subtopic: "Variables & Scopes",
            explanation: "Both let and const are block-scoped, but variables declared with let can be reassigned, whereas const bindings will throw a TypeError if reassignment is attempted."
          },
          {
            id: "q_js_2",
            question: "Which DOM selection method returns a static list of all elements matching a specified CSS selector query?",
            options: [
              "document.getElementById()",
              "document.getElementsByClassName()",
              "document.querySelectorAll()",
              "document.querySelector()"
            ],
            answer: 2,
            subtopic: "DOM Selection",
            explanation: "document.querySelectorAll() returns a non-live NodeList containing all elements that match the provided CSS-style selector query."
          },
          {
            id: "q_js_3",
            question: "What is the default event propagation behavior when an event triggers on a nested element?",
            options: [
              "It bubbles upward from the target element, triggering parent listeners in sequence.",
              "It starts at the document root and propagates down without reaching the target.",
              "It freezes execution instantly and waits for window callback calls.",
              "It triggers only on the child node and immediately gets discarded."
            ],
            answer: 0,
            subtopic: "Event Listeners",
            explanation: "By default, events bubble. The event first fires on the target, then moves up through its ancestors (parents, wrappers, body, html, document) triggering their event listeners."
          },
          {
            id: "q_js_4",
            question: "How can you safely convert a complex JavaScript array into a format storeable inside localStorage?",
            options: [
              "Call array.toString() directly.",
              "Pass the array into JSON.stringify() to encode it as a string.",
              "Local storage can store raw array objects without conversions.",
              "Encapsulate the array into a binary Blob."
            ],
            answer: 1,
            subtopic: "Data Manipulation",
            explanation: "LocalStorage exclusively stores strings. To save arrays/objects, use JSON.stringify() to convert them to string representations, and JSON.parse() when reading them back."
          },
          {
            id: "q_js_5",
            question: "Inside an event handler callback, what is the role of the 'event.preventDefault()' statement?",
            options: [
              "It terminates all JavaScript thread executions immediately.",
              "It blocks standard user events from bubbling up to parent nodes.",
              "It prevents the browser's default action (e.g. page reloads on form submit or navs on link clicks).",
              "It deletes the DOM node that triggered the event."
            ],
            answer: 2,
            subtopic: "Local Storage",
            explanation: "event.preventDefault() stops the default browser actions associated with that event, which is essential for handling form submissions asynchronously using JS."
          }
        ]
      },
      {
        id: "js-async",
        title: "Asynchronous JavaScript & APIs",
        description: "Master Promises, async/await patterns, and fetch endpoints to manage network requests.",
        subtopics: ["Promises", "Async/Await", "Fetch API", "Error Handling", "Event Loop"],
        content: `### Asynchronous Javascript & Web APIs
JavaScript is single-threaded, executing instructions sequentially. To manage long operations (e.g., database queries or network requests) without locking the UI thread, JavaScript uses an asynchronous runtime.

#### The Event Loop & Concurrency
The browser environment delegates network, timing, and parsing operations to Web APIs. When completed, these callbacks are loaded into the **Callback Queue** (or Microtask Queue). The **Event Loop** constantly monitors the **Call Stack**. If the stack is empty, it processes tasks from the queues.

#### Promises
A \`Promise\` is an object representing the eventual completion (or failure) of an asynchronous operation.
- State flow: \`Pending\` → \`Fulfilled\` (resolved) OR \`Rejected\` (failed).
- Chain handlers with \`.then()\` for success and \`.catch()\` to handle failures.

#### Async / Await Syntax
Introduced in ES8, \`async/await\` acts as syntactic sugar over Promises, writing asynchronous blocks that look like sequential synchronous code.
- Mark the wrapping function as \`async\`.
- Place \`await\` before Promise returns to block code execution locally until the Promise resolves.
- Wrap executions inside \`try { ... } catch (error) { ... }\` blocks to handle exceptions.

#### Fetch API
Call network endpoints using the global fetch library:
\`\`\`javascript
try {
  const response = await fetch('https://api.example.com/data');
  if (!response.ok) throw new Error('Network error');
  const data = await response.json();
  console.log(data);
} catch (error) {
  console.error('Request failed:', error);
}
\`\`\``,
        questions: [
          {
            id: "q_async_1",
            question: "Which queue receives task executions from resolved Promise callbacks, and does it prioritize over standard timers?",
            options: [
              "The Macrotask Queue; it is processed after setTimeout callbacks.",
              "The Microtask Queue; it is processed before the Macrotask Queue.",
              "The Call Stack; callbacks are loaded directly into active execution blocks.",
              "The Event Pool; it is executed in background CPU threads."
            ],
            answer: 1,
            subtopic: "Event Loop",
            explanation: "Promise resolutions (.then/await callbacks) enter the Microtask Queue. The Event Loop processes the entire microtask queue before rendering UI changes or executing macrotasks like timers."
          },
          {
            id: "q_async_2",
            question: "What is the return type of a function declared with the 'async' keyword?",
            options: [
              "A boolean indicating completion state.",
              "It returns undefined unless an explicit promise is returned.",
              "A Promise object, regardless of what the internal body return is.",
              "An array containing status logs and payloads."
            ],
            answer: 2,
            subtopic: "Promises",
            explanation: "Async functions always return a Promise. If the function returns a non-promise value, it is automatically wrapped in a resolved Promise."
          },
          {
            id: "q_async_3",
            question: "In the Fetch API, which scenario will reject the primary fetch Promise automatically?",
            options: [
              "The API server returns a 500 Internal Server Error code.",
              "The API returns a 404 Not Found error page.",
              "A network failure occurs or the domain URL is unreachable.",
              "The server payload returns JSON formatted data."
            ],
            answer: 2,
            subtopic: "Fetch API",
            explanation: "The fetch() Promise rejects only on network failures, DNS failures, or request blocks. Server responses like 404 or 500 resolve successfully, requiring checking 'response.ok'."
          },
          {
            id: "q_async_4",
            question: "How should you correctly handle exceptions in async/await code blocks?",
            options: [
              "Attach a .catch() handler on every variable declaration.",
              "Wrap await calls inside try...catch blocks.",
              "Use window.onerror globally to filter runtime failures.",
              "Async functions never fail since they run outside main threads."
            ],
            answer: 1,
            subtopic: "Error Handling",
            explanation: "Wrapping async operations inside try...catch blocks allows you to cleanly catch rejections and handle errors, mirroring traditional try-catch mechanisms."
          },
          {
            id: "q_async_5",
            question: "What state does a Promise start in, and can it transition from a Rejected state to a Fulfilled state?",
            options: [
              "Starts as 'Fulfilled'; it can transition to 'Rejected'.",
              "Starts as 'Pending'; its state becomes permanent once it resolves or rejects.",
              "Starts as 'Settled'; it changes based on response payload contents.",
              "Starts as 'Resolved'; it can transition back to 'Pending'."
            ],
            answer: 1,
            subtopic: "Async/Await",
            explanation: "Promises begin in a 'Pending' state. Once they transition to 'Fulfilled' (resolved) or 'Rejected', their state becomes immutable and they are considered settled."
          }
        ]
      },
      {
        id: "react-basics",
        title: "Modern Frameworks (React Component Core)",
        description: "Understand Components, state cycles, the virtual DOM, and component hooks.",
        subtopics: ["Virtual DOM", "Components & Props", "State & Hooks", "Lifecycle Effects", "List Rendering"],
        content: `### React & Component-Driven Architecture
Modern frontend libraries like React structure applications into reusable, modular units called Components.

#### The Virtual DOM
Rather than modifying the browser's DOM directly (which is performance-heavy), React maintains a lightweight copy in memory: the **Virtual DOM**.
- When state updates, React builds a new virtual node tree.
- It compares this new tree with the previous one (a process called **Reconciliation** or "Diffing").
- It computes the minimal set of changes and batched-updates only those specific parts of the real DOM.

#### Functional Components & Props
- **Components**: Functions returning JSX (HTML-like syntax inside JavaScript).
- **Props**: Read-only inputs passed from parent components to children. They must never be mutated.

#### Component Hooks: State & Effects
- \`useState\`: Allocates local reactive variables. Modifying this state triggers a component re-render.
- \`useEffect\`: Coordinates side effects (e.g., data fetching, attaching global events).
  - Empty dependency array (\`[]\`): Fires only once when mounting.
  - Variable dependency array (\`[state]\`): Fires whenever those variables update.
  - Cleanup return function: Clean up event handlers or timers before the component unmounts.`,
        questions: [
          {
            id: "q_react_1",
            question: "Why does React use a Virtual DOM instead of writing directly to the browser's Document Object Model?",
            options: [
              "The Virtual DOM is stored directly on cloud servers, reducing client memory consumption.",
              "Batching updates and diffing virtual trees is more performant than frequent direct writes to the real DOM.",
              "Direct DOM manipulations are deprecated in modern HTML standards.",
              "The Virtual DOM enables automatic translation of CSS styles into Javascript."
            ],
            answer: 1,
            subtopic: "Virtual DOM",
            explanation: "Direct DOM updates trigger layout recalculations and page repaints. The Virtual DOM groups changes and updates only the modified nodes, minimizing expensive redraw operations."
          },
          {
            id: "q_react_2",
            question: "What is a core rule governing 'Props' passed into React components?",
            options: [
              "They must be updated inside the child using direct reassignments.",
              "They are immutable (read-only) inside the child component.",
              "They can only convey basic string inputs, not complex objects or callbacks.",
              "They are global variables accessible by all components in the application."
            ],
            answer: 1,
            subtopic: "Components & Props",
            explanation: "Props represent external configurations passed into components. They are read-only; child elements must not modify their props directly."
          },
          {
            id: "q_react_3",
            question: "In React, which hook should be used to instantiate local component state, and what does it return?",
            options: [
              "useEffect; returns a single value.",
              "useState; returns an array containing the current state value and a setter function.",
              "useContext; returns a global reference key.",
              "useRef; returns an object with a mutate property."
            ],
            answer: 1,
            subtopic: "State & Hooks",
            explanation: "useState returns an array with two elements: the current state value, and a dispatcher function used to trigger state updates and schedules component re-renders."
          },
          {
            id: "q_react_4",
            question: "When does a 'useEffect' hook with an empty dependency array ( '[]' ) execute its callback?",
            options: [
              "Every time the component updates or receives new props.",
              "Exactly once, immediately after the component mounts on screen.",
              "Whenever standard DOM nodes are clicked.",
              "Only when the component is unmounted from view."
            ],
            answer: 1,
            subtopic: "Lifecycle Effects",
            explanation: "An empty dependency array indicates that the effect does not depend on any state variables or props, so it runs only once when the component initially mounts."
          },
          {
            id: "q_react_5",
            question: "Why does React require you to specify a unique 'key' prop when rendering lists of elements?",
            options: [
              "It is required by CSS styles to index element colors.",
              "It helps React's diffing engine identify which elements have changed, been added, or removed from lists.",
              "It encrypts items before loading them into local storage structures.",
              "It converts elements to active HTML navigation anchors."
            ],
            answer: 1,
            subtopic: "List Rendering",
            explanation: "Unique keys help React track individual items in lists across re-renders. This ensures list changes (insertions, sorting) are animated and patched correctly in the DOM."
          }
        ]
      }
    ]
  },
  "python-ml": {
    title: "Python & Machine Learning Foundations",
    description: "Build robust data pipelines, run statistical analysis, and construct supervised machine learning model arrays.",
    difficulty: "Intermediate",
    duration: "16 Weeks",
    topics: [
      {
        id: "python-ds",
        title: "Python & Data Structures",
        description: "Master clean Python syntax, list operations, dictionaries, and list comprehensions.",
        subtopics: ["List Operations", "Dictionaries", "Comprehensions", "OOP Basics", "Scope & Namespaces"],
        content: `### Python Foundations for Data Science
Python's clean syntax and extensive package ecosystem make it the leading language for data engineering, visualization, and machine learning.

#### Core Python Structures
1. **Lists**: Mutable, ordered sequences of objects.
   - Operations: \`append()\`, \`extend()\`, slicing (\`nums[1:4]\`, \`nums[::-1]\`).
2. **Tuples**: Immutable, ordered sequences. Used for structured coordinates or configuration elements.
3. **Dictionaries**: Key-value mappings (hash maps in other languages). Lookups operate in constant time \`O(1)\`.
4. **Sets**: Unordered collection of unique items. Useful for deduplication and intersection logic.

#### List Comprehensions
List comprehensions provide a concise way to create lists, often replacing simple \`for\` loops:
\`\`\`python
# Simple loop
squares = []
for x in range(10):
    squares.append(x**2)

# Comprehension
squares = [x**2 for x in range(10) if x % 2 == 0]
\`\`\`

#### Object-Oriented Programming (OOP)
Organize code into classes that wrap data attributes and methods:
\`\`\`python
class ModelTrainer:
    def __init__(self, model_name):
        self.model_name = model_name
        self.is_trained = False
        
    def train(self):
        self.is_trained = True
\`\`\``,
        questions: [
          {
            id: "q_py_1",
            question: "What is the slicing syntax to reverse a Python list named 'items'?",
            options: ["items[reverse]", "items[::-1]", "items[-1:0]", "items[0:len(items):-1]"],
            answer: 1,
            subtopic: "List Operations",
            explanation: "Slicing uses [start:stop:step] syntax. By leaving start and stop empty and setting step to -1, Python traverses the list backward, effectively reversing it."
          },
          {
            id: "q_py_2",
            question: "What is the average time complexity for key lookups in a Python dictionary containing N items?",
            options: ["O(N)", "O(log N)", "O(1)", "O(N^2)"],
            answer: 2,
            subtopic: "Dictionaries",
            explanation: "Python dictionaries are implemented as hash tables. Average-case time complexity for key lookups, insertions, and deletions is O(1) constant time."
          },
          {
            id: "q_py_3",
            question: "Which code block represents the correct list comprehension to double odd numbers from range(5)?",
            options: [
              "[x*2 for x in range(5) if x % 2 != 0]",
              "[x*2 if x % 2 != 0 for x in range(5)]",
              "[x*2 for x in range(5) else x]",
              "[for x in range(5) double(x) if odd]"
            ],
            answer: 0,
            subtopic: "Comprehensions",
            explanation: "The correct list comprehension syntax with an 'if' filter is '[expression for item in iterable if condition]'."
          },
          {
            id: "q_py_4",
            question: "Inside a Python class, what does the 'self' parameter inside instance methods represent?",
            options: [
              "A global configuration dictionary.",
              "The parent class of the current class.",
              "The current instance of the class being operated on.",
              "A system utility variable to call execution threads."
            ],
            answer: 2,
            subtopic: "OOP Basics",
            explanation: "The first argument of instance methods, conventionally named 'self', references the specific object instance, allowing access to instance attributes and methods."
          },
          {
            id: "q_py_5",
            question: "What determines how Python searches for a variable reference, in terms of scopes?",
            options: [
              "The order of imports in the root file.",
              "The LEGB rule (Local, Enclosing, Global, Built-in).",
              "How memory variables are allocated inside storage.",
              "Thread prioritizations."
            ],
            answer: 1,
            subtopic: "Scope & Namespaces",
            explanation: "Python resolves variable references using the LEGB rule, searching scopes in sequence: Local scope first, then Enclosing functions, then Global (module), and finally Built-in namespaces."
          }
        ]
      },
      {
        id: "numpy-arrays",
        title: "NumPy & Array Manipulation",
        description: "Understand vectorized operations, ndarrays, slicing, and matrix reshaping processes.",
        subtopics: ["ndarrays", "Vectorization", "Broadcasting", "Array Reshaping", "Indexing & Slicing"],
        content: `### High-Performance Arrays with NumPy
Standard Python lists store references to objects in memory, which adds significant overhead. NumPy introduces the **ndarray** (N-dimensional array), which stores homogeneous data in contiguous memory blocks. This allows for extremely fast numerical processing.

#### Key Features of ndarrays
- **Homogeneous**: All items in an array must share the same data type (\`dtype\`), typically floats or integers.
- **Contiguous Memory**: Packed elements allow operations to take advantage of vector processors (SIMD - Single Instruction Multiple Data).

#### Vectorization: Eliminating Loops
Instead of writing explicit nested loops to process items, operations are applied to the entire array at once:
\`\`\`python
import numpy as np

# Loop approach (slow)
data = [1, 2, 3]
doubled = [x * 2 for x in data]

# NumPy vectorized approach (fast)
arr = np.array([1, 2, 3])
doubled = arr * 2
\`\`\`

#### Broadcasting Rules
Broadcasting allows arithmetic operations on arrays of different shapes:
- Arrays are compatible if their dimensions match exactly, or if one of the dimensions is 1.
- If dimensions differ, the smaller array is virtually stretched to match the larger array's shape.

#### Reshaping Arrays
Convert structural layouts using \`arr.reshape(rows, cols)\` without copying data. Set a dimension parameter to \`-1\` to let NumPy automatically calculate that dimension size.`,
        questions: [
          {
            id: "q_np_1",
            question: "Why are NumPy array operations significantly faster than standard Python list loops?",
            options: [
              "NumPy arrays store elements in contiguous memory blocks, allowing for vectorized SIMD operations.",
              "NumPy uses multi-threading to process standard variables automatically.",
              "NumPy dynamically changes list types to bypass interpreter checks.",
              "NumPy caches calculations inside cloud databases."
            ],
            answer: 0,
            subtopic: "ndarrays",
            explanation: "NumPy arrays are homogeneous and stored contiguously. This lets compiled C extensions execute computations without Python loop overhead and utilize processor vectorization."
          },
          {
            id: "q_np_2",
            question: "Given a 1D NumPy array 'arr = np.array([10, 20, 30])', what is the output of 'arr * 3'?",
            options: [
              "[10, 20, 30, 10, 20, 30, 10, 20, 30]",
              "[30, 60, 90]",
              "[13, 23, 33]",
              "An array filled with three 30s."
            ],
            answer: 1,
            subtopic: "Vectorization",
            explanation: "NumPy vectorization applies the multiplication scalar to every element in the array, returning np.array([30, 60, 90])."
          },
          {
            id: "q_np_3",
            question: "What is the core rule governing NumPy Broadcasting compatibility between two arrays?",
            options: [
              "Both arrays must share the exact same number of total elements.",
              "Dimensions must match, or one of the matching dimensions must be exactly 1.",
              "Both arrays must have a 2-dimensional structure.",
              "The arrays must contain exclusively integer values."
            ],
            answer: 1,
            subtopic: "Broadcasting",
            explanation: "For broadcasting, compare dimension sizes starting from trailing dimensions. They are compatible if they are equal, or if one of them is 1."
          },
          {
            id: "q_np_4",
            question: "If a 1D array has 12 elements, which shape parameters will throw an error when passed into array.reshape()?",
            options: ["(3, 4)", "(6, 2)", "(4, -1)", "(5, 2)"],
            answer: 3,
            subtopic: "Array Reshaping",
            explanation: "Reshaping requires the total number of elements to match the source size. (5, 2) requires 10 elements, which throws a ValueError for a size 12 array."
          },
          {
            id: "q_np_5",
            question: "Given 'matrix = np.array([[1, 2, 3], [4, 5, 6]])', how do you select the element '6'?",
            options: ["matrix[1, 2]", "matrix[2, 3]", "matrix[0, 2]", "matrix[1][3]"],
            answer: 0,
            subtopic: "Indexing & Slicing",
            explanation: "Array indexing is 0-based. The element '6' is in the second row (index 1) and third column (index 2), accessed via matrix[1, 2]."
          }
        ]
      }
    ]
  }
};
