const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.studentAnswer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.subtopic.deleteMany();
  await prisma.remediationNode.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.roadmap.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const teacher = await prisma.user.create({
    data: {
      email: 'teacher@neuropath.com',
      name: 'Dr. Eleanor Vance',
      passwordHash,
      role: 'TEACHER',
      githubProfile: 'https://github.com/eleanor-vance',
      linkedinProfile: 'https://linkedin.com/in/eleanor-vance-edu',
    },
  });

  const student = await prisma.user.create({
    data: {
      email: 'student@neuropath.com',
      name: 'Alex Mercer',
      passwordHash,
      role: 'STUDENT',
      githubProfile: 'https://github.com/alex-mercer',
      linkedinProfile: 'https://linkedin.com/in/alex-mercer-student',
    },
  });

  console.log('Users seeded:');
  console.log(`- Teacher: ${teacher.email} (password: password123)`);
  console.log(`- Student: ${student.email} (password: password123)`);

  // Preset Tracks data
  const presetTracks = [
    {
      title: 'Frontend Web Developer',
      description: 'Master modern, responsive web development from semantic HTML markup to stateful framework components.',
      difficulty: 'Beginner to Intermediate',
      duration: '12 Weeks',
      topics: [
        {
          title: 'HTML & Semantic Markup',
          description: 'Learn how to structure content correctly, optimize for search engines (SEO), and ensure accessibility.',
          orderIndex: 0,
          status: 'UNLOCKED', // First topic is unlocked by default
          subtopics: ['Semantic Elements', 'Accessibility (ARIA)', 'Forms & Validation', 'Metadata & SEO', 'Document Outline'],
          content: `### HTML & Semantic Web Structures
Semantic HTML elements clearly describe their meaning in a human- and machine-readable way. Instead of relying heavily on generic divs (\`<div>\`) and spans (\`<span>\`), semantic tags communicate the structure and purpose of content.

#### Why Semantic Markup Matters
1. **Accessibility (a11y)**: Screen readers use semantic outlines to navigate pages. Tags like \`<nav>\`, \`<main>\`, and \`<article>\` act as landmarks.
2. **SEO**: Search engine crawlers parse your document structure. Clear header tags (\`<h1>\` through \`<h6>\`) help crawlers index content correctly.
3. **Maintainability**: Clear, structured code is easier to read and maintain for teams.

#### Key Semantic Landmarks
- \`<header>\`: Container for introductory content or navigational links.
- \`<nav>\`: Set of navigation links.
- \`<main>\`: The dominant content of the \`<body>\`. Should only appear once per document.
- \`<article>\`: A self-contained composition (e.g., a blog post, interactive widget, or forum card).
- \`<section>\`: A thematic grouping of content, typically with a heading.
- \`<aside>\`: Content indirectly related to the main content (e.g., sidebars, callouts).
- \`<footer>\`: Footer for its nearest ancestor.

#### Accessible Forms and Validation
Using semantic forms ensures users can enter details cleanly. Always link tags using \`<label for="inputId">\` to input elements with \`id="inputId"\`. Use HTML5 validators like \`required\`, \`minlength\`, and \`pattern\` to restrict data entries natively.

#### ARIA (Accessible Rich Internet Applications)
When standard HTML elements are insufficient, use ARIA attributes like \`aria-label\`, \`aria-live="polite"\` (for dynamic contents), and roles (\`role="dialog"\`) to bridge accessibility gaps.`,
          questions: [
            {
              questionText: 'Which HTML5 tag is most appropriate for a self-contained blog post or news card that could be distributed independently?',
              options: JSON.stringify(['<section>', '<div>', '<article>', '<aside>']),
              correctIndex: 2,
              subtopic: 'Semantic Elements',
              explanation: 'The <article> element represents a self-contained composition in a document, page, application, or site, which is intended to be independently distributable or reusable.',
            },
            {
              questionText: 'How should a label be correctly associated with a text input element for accessibility?',
              options: JSON.stringify([
                'Wrap them in a generic div tag.',
                "Use the label's 'for' attribute matching the input's 'id' attribute.",
                'Set a placeholder attribute on the input field.',
                "Use class names 'label' and 'input' on both elements.",
              ]),
              correctIndex: 1,
              subtopic: 'Accessibility (ARIA)',
              explanation: "To associate a label with an input, use the label's 'for' attribute matching the input's 'id'. This makes it readable by screen readers and increases the clickable hit area.",
            },
            {
              questionText: "What is the purpose of native HTML5 form attributes like 'required', 'pattern', and 'type=\"email\"'?",
              options: JSON.stringify([
                'They style form fields with red borders automatically.',
                'They enable client-side validation natively in the browser without writing custom JavaScript.',
                'They securely encrypt the inputs before transmitting data to the server.',
                'They automatically translate input languages.',
              ]),
              correctIndex: 1,
              subtopic: 'Forms & Validation',
              explanation: 'Native form validation constraints allow the browser to block invalid submissions and show styled error prompts without relying on JavaScript.',
            },
            {
              questionText: 'Which header tag hierarchy is most appropriate for SEO guidelines?',
              options: JSON.stringify([
                'A page should contain exactly one <h1>, followed by sequential subheadings like <h2>, then <h3>.',
                'Use <h1> tags for all headings on the page to emphasize text size.',
                'Use headings randomly based on default sizing preferences.',
                'Skip <h2> tags and go straight to <h3> for smaller subheadings.',
              ]),
              correctIndex: 0,
              subtopic: 'Metadata & SEO',
              explanation: 'A single <h1> element must outline the main page theme. Subsections should follow in strict nesting order (h2, h3, etc.) to establish a logical outline for search engines.',
            },
            {
              questionText: "What does the '<main>' element represent in a document structure?",
              options: JSON.stringify([
                'The sidebar panel containing links and advertisements.',
                'The primary, non-repeated content of the page body.',
                'The primary navigation menu bar.',
                'A container that holds headers, footers, and all wrapper elements.',
              ]),
              correctIndex: 1,
              subtopic: 'Document Outline',
              explanation: 'The <main> tag encloses the core content unique to that page. It must exclude logos, primary nav links, sidebars, and copyright blocks that are replicated across the site.',
            },
          ],
        },
        {
          title: 'CSS Layouts (Flexbox & Grid)',
          description: 'Master modern layout engines to build responsive, fluid, and scalable UI designs.',
          orderIndex: 1,
          status: 'LOCKED',
          subtopics: ['Box Model', 'Flexbox Axis', 'Grid Areas', 'Selectors & Cascade', 'Media Queries'],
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

#### CSS Grid: Two-Dimensional Layouts
CSS Grid is designed to organize space along columns and rows simultaneously.
- **Declaration**: \`display: grid;\`.
- **Tracks**: Define layouts using \`grid-template-columns\` and \`grid-template-rows\` (often employing fractional units: \`1fr\`).
- **Areas**: Map layout zones visually using \`grid-template-areas\` and placing items with \`grid-area\`.

#### Responsive Breakpoints
Employ \`@media\` rules to adapt dimensions fluidly. Design mobile-first (using min-width rules) to minimize CSS override complexities.`,
          questions: [
            {
              questionText: "If an element has 'width: 200px; padding: 20px; border: 5px solid black; margin: 10px;', what is the calculated visual width in the browser under 'box-sizing: border-box'?",
              options: JSON.stringify(['200px', '250px', '210px', '260px']),
              correctIndex: 0,
              subtopic: 'Box Model',
              explanation: "With 'box-sizing: border-box', the padding and border are absorbed inside the specified width, meaning the outer edge of the border is exactly 200px wide.",
            },
            {
              questionText: "In a flex container with 'flex-direction: column', which property aligns items horizontally across the cross axis?",
              options: JSON.stringify(['justify-content', 'align-items', 'flex-wrap', 'align-content']),
              correctIndex: 1,
              subtopic: 'Flexbox Axis',
              explanation: "When flex-direction is 'column', the main axis runs vertically, and the cross axis runs horizontally. Therefore, align-items controls horizontal alignment.",
            },
            {
              questionText: 'Which CSS Grid property provides a visual ASCII-like layout mapping system for structural positioning?',
              options: JSON.stringify(['grid-template-areas', 'grid-gap', 'grid-column-start', 'grid-auto-flow']),
              correctIndex: 0,
              subtopic: 'Grid Areas',
              explanation: "grid-template-areas lets you define rows and columns using literal text names (e.g. 'header header' 'sidebar main'), allowing elements to assign themselves via 'grid-area: header'.",
            },
            {
              questionText: 'Given the selector specificity rules, which selector will override the others for an anchor tag inside a list?',
              options: JSON.stringify([
                'ul li a { color: blue; }',
                '#menu a { color: red; }',
                'a { color: green; }',
                '.nav-item { color: purple; }',
              ]),
              correctIndex: 1,
              subtopic: 'Selectors & Cascade',
              explanation: 'An ID selector (#menu) has much higher specificity (100) than class selectors (10) or tag selectors (1), making it override other style bindings.',
            },
            {
              questionText: "What is the best practice for implementing a 'Mobile First' responsive layout layout strategy?",
              options: JSON.stringify([
                'Write desktop styles first, then override using max-width media queries.',
                'Write base rules for mobile views, then scale up using min-width media queries.',
                'Write styling rules in separate JS scripts loading based on screen sizes.',
                'Write all sizing parameters exclusively in viewport height (vh) units.',
              ]),
              correctIndex: 1,
              subtopic: 'Media Queries',
              explanation: "Mobile-first patterns style smaller screen environments as default, then append features and columns as the screen expands using 'min-width' queries, reducing code redundancy.",
            },
          ],
        },
      ],
    },
    {
      title: 'Python & Machine Learning',
      description: 'Core structures, array manipulation with NumPy, mathematical modeling, and training simple models.',
      difficulty: 'Intermediate',
      duration: '16 Weeks',
      topics: [
        {
          title: 'Python Data Structures',
          description: 'Master core lists, dictionaries, tuples, sets, list comprehensions, and generators in Python.',
          orderIndex: 0,
          status: 'UNLOCKED',
          subtopics: ['Lists & Tuples', 'Dictionaries & Sets', 'List Comprehensions', 'Generators & Yield', 'Memory management'],
          content: `### Python Data Structures
Python offers a rich set of built-in data collections. Choosing the correct structure increases algorithmic efficiency and readability.

#### Lists vs. Tuples
- **Lists** (\`[]\`): Mutable ordered sequences. Good for dynamic arrays.
- **Tuples** (\`()\`): Immutable ordered sequences. Hashable and memory-efficient.

#### Dictionaries & Sets
- **Dictionaries** (\`{}\` with key-value): Hash maps matching keys to values. Lookup complexity is O(1).
- **Sets** (\`{}\` value only): Unordered collections of unique elements. O(1) membership checks.

#### List Comprehensions & Generators
List comprehensions provide a concise way to create lists. Generators use \`yield\` to produce values lazily, saving significant memory.`,
          questions: [
            {
              questionText: 'Which Python data collection is ordered, immutable, hashable, and typically used to store coordinates or record structures?',
              options: JSON.stringify(['List', 'Tuple', 'Set', 'Dictionary']),
              correctIndex: 1,
              subtopic: 'Lists & Tuples',
              explanation: 'Tuples are immutable sequences, which makes them hashable (usable as dictionary keys) and excellent for static records or coordinate pairs.',
            },
            {
              questionText: 'What is the average time complexity of checking if an item is present inside a Python Set structure?',
              options: JSON.stringify(['O(1)', 'O(n)', 'O(log n)', 'O(n log n)']),
              correctIndex: 0,
              subtopic: 'Dictionaries & Sets',
              explanation: 'Sets are implemented as hash tables in Python, resulting in average-case O(1) lookup time for elements.',
            },
            {
              questionText: 'Which list comprehension compiles a list of squares for even numbers only, given a range variable numbers = range(10)?',
              options: JSON.stringify([
                '[x*x for x in numbers if x % 2 == 0]',
                '[x*x if x % 2 == 0 for x in numbers]',
                '[x*x for x in numbers else even]',
                '{x*x for x in numbers if x % 2}',
              ]),
              correctIndex: 0,
              subtopic: 'List Comprehensions',
              explanation: 'The standard list comprehension syntax is [expression for item in iterable if condition], which yields [x*x for x in numbers if x % 2 == 0].',
            },
          ],
        },
      ],
    },
  ];

  // Seed roadmaps for student
  for (const track of presetTracks) {
    const dbRoadmap = await prisma.roadmap.create({
      data: {
        userId: student.id,
        title: track.title,
        description: track.description,
        difficulty: track.difficulty,
        duration: track.duration,
      },
    });

    for (const topic of track.topics) {
      const dbTopic = await prisma.topic.create({
        data: {
          roadmapId: dbRoadmap.id,
          title: topic.title,
          description: topic.description,
          orderIndex: topic.orderIndex,
          content: topic.content,
          status: topic.status,
        },
      });

      for (const name of topic.subtopics) {
        await prisma.subtopic.create({
          data: {
            topicId: dbTopic.id,
            name,
          },
        });
      }

      const dbQuiz = await prisma.quiz.create({
        data: {
          topicId: dbTopic.id,
        },
      });

      for (const q of topic.questions) {
        await prisma.question.create({
          data: {
            quizId: dbQuiz.id,
            questionText: q.questionText,
            options: q.options,
            correctIndex: q.correctIndex,
            subtopic: q.subtopic,
            explanation: q.explanation,
          },
        });
      }
    }
  }

  console.log('Roadmaps and quizzes seeded for student!');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
