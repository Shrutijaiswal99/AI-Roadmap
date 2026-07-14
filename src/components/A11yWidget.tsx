'use client';

import React, { useState, useEffect } from 'react';
import { Eye, Type, Settings, RefreshCw } from 'lucide-react';

export default function A11yWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [textSize, setTextSize] = useState<'normal' | 'medium' | 'large'>('normal');
  const [dyslexiaMode, setDyslexiaMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Load accessibility settings from localStorage on mount
  useEffect(() => {
    const savedTextSize = localStorage.getItem('a11y_text_size') as 'normal' | 'medium' | 'large';
    const savedDyslexia = localStorage.getItem('a11y_dyslexia') === 'true';
    const savedContrast = localStorage.getItem('a11y_contrast') === 'true';

    if (savedTextSize) setTextSize(savedTextSize);
    if (savedDyslexia) setDyslexiaMode(savedDyslexia);
    if (savedContrast) setHighContrast(savedContrast);
  }, []);

  // Sync settings with DOM class attributes
  useEffect(() => {
    const body = document.body;
    
    // 1. Text Zoom
    body.classList.remove('text-zoom-md', 'text-zoom-lg');
    if (textSize === 'medium') body.classList.add('text-zoom-md');
    if (textSize === 'large') body.classList.add('text-zoom-lg');
    localStorage.setItem('a11y_text_size', textSize);

    // 2. Dyslexia Mode
    if (dyslexiaMode) {
      body.classList.add('dyslexia-mode');
    } else {
      body.classList.remove('dyslexia-mode');
    }
    localStorage.setItem('a11y_dyslexia', String(dyslexiaMode));

    // 3. High Contrast
    if (highContrast) {
      body.classList.add('high-contrast');
    } else {
      body.classList.remove('high-contrast');
    }
    localStorage.setItem('a11y_contrast', String(highContrast));
  }, [textSize, dyslexiaMode, highContrast]);

  const resetAll = () => {
    setTextSize('normal');
    setDyslexiaMode(false);
    setHighContrast(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label="Toggle Accessibility Preferences"
        id="btn-a11y-toggle"
      >
        <Settings className={`h-6 w-6 ${isOpen ? 'rotate-45' : ''} transition-transform duration-200`} />
      </button>

      {/* Accessibility Control Panel Overlay */}
      {isOpen && (
        <div 
          className="absolute bottom-16 right-0 w-80 rounded-xl border border-gray-800 bg-gray-950 p-5 shadow-2xl transition-all glass-panel"
          role="dialog"
          aria-label="Accessibility Settings"
        >
          <div className="mb-4 flex items-center justify-between border-b border-gray-800 pb-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-400" /> Accessibility
            </h3>
            <button
              onClick={resetAll}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 focus:outline-none"
              aria-label="Reset all accessibility options"
            >
              <RefreshCw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="space-y-4">
            {/* 1. Text Zoom Control */}
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1 mb-2">
                <Type className="h-4 w-4 text-purple-400" /> Text Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['normal', 'medium', 'large'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setTextSize(size)}
                    className={`rounded-lg py-2 text-xs font-medium border capitalize transition-all ${
                      textSize === size
                        ? 'border-blue-500 bg-blue-900/40 text-blue-300'
                        : 'border-gray-800 bg-gray-900/60 text-gray-400 hover:border-gray-700 hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Dyslexia Friendly Mode Toggle */}
            <div className="flex items-center justify-between border-t border-gray-900 pt-3">
              <div>
                <span className="block text-sm font-semibold text-white">Dyslexia Friendly</span>
                <span className="block text-xs text-gray-400">High legibility font spacing</span>
              </div>
              <button
                onClick={() => setDyslexiaMode(!dyslexiaMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  dyslexiaMode ? 'bg-blue-600' : 'bg-gray-800'
                }`}
                role="switch"
                aria-checked={dyslexiaMode}
                aria-label="Toggle Dyslexia Friendly Mode"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    dyslexiaMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* 3. High Contrast Mode Toggle */}
            <div className="flex items-center justify-between border-t border-gray-900 pt-3">
              <div>
                <span className="block text-sm font-semibold text-white">High Contrast</span>
                <span className="block text-xs text-gray-400">Black background / white text</span>
              </div>
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  highContrast ? 'bg-blue-600' : 'bg-gray-800'
                }`}
                role="switch"
                aria-checked={highContrast}
                aria-label="Toggle High Contrast Mode"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    highContrast ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
