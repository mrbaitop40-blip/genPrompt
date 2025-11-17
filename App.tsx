import React, { useState } from 'react';
import { VideoPromptGenerator } from './components/VideoPromptGenerator';
import { ImagePromptArchitect } from './components/ImagePromptArchitect';

type ViewMode = 'video' | 'image';

const TabButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 text-lg font-semibold rounded-t-lg transition-colors duration-300 focus:outline-none ${
      isActive
        ? 'bg-surface text-secondary border-b-2 border-secondary'
        : 'bg-transparent text-on-surface-muted hover:bg-gray-800'
    }`}
  >
    {label}
  </button>
);

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('video');

  return (
    <div className="min-h-screen p-4 md:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-white">
          Creative Prompt Suite
        </h1>
        <p className="text-on-surface-muted mt-2">
          Your all-in-one tool for generating detailed prompts for video and image AI.
        </p>
      </header>

      <nav className="flex justify-center border-b border-border-color mb-8">
        <TabButton
          label="VEO3 Video Prompt Generator"
          isActive={viewMode === 'video'}
          onClick={() => setViewMode('video')}
        />
        <TabButton
          label="AI Image Prompt Architect"
          isActive={viewMode === 'image'}
          onClick={() => setViewMode('image')}
        />
      </nav>

      <main>
        {viewMode === 'video' && <VideoPromptGenerator />}
        {viewMode === 'image' && <ImagePromptArchitect />}
      </main>
    </div>
  );
}
