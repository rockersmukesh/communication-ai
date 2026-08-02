import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, BarChart3, ShieldCheck, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring' as const, stiffness: 100 }
    }
  };

  return (
    <div className="min-height-screen bg-slate-50 dark:bg-bg-dark text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden flex flex-col min-h-screen">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-pink-500/10 blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Mic className="h-5 w-5" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-purple-500 dark:from-indigo-400 dark:to-purple-300 bg-clip-text text-transparent">
            SpeakWise <span className="text-slate-900 dark:text-white">AI</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col justify-center max-w-7xl mx-auto px-6 py-12 md:py-20 z-10 w-full">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
        >
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold tracking-wider uppercase border border-indigo-500/20">
              <Sparkles className="h-3.5 w-3.5 animate-spin" /> Powered by Gemini LLM & Audio Synthesis
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
              Master Your English <br />
              <span className="text-gradient">Communication</span> Skills
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-lg text-slate-600 dark:text-slate-400 max-w-xl font-normal leading-relaxed">
              Have natural, real-time voice conversations with our AI Communication Coach. Get instantly graded on grammar, vocabulary, fluency, and confidence.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={() => navigate('/level')}
                className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-lg shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 hover:-translate-y-0.5 active:translate-y-0 active:scale-98 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                id="cta-start-practice"
              >
                Start Speaking Free
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <a
                href="#how-it-works"
                className="px-6 py-4 rounded-2xl border border-slate-350 dark:border-slate-800 text-slate-650 dark:text-slate-300 font-semibold text-center hover:bg-slate-100 dark:hover:bg-slate-900/50 transition-all duration-200 cursor-pointer"
              >
                Learn How it Works
              </a>
            </motion.div>

            {/* Quick benefits */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200/50 dark:border-slate-850/50">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">No credit card required</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">60-90 second sessions</span>
              </div>
            </motion.div>
          </div>

          {/* Hero Right Widget */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-sm">
              {/* Blur backdrop */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl blur-[30px] opacity-15 dark:opacity-25" />
              
              {/* Main card */}
              <div className="glass-panel relative rounded-3xl p-6 shadow-2xl border border-white/20 dark:border-slate-800/30 flex flex-col space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Active Coach Session</span>
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
                
                {/* Simulated Coach response */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      S
                    </div>
                    <div className="bg-slate-100/60 dark:bg-slate-900/60 rounded-2xl rounded-tl-none p-3.5 border border-slate-200/35 dark:border-slate-800/40 max-w-[85%] text-left">
                      <p className="text-sm font-medium leading-relaxed">
                        Hello! I am Sarah, your teacher. Could you please introduce yourself and tell me what you like to do?
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 justify-end">
                    <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-none p-3.5 shadow-md shadow-indigo-600/10 max-w-[85%] text-left">
                      <p className="text-sm font-medium leading-relaxed">
                        Hi Sarah! My name is Jordan. I work as a developer and I love reading sci-fi books...
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                      J
                    </div>
                  </div>
                </div>

                {/* Animated wave simulator */}
                <div className="flex items-center justify-center gap-1 py-4 border-t border-slate-200/50 dark:border-slate-850/50">
                  <div className="h-5 w-1 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="h-8 w-1 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="h-12 w-1 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0.3s' }} />
                  <div className="h-10 w-1 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
                  <div className="h-6 w-1 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '0.5s' }} />
                  <div className="h-3 w-1 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '0.6s' }} />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section className="bg-white/40 dark:bg-slate-950/20 py-16 md:py-24 border-t border-slate-200/40 dark:border-slate-900/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 max-w-xl mx-auto mb-16">
            <h2 className="font-display font-extrabold text-3xl md:text-4xl">
              Professional Practice, Made Simple
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Explore custom tools designed to build fluid conversation, reduce filler words, and strengthen pronunciation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-panel hover-glow rounded-3xl p-8 border border-slate-200/30 dark:border-slate-850/25 flex flex-col text-left space-y-5">
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Mic className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl">Real-time Conversations</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Speak directly with an AI coach that matches your English proficiency level. Experience instant audio synthesis with realistic persona accents.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel hover-glow rounded-3xl p-8 border border-slate-200/30 dark:border-slate-850/25 flex flex-col text-left space-y-5">
              <div className="h-12 w-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl">Detailed Analytics</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Receive precise metrics tracking Grammar, Vocabulary, Fluency, Articulation, and Confidence. Spot grammar mistakes and correct them immediately.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel hover-glow rounded-3xl p-8 border border-slate-200/30 dark:border-slate-850/25 flex flex-col text-left space-y-5">
              <div className="h-12 w-12 rounded-2xl bg-pink-500/10 text-pink-500 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-xl">Privacy First</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                No session details or speech transcripts are persisted in databases. Sessions exist entirely in memory and are discarded when you practice again.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 md:py-24 border-t border-slate-200/40 dark:border-slate-900/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-16">
          <div className="space-y-4 max-w-xl mx-auto">
            <h2 className="font-display font-extrabold text-3xl md:text-4xl">
              Three Steps to Fluency
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Start practicing in under a minute with our structured coaching pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="space-y-4 flex flex-col items-center">
              <div className="h-12 w-12 rounded-full bg-slate-200/50 dark:bg-slate-800 text-indigo-500 font-extrabold text-lg flex items-center justify-center shadow-inner">
                1
              </div>
              <h3 className="font-display font-bold text-lg">Select Your Level</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                Pick a difficulty: Basic English teacher, Intermediate chat partner, or Professional HR interviewer.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-4 flex flex-col items-center">
              <div className="h-12 w-12 rounded-full bg-slate-200/50 dark:bg-slate-800 text-purple-500 font-extrabold text-lg flex items-center justify-center shadow-inner">
                2
              </div>
              <h3 className="font-display font-bold text-lg">Have a Conversation</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                Speak naturally for 60 to 90 seconds. Answer questions, describe hobbies, or defend your projects.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-4 flex flex-col items-center">
              <div className="h-12 w-12 rounded-full bg-slate-200/50 dark:bg-slate-800 text-pink-500 font-extrabold text-lg flex items-center justify-center shadow-inner">
                3
              </div>
              <h3 className="font-display font-bold text-lg">Review Feedback Report</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
                Browse detailed scores, read transcript replays, correct grammar mistakes, and download reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-slate-200/50 dark:border-slate-850/50 bg-white/10 dark:bg-slate-950/20 text-center text-xs text-slate-400 dark:text-slate-650 mt-auto">
        <p>© 2026 SpeakWise AI. Created for real-time speech evaluation. Prototype built with Gemini & React.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
