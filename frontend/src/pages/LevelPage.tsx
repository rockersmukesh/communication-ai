import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, User, Briefcase, ChevronRight, Check } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';

interface LevelOption {
  id: 'basic' | 'intermediate' | 'professional';
  title: string;
  coach: string;
  role: string;
  difficulty: string;
  diffColor: string;
  duration: string;
  description: string;
  icon: React.ReactNode;
  topics: string[];
}

export const LevelPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedLevel, setSelectedLevel] = useState<'basic' | 'intermediate' | 'professional'>('intermediate');
  const [selectedTopic, setSelectedTopic] = useState<string>('');

  const levels: LevelOption[] = [
    {
      id: 'basic',
      title: 'Basic English',
      coach: 'Sarah',
      role: 'Friendly English Teacher',
      difficulty: 'Easy',
      diffColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/20',
      duration: '60 seconds',
      description: 'Speak in a supportive environment with Sarah, who uses simple vocabulary and slow, clear phrasing. Perfect for beginners or building general speaking confidence.',
      icon: <BookOpen className="h-6 w-6" />,
      topics: ['Self Introduction', 'Family', 'Hobbies', 'Daily Routine']
    },
    {
      id: 'intermediate',
      title: 'Intermediate English',
      coach: 'Alex',
      role: 'Conversation Partner',
      difficulty: 'Medium',
      diffColor: 'bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 border-indigo-500/20',
      duration: '90 seconds',
      description: 'Have a casual, everyday conversation with Alex. Expand your vocabulary and sentence connectors as you share thoughts on hobbies and sports.',
      icon: <User className="h-6 w-6" />,
      topics: ['College', 'Technology', 'Movies', 'Sports']
    },
    {
      id: 'professional',
      title: 'Professional English',
      coach: 'Mr. Vance',
      role: 'HR Recruiter Interviewer',
      difficulty: 'Hard',
      diffColor: 'bg-pink-500/10 text-pink-650 dark:text-pink-400 border-pink-500/20',
      duration: '90 seconds',
      description: 'Conduct a formal corporate interview with Mr. Vance. Practice delivering structured professional answers under pressure using professional vocabulary.',
      icon: <Briefcase className="h-6 w-6" />,
      topics: ['Tell me about yourself', 'Strengths', 'Weaknesses', 'Projects', 'Leadership']
    }
  ];

  // Set default topic when changing levels
  const handleLevelSelect = (levelId: 'basic' | 'intermediate' | 'professional') => {
    setSelectedLevel(levelId);
    const chosenLevel = levels.find(l => l.id === levelId);
    if (chosenLevel) {
      setSelectedTopic(chosenLevel.topics[0]);
    }
  };

  // Initialize default topic on mount if empty
  React.useEffect(() => {
    const current = levels.find(l => l.id === selectedLevel);
    if (current && !selectedTopic) {
      setSelectedTopic(current.topics[0]);
    }
  }, [selectedLevel]);

  const handleStart = () => {
    navigate(`/conversation?level=${selectedLevel}&topic=${encodeURIComponent(selectedTopic)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-bg-dark text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden flex flex-col">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[35vw] h-[35vw] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-5%] w-[40vw] h-[40vw] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between z-10 border-b border-slate-200/50 dark:border-slate-850/50 bg-slate-50/70 dark:bg-bg-dark/70 backdrop-blur-md">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-850 hover:-translate-x-0.5 active:translate-x-0 transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </button>
        <span className="font-display font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-purple-500 dark:from-indigo-400 dark:to-purple-300 bg-clip-text text-transparent">
          SpeakWise AI
        </span>
        <ThemeToggle />
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto px-6 py-12 z-10 w-full flex flex-col justify-center">
        <div className="text-center space-y-3 mb-10">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight my-0">
            Choose Your Speaking Level
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
            Select a target difficulty level and pick a topic to start your live voice conversation with the AI coach.
          </p>
        </div>

        {/* Level Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {levels.map((level) => {
            const isSelected = selectedLevel === level.id;
            return (
              <motion.div
                key={level.id}
                onClick={() => handleLevelSelect(level.id)}
                whileHover={{ y: -4 }}
                className={`glass-panel rounded-3xl p-6 border text-left cursor-pointer transition-all duration-300 flex flex-col justify-between h-[360px] relative overflow-hidden ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-550/5 dark:bg-indigo-900/10'
                    : 'border-slate-200/50 dark:border-slate-850/50 hover:border-slate-350 dark:hover:border-slate-800 bg-white/60 dark:bg-slate-900/60'
                }`}
              >
                {/* Background decorative shine */}
                {isSelected && (
                  <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
                )}

                <div className="space-y-4">
                  {/* Icon & Badge */}
                  <div className="flex items-center justify-between">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? 'bg-indigo-550 text-indigo-500'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                      {level.icon}
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${level.diffColor}`}>
                      {level.difficulty}
                    </span>
                  </div>

                  {/* Title & Coach */}
                  <div>
                    <h2 className="font-display font-extrabold text-xl mt-0 mb-1 leading-tight text-slate-900 dark:text-white">
                      {level.title}
                    </h2>
                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                      Coach: {level.coach} ({level.role})
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                    {level.description}
                  </p>
                </div>

                {/* Duration Tag */}
                <div className="pt-4 border-t border-slate-150 dark:border-slate-850/50 flex justify-between items-center mt-4">
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Expected duration</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                    {level.duration}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Topic Selector Panel */}
        <motion.div
          layout
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-panel rounded-3xl p-6 border border-slate-200/50 dark:border-slate-850/50 bg-white/60 dark:bg-slate-900/60 max-w-4xl mx-auto w-full text-left"
        >
          <h3 className="font-display font-bold text-lg mb-3 mt-0 text-slate-900 dark:text-white">
            Select Practice Topic
          </h3>
          
          <div className="flex flex-wrap gap-2.5 mb-6">
            {levels
              .find((l) => l.id === selectedLevel)
              ?.topics.map((topic) => {
                const isTopicSelected = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    onClick={() => setSelectedTopic(topic)}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold tracking-wide transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                      isTopicSelected
                        ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    {isTopicSelected && <Check className="h-3.5 w-3.5" />}
                    {topic}
                  </button>
                );
              })}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-slate-200/50 dark:border-slate-850/50">
            <div>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mb-0.5">Topic Details</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                You will practice: <span className="text-indigo-600 dark:text-indigo-400">{selectedTopic}</span> with {levels.find(l => l.id === selectedLevel)?.coach}
              </p>
            </div>
            
            <button
              onClick={handleStart}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-md hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer self-stretch sm:self-auto justify-center"
              id="btn-start-practice"
            >
              Start Practice
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center text-xs text-slate-400 dark:text-slate-650 mt-auto">
        <p>© 2026 SpeakWise AI. Session data is transient and discarded on completion.</p>
      </footer>
    </div>
  );
};

export default LevelPage;
