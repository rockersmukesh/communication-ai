import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, AlertTriangle, Lightbulb, Download, RotateCcw, Award } from 'lucide-react';
import { apiService } from '../services/api';
import type { EvaluationResponse } from '../services/api';
import { CircularProgress } from '../components/CircularProgress';
import { ThemeToggle } from '../components/ThemeToggle';

export const ReportPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<EvaluationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!sessionId) return;
      try {
        setLoading(true);
        const reportData = await apiService.getReport(sessionId);
        setReport(reportData);
      } catch (err) {
        console.error('Error fetching report:', err);
        setError('Could not retrieve your evaluation report. It may have expired or is unavailable.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [sessionId]);

  // Handle report TXT download
  const handleDownload = () => {
    if (!report) return;

    const fileContent = `
=========================================
      SPEAKWISE AI EVALUATION REPORT
=========================================
Session ID: ${sessionId}
Overall Score: ${report.overallScore}/100

SCORE BREAKDOWN
- Grammar: ${report.grammar}/100
- Vocabulary: ${report.vocabulary}/100
- Fluency: ${report.fluency}/100
- Confidence: ${report.confidence}/100
- Articulation: ${report.articulation}/100

MOTIVATIONAL SUMMARY
${report.feedback}

CORE STRENGTHS
${report.strengths.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

CORRECTED MISTAKES
${report.mistakes.length > 0 
  ? report.mistakes.map((m, idx) => `${idx + 1}. Incorrect: "${m.incorrect}"\n   Corrected: "${m.correct}"`).join('\n\n')
  : 'No critical mistakes detected! Well done.'}

ACTIONABLE SUGGESTIONS
${report.suggestions.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

=========================================
Keep practicing with SpeakWise AI to improve!
=========================================
`;

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SpeakWise_Report_${sessionId?.slice(0, 8)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-bg-dark text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center space-y-4">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
        </div>
        <span className="text-sm font-semibold text-slate-400 dark:text-slate-505 tracking-wider animate-pulse">
          Fetching evaluation report...
        </span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-bg-dark text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center p-6 space-y-6">
        <div className="h-16 w-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div className="text-center space-y-2 max-w-sm">
          <h2 className="font-display font-extrabold text-xl">Report Not Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {error || 'This session report does not exist or has been cleared from memory.'}
          </p>
        </div>
        <button
          onClick={() => navigate('/level')}
          className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-500 transition-all cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft className="h-4.5 w-4.5" /> Back to Level Selection
        </button>
      </div>
    );
  }

  // Categories helper mapping
  const metrics = [
    { name: 'Grammar', score: report.grammar, color: 'bg-indigo-550', desc: 'Syntax accuracy, tense consistency, and verb agreement.' },
    { name: 'Vocabulary', score: report.vocabulary, color: 'bg-purple-550', desc: 'Range of word choice, idioms, and expression variety.' },
    { name: 'Fluency', score: report.fluency, color: 'bg-pink-550', desc: 'Speaking pace, flow of arguments, and absence of filler words.' },
    { name: 'Confidence', score: report.confidence, color: 'bg-emerald-500', desc: 'Assertiveness, firm declarations, and tone comfort.' },
    { name: 'Articulation', score: report.articulation, color: 'bg-blue-500', desc: 'Speech structure, clarity of logic, and delivery speed.' }
  ];

  return (
    <div className="min-h-screen bg-slate-55 dark:bg-bg-dark text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden flex flex-col">
      {/* Background blobs */}
      <div className="absolute top-[-5%] left-[-10%] w-[35vw] h-[35vw] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[35vw] h-[35vw] rounded-full bg-purple-550/5 blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between z-10 border-b border-slate-200/50 dark:border-slate-850/50 bg-slate-50/70 dark:bg-bg-dark/70 backdrop-blur-md">
        <button
          onClick={() => navigate('/level')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-850 transition-all duration-200 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" /> Practice Again
        </button>
        <span className="font-display font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-600 to-purple-500 dark:from-indigo-400 dark:to-purple-300 bg-clip-text text-transparent">
          Evaluation Report
        </span>
        <ThemeToggle />
      </header>

      {/* Main Report Dashboard */}
      <main className="flex-grow max-w-6xl mx-auto px-6 py-10 z-10 w-full space-y-8">
        
        {/* Top Segment: Overall Score & Summary */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Gauge Widget */}
          <div className="md:col-span-4 glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 flex flex-col items-center justify-center space-y-3">
            <CircularProgress score={report.overallScore} />
            <div className="text-center pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold uppercase tracking-wider">
                <Award className="h-3.5 w-3.5" /> Grade Generated
              </span>
            </div>
          </div>

          {/* Motivational Feedback Banner */}
          <div className="md:col-span-8 glass-panel rounded-3xl p-6 md:p-8 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 flex flex-col justify-between text-left">
            <div className="space-y-4">
              <h2 className="font-display font-extrabold text-2xl mt-0 text-slate-900 dark:text-white">
                Speaking Assessment Summary
              </h2>
              <p className="text-slate-650 dark:text-slate-300 leading-relaxed font-normal text-sm md:text-base">
                "{report.feedback}"
              </p>
            </div>
            
            <div className="flex gap-3 pt-6 border-t border-slate-200/40 dark:border-slate-850/30 mt-6">
              <button
                onClick={handleDownload}
                className="px-5 py-3 rounded-xl bg-indigo-650 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-indigo-650/15"
                id="btn-download-report"
              >
                <Download className="h-4 w-4" /> Download Report TXT
              </button>
            </div>
          </div>
        </div>

        {/* Mid Segment: Scoring Metric Bars */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 text-left">
          <h3 className="font-display font-extrabold text-lg mt-0 mb-6 text-slate-900 dark:text-white">
            Performance Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {metrics.map((metric) => (
              <div key={metric.name} className="flex flex-col justify-between space-y-3 bg-slate-100/50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-200/20 dark:border-slate-850/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-450 dark:text-slate-400">{metric.name}</span>
                  <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">{metric.score}</span>
                </div>
                
                {/* Horizontal Progress bar */}
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.score}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    className={`h-full rounded-full ${metric.color}`}
                  />
                </div>
                
                <p className="text-[10px] text-slate-400 dark:text-slate-550 leading-relaxed font-normal pt-1">
                  {metric.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Lower Segment: Strengths, Mistakes, Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left items-start">
          
          {/* Left Column: Strengths & Suggestions */}
          <div className="md:col-span-6 space-y-6">
            
            {/* Strengths Card */}
            <div className="glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60">
              <h3 className="font-display font-extrabold text-base mb-4 mt-0 text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" /> Key Strengths
              </h3>
              <ul className="space-y-3">
                {report.strengths.map((str, idx) => (
                  <li key={idx} className="flex gap-2 text-xs font-medium text-slate-750 dark:text-slate-300">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggestions Card */}
            <div className="glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60">
              <h3 className="font-display font-extrabold text-base mb-4 mt-0 text-slate-900 dark:text-white flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" /> Actionable Suggestions
              </h3>
              <ul className="space-y-3">
                {report.suggestions.map((sug, idx) => (
                  <li key={idx} className="flex gap-2 text-xs font-medium text-slate-750 dark:text-slate-300">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Corrected Mistakes */}
          <div className="md:col-span-6 h-full">
            <div className="glass-panel rounded-3xl p-6 border border-slate-200/40 dark:border-slate-850/30 bg-white/60 dark:bg-slate-900/60 h-full flex flex-col">
              <h3 className="font-display font-extrabold text-base mb-4 mt-0 text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" /> Corrections & Phrasing
              </h3>
              
              {report.mistakes.length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-8 space-y-2 border border-dashed border-slate-250 dark:border-slate-800 rounded-2xl">
                  <CheckCircle className="h-8 w-8 text-emerald-500" />
                  <p className="text-sm font-bold">No mistakes detected!</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Your phrasing was clean and grammatically accurate.</p>
                </div>
              ) : (
                <div className="flex-grow overflow-x-auto space-y-4">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-505 font-bold uppercase tracking-wider">
                        <th className="pb-2 pr-4 font-semibold">Your Phrasing</th>
                        <th className="pb-2 pl-4 font-semibold">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                      {report.mistakes.map((mistake, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                          <td className="py-3.5 pr-4 text-red-500 dark:text-red-400 font-medium">
                            "{mistake.incorrect}"
                          </td>
                          <td className="py-3.5 pl-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                            "{mistake.correct}"
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center text-xs text-slate-400 dark:text-slate-650 mt-auto">
        <p>© 2026 SpeakWise AI. Practicing daily will boost your speaking accuracy.</p>
      </footer>
    </div>
  );
};

export default ReportPage;
