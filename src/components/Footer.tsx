import { Heart, Brain } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-900 bg-gray-950/80 backdrop-blur-md py-8 px-4 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Logo & Brand */}
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-blue-500" />
          <span className="font-bold text-sm tracking-tight text-white">
            NeuroPath <span className="text-blue-500">AI</span>
          </span>
          <span className="text-xs text-gray-500">| Full-Stack Assignment</span>
        </div>

        {/* Candidate Details (Required by Guidelines) */}
        <div className="text-center md:text-left text-xs text-gray-400 flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
          <span>Developed with <Heart className="h-3 w-3 text-red-500 inline fill-red-500" /> by <strong>Shruti Jaiswal</strong></span>
          <span className="hidden sm:inline text-gray-700">•</span>
          <a
            href="
            https://github.com/Shrutijaiswal99" // Placeholder for candidate's GitHub
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg> github.com/Shrutijaiswal99
          </a>
          <span className="hidden sm:inline text-gray-700">•</span>
          <a
            href="github.com/Shrutijaiswal99" // Placeholder for candidate's LinkedIn
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors"
          >
            <svg className="h-3.5 w-3.5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" />
              <circle cx="4" cy="4" r="2" />
            </svg> www.linkedin.com/in/shrutijaiswal99/
          </a>
        </div>

        {/* copyright */}
        <div className="text-xs text-gray-500">
          © {new Date().getFullYear()} House of Edtech. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
