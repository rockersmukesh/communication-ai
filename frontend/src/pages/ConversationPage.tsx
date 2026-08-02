import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { VolumeX, Volume2, Square, RefreshCw, AlertCircle, Send } from 'lucide-react';
import { apiService } from '../services/api';
import type { MessageModel } from '../services/api';
import { speechService } from '../services/speech';
import { VoiceWave } from '../components/VoiceWave';
import { ThemeToggle } from '../components/ThemeToggle';

export const ConversationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Route Params
  const level = (searchParams.get('level') || 'intermediate') as 'basic' | 'intermediate' | 'professional';
  const topic = searchParams.get('topic') || 'Technology';

  // Session state
  const [sessionId, setSessionId] = useState<string>('');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [conversationStatus, setConversationStatus] = useState<'idle' | 'listening' | 'speaking' | 'thinking'>('idle');
  const [messages, setMessages] = useState<MessageModel[]>([]);
  const [activeSpeechText, setActiveSpeechText] = useState<string>(''); // interim STT text
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Manual text entry fallback (for accessibility/no-mic)
  const [textInput, setTextInput] = useState<string>('');
  const [showTextInput, setShowTextInput] = useState<boolean>(false);

  // Timer state
  const initialDuration = level === 'basic' ? 60 : 90;
  const [timeLeft, setTimeLeft] = useState<number>(initialDuration);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Coach Details
  const coachName = level === 'basic' ? 'Sarah' : level === 'intermediate' ? 'Alex' : 'Mr. Vance';
  const coachPersona = level === 'basic' ? 'sarah' : level === 'intermediate' ? 'alex' : 'vance';
  
  // Refs
  const chatEndRef = useRef<HTMLDivElement>(null);
  const speechActiveRef = useRef<boolean>(false); // tracks if synthesis is speaking
  const recognitionActiveRef = useRef<boolean>(false); // tracks if recognition is on

  // Format Timer text
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Scroll to bottom of transcripts
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeSpeechText]);

  // Start Session on mount
  useEffect(() => {
    let active = true;

    const initSession = async () => {
      try {
        setConnectionStatus('connecting');
        const sessionData = await apiService.startSession({ level, topic });
        
        if (!active) return;
        setSessionId(sessionData.sessionId);
        setConnectionStatus('connected');
        
        // Add welcome message
        const welcomeMsg: MessageModel = { sender: 'ai', text: sessionData.welcomeMessage };
        setMessages([welcomeMsg]);

        // Synthesize welcome speech after a small delay
        setTimeout(() => {
          if (active && !isMuted) {
            speakAIResponse(sessionData.welcomeMessage);
          } else {
            // If muted, jump straight to listening
            setConversationStatus('listening');
            startListeningForUser();
          }
        }, 800);
      } catch (err: any) {
        console.error('Failed to initialize session:', err);
        if (active) {
          setConnectionStatus('error');
          setErrorMessage('Could not connect to the SpeakWise backend server. Verify the server is running.');
        }
      }
    };

    initSession();

    // Start Timer
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          // Timer finished, auto-evaluate
          handleAutoEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      active = false;
      if (timerRef.current) clearInterval(timerRef.current);
      speechService.stopSpeaking();
      speechService.stopListening();
    };
  }, [level, topic]);

  // Speak AI response and transition status
  const speakAIResponse = (text: string) => {
    speechService.stopListening();
    setConversationStatus('speaking');
    speechActiveRef.current = true;

    speechService.speak(
      text,
      coachPersona,
      () => {
        // onStart
        setConversationStatus('speaking');
      },
      () => {
        // onEnd
        speechActiveRef.current = false;
        if (!isMuted) {
          setConversationStatus('listening');
          startListeningForUser();
        } else {
          setConversationStatus('idle');
        }
      },
      (err) => {
        // onError
        console.error('TTS synthesis error:', err);
        speechActiveRef.current = false;
        setConversationStatus('listening');
        startListeningForUser();
      }
    );
  };

  // Start Speech Recognition
  const startListeningForUser = () => {
    if (isMuted || speechActiveRef.current) return;
    setActiveSpeechText('');
    recognitionActiveRef.current = true;

    speechService.startListening(
      (text, isFinal) => {
        setActiveSpeechText(text);
        if (isFinal && text.trim().length > 0) {
          sendUserMessage(text.trim());
        }
      },
      () => {
        // onEnd
        recognitionActiveRef.current = false;
      },
      (err) => {
        // onError
        recognitionActiveRef.current = false;
        console.warn('STT error:', err);
        if (err === 'not-allowed') {
          setErrorMessage('Microphone access was denied. Please enable it or type below.');
          setShowTextInput(true);
        }
      }
    );
  };

  // Send message to FastAPI Backend
  const sendUserMessage = async (messageText: string) => {
    speechService.stopListening();
    speechService.stopSpeaking();
    setActiveSpeechText('');

    // Append user message locally
    const userMsg: MessageModel = { sender: 'user', text: messageText };
    setMessages((prev) => [...prev, userMsg]);
    setConversationStatus('thinking');

    try {
      const response = await apiService.sendMessage({
        sessionId,
        message: messageText,
      });

      // Append AI response locally
      const aiMsg: MessageModel = { sender: 'ai', text: response.reply };
      setMessages((prev) => [...prev, aiMsg]);

      // Speak AI response
      if (!isMuted) {
        speakAIResponse(response.reply);
      } else {
        setConversationStatus('idle');
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setConversationStatus('idle');
      setErrorMessage('Communication error with AI Coach. Try sending again.');
    }
  };

  // Handle manual submit (type fallback)
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const msg = textInput.trim();
    setTextInput('');
    sendUserMessage(msg);
  };

  // Mute / Unmute TTS
  const handleMuteToggle = () => {
    if (isMuted) {
      setIsMuted(false);
      // If we are currently listening or idle, try starting mic again
      if (conversationStatus === 'idle') {
        setConversationStatus('listening');
        startListeningForUser();
      }
    } else {
      setIsMuted(true);
      speechService.stopSpeaking();
      speechService.stopListening();
      setConversationStatus('idle');
    }
  };

  // Automatic session ending on timer completion
  const handleAutoEnd = async () => {
    handleEndAndEvaluate();
  };

  // User clicked "End Conversation"
  const handleEndAndEvaluate = async () => {
    if (isGeneratingReport) return;
    
    // Stop all audio
    speechService.stopSpeaking();
    speechService.stopListening();
    setIsGeneratingReport(true);
    setConversationStatus('idle');

    if (timerRef.current) clearInterval(timerRef.current);

    try {
      // Trigger evaluation on backend using accumulated messages
      // Wait, we need at least one user utterance
      const userUtterances = messages.filter((m) => m.sender === 'user');
      if (userUtterances.length === 0) {
        // No user messages: notify and exit
        alert('You did not speak during this session. Returning to level select.');
        navigate('/level');
        return;
      }

      await apiService.evaluateSession({
        sessionId,
        transcript: messages,
      });

      // Complete! Navigate to report
      navigate(`/report/${sessionId}`);
    } catch (err) {
      console.error('Failed to generate evaluation report:', err);
      setIsGeneratingReport(false);
      alert('Could not generate report. Returning to level selection.');
      navigate('/level');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-bg-dark text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden flex flex-col">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-15%] w-[45vw] h-[45vw] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-15%] w-[45vw] h-[45vw] rounded-full bg-purple-500/5 blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between z-10 border-b border-slate-200/50 dark:border-slate-850/50 bg-slate-50/70 dark:bg-bg-dark/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Session: {level} - {topic}
          </span>
        </div>
        
        {/* Countdown Timer */}
        <div className="flex items-center gap-2 bg-slate-150 dark:bg-slate-800/80 px-4 py-1.5 rounded-xl border border-slate-200/20 dark:border-slate-750/30">
          <span className="text-xs text-slate-450 dark:text-slate-500 font-semibold uppercase tracking-widest">Time Left</span>
          <span className={`text-base font-bold font-mono ${timeLeft < 15 ? 'text-red-500 animate-pulse' : 'text-indigo-600 dark:text-indigo-400'}`}>
            {formatTime(timeLeft)}
          </span>
        </div>

        <ThemeToggle />
      </header>

      {/* Main Conversation Panel */}
      <main className="flex-grow max-w-7xl mx-auto px-6 py-8 z-10 w-full flex flex-col md:flex-row gap-6 h-[calc(100vh-140px)] overflow-hidden">
        {/* Left Side: Avatar & Voice Wave (Control Room) */}
        <div className="w-full md:w-[45%] flex flex-col justify-between glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 overflow-y-auto">
          
          {/* Avatar Container */}
          <div className="flex flex-col items-center justify-center space-y-4 my-auto">
            {/* Coach Ring Avatar */}
            <div className="relative">
              {/* Outer pulsing glow */}
              <AnimatePresence>
                {conversationStatus === 'speaking' && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: [1, 1.25, 1], opacity: [0.1, 0.4, 0.1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 blur-lg"
                  />
                )}
              </AnimatePresence>
              
              {/* Avatar circle */}
              <div className={`h-28 w-28 rounded-full bg-gradient-to-tr flex items-center justify-center text-white text-3xl font-extrabold shadow-lg z-10 relative select-none border-2 border-white/20 ${
                conversationStatus === 'speaking'
                  ? 'from-indigo-500 to-purple-600'
                  : conversationStatus === 'thinking'
                  ? 'from-amber-400 to-orange-500'
                  : 'from-slate-400 to-slate-550 dark:from-slate-700 dark:to-slate-800'
              }`}>
                {coachName.charAt(0)}
              </div>
            </div>
            
            <div className="text-center">
              <h2 className="font-display font-extrabold text-lg mt-0 mb-1 text-slate-900 dark:text-white">
                {coachName}
              </h2>
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                {level === 'basic' ? 'Sarah (Friendly Teacher)' : level === 'intermediate' ? 'Alex (Partner)' : 'Mr. Vance (Interviewer)'}
              </span>
            </div>
          </div>

          {/* Core Wave Visualizer */}
          <div className="w-full space-y-6">
            <VoiceWave status={conversationStatus} />

            {/* Action Buttons Panel */}
            <div className="flex justify-center items-center gap-4">
              {/* Mute Button */}
              <button
                onClick={handleMuteToggle}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all duration-200 ${
                  isMuted
                    ? 'border-red-500/30 bg-red-500/10 text-red-500'
                    : 'border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950/40 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                id="btn-mute-toggle"
              >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>

              {/* End Session Button */}
              <button
                onClick={handleEndAndEvaluate}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-650 hover:to-rose-650 text-white font-semibold shadow-lg shadow-rose-500/10 hover:shadow-rose-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-250 flex items-center gap-2 cursor-pointer"
                id="btn-end-session"
              >
                <Square className="h-4.5 w-4.5 fill-current" />
                End & Evaluate
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Scrollable Transcript & Text Fallback */}
        <div className="w-full md:w-[55%] flex flex-col justify-between glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 overflow-hidden relative h-full">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Live Transcript Panel
            </span>
            {connectionStatus === 'connecting' && (
              <span className="text-xs font-medium text-amber-500 flex items-center gap-1">
                <RefreshCw className="h-3 w-3 animate-spin" /> Connecting...
              </span>
            )}
            {connectionStatus === 'connected' && (
              <span className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Connected
              </span>
            )}
          </div>

          {/* Transcript Bubbles */}
          <div className="flex-grow overflow-y-auto pr-2 space-y-4 mb-4 select-text">
            {messages.map((msg, index) => {
              const isAI = msg.sender === 'ai';
              return (
                <div key={index} className={`flex items-start gap-2.5 ${!isAI ? 'justify-end' : 'justify-start'}`}>
                  {isAI && (
                    <div className="h-7 w-7 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      {coachName.charAt(0)}
                    </div>
                  )}
                  <div className={`p-3.5 rounded-2xl text-sm leading-relaxed max-w-[85%] text-left border ${
                    isAI
                      ? 'bg-slate-100/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 border-slate-205/30 dark:border-slate-800/30 rounded-tl-none'
                      : 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/5 rounded-tr-none'
                  }`}>
                    <p className="font-normal">{msg.text}</p>
                  </div>
                </div>
              );
            })}

            {/* User Active Interim Speech Text */}
            {activeSpeechText && (
              <div className="flex items-start gap-2.5 justify-end">
                <div className="p-3.5 rounded-2xl text-sm leading-relaxed max-w-[85%] text-left border bg-indigo-600/40 text-white/90 border-indigo-400/20 rounded-tr-none animate-pulse">
                  <p className="font-normal italic">{activeSpeechText}...</p>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 mb-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 text-xs flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Toggle Type Fallback Button */}
          <div className="flex justify-between items-center pt-3 border-t border-slate-200/50 dark:border-slate-850/50">
            <button
              onClick={() => setShowTextInput(!showTextInput)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              {showTextInput ? 'Hide text input' : 'Trouble speaking? Type your responses instead'}
            </button>
          </div>

          {/* Optional Text Input Form */}
          {showTextInput && (
            <form onSubmit={handleManualSubmit} className="flex gap-2 mt-3 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-850">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your response to the coach..."
                className="flex-grow bg-transparent px-3 py-2 text-sm focus:outline-none placeholder-slate-400 dark:placeholder-slate-650"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || conversationStatus === 'thinking'}
                className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Generating Evaluation Modal */}
      {isGeneratingReport && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center z-50 text-white px-6">
          <div className="glass-panel p-8 rounded-3xl border border-white/10 dark:border-slate-800 max-w-sm w-full text-center space-y-6 animate-pulse">
            <div className="relative mx-auto h-16 w-16">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-xl">Analyzing Session</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Gemini AI is reviewing your transcript to score your grammar, vocabulary, fluency, and articulation...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationPage;
