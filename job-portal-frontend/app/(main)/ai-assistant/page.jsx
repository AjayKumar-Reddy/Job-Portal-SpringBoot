'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import api, { authApi } from '@/api/axios';
import { 
  Sparkles, Bot, FileText, Send, Copy, Check, 
  RefreshCw, CheckCircle, AlertCircle, ArrowRight, 
  MapPin, DollarSign, Briefcase 
} from 'lucide-react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';

const formatMessage = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  let listBuffer = [];
  const result = [];

  const flushList = (key) => {
    if (listBuffer.length > 0) {
      result.push(
        <ul key={`list-${key}`} className="my-2 space-y-1.5 list-disc pl-4 text-slate-300">
          {listBuffer}
        </ul>
      );
      listBuffer = [];
    }
  };

  lines.forEach((line, idx) => {
    let cleanLine = line.trim();
    const isListItem = cleanLine.startsWith('*') || cleanLine.startsWith('-');
    
    if (isListItem) {
      cleanLine = cleanLine.replace(/^[*+-]\s*/, '');
    } else {
      flushList(idx);
    }

    // Parse bold tags: **text**
    const parts = cleanLine.split('**');
    const renderedLine = parts.map((part, partIdx) => {
      if (partIdx % 2 !== 0) {
        return <strong key={partIdx} className="text-white font-extrabold">{part}</strong>;
      }
      
      // Parse pipes for visual separation: replace '|' with styled dots
      if (part.includes('|')) {
        const pipeParts = part.split('|');
        return pipeParts.map((subPart, subPartIdx) => (
          <span key={subPartIdx}>
            {subPart}
            {subPartIdx < pipeParts.length - 1 && (
              <span className="mx-2 text-indigo-400 font-bold opacity-70">•</span>
            )}
          </span>
        ));
      }
      return part;
    });

    if (isListItem) {
      listBuffer.push(
        <li key={idx} className="leading-relaxed">
          {renderedLine}
        </li>
      );
    } else if (cleanLine === '') {
      result.push(<div key={idx} className="h-2" />);
    } else {
      result.push(
        <p key={idx} className="mb-1.5 leading-relaxed">
          {renderedLine}
        </p>
      );
    }
  });

  flushList(lines.length);
  return result;
};

export default function AiAssistant() {
  const { user, setUser } = useAuth();
  
  // Section states
  const [activeTab, setActiveTab] = useState('recommendations'); // recommendations, parser, coverletter, chat

  // 1. Recommendations states
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // 2. Resume Parser states
  const [resumeText, setResumeText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // 3. Cover Letter states
  const [selectedJobId, setSelectedJobId] = useState('');
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [copied, setCopied] = useState(false);

  // 4. Chatbot states
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am your JobPortal AI Assistant. Ask me anything about matching jobs, companies, or career advice.' }
  ]);
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef(null);

  // Fetch recommendations on mount
  useEffect(() => {
    if (activeTab === 'recommendations') {
      fetchRecommendations();
    }
  }, [activeTab]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const response = await api.get('/ai/recommend-jobs');
      setRecommendations(response.data || []);
    } catch (error) {
      console.error('Failed to fetch recommendations', error);
      toast.error('Failed to load job recommendations.');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleParseResume = async () => {
    if (!resumeText.trim()) {
      toast.error('Please enter resume text first.');
      return;
    }
    setParsing(true);
    setParsedData(null);
    try {
      const response = await api.post('/ai/parse-resume', { text: resumeText });
      // Parsed data is returned as raw JSON string from AI, parse it
      try {
        const data = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
        setParsedData(data);
        toast.success('Resume parsed successfully!');
      } catch (parseErr) {
        console.error('AI JSON parsing failure, fallback to raw response', parseErr);
        toast.error('Resume parsed, but format was unconventional.');
      }
    } catch (error) {
      console.error('Parse resume error', error);
      toast.error('AI parsing failed.');
    } finally {
      setParsing(false);
    }
  };

  const handleSyncToProfile = async () => {
    if (!parsedData) return;
    setSavingProfile(true);
    try {
      const token = localStorage.getItem('token');
      // Prepare payload with parsed details
      const payload = {
        name: parsedData.name || user?.name,
        bio: parsedData.bio || '',
        location: parsedData.location || '',
        mobile: parsedData.mobile ? parseInt(parsedData.mobile, 10) : null
      };

      const response = await authApi.put('/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...user, ...response.data });
      toast.success('Profile synced with parsed resume data!');
    } catch (error) {
      console.error('Failed to sync to profile', error);
      toast.error('Failed to sync details to profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!selectedJobId) {
      toast.error('Please select or enter a Job ID.');
      return;
    }
    setGeneratingLetter(true);
    setCoverLetter('');
    try {
      const response = await api.post('/ai/cover-letter', { jobId: parseInt(selectedJobId, 10) });
      setCoverLetter(response.data.coverLetter || '');
      toast.success('Cover letter generated!');
    } catch (error) {
      console.error('Generate cover letter error', error);
      toast.error('Failed to generate cover letter.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleCopyLetter = () => {
    if (!coverLetter) return;
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Cover letter copied to clipboard!');
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setSendingChat(true);

    try {
      const response = await api.post('/ai/chat', { message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', text: response.data.reply || "I couldn't generate a reply." }]);
    } catch (error) {
      console.error('Chat error', error);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error answering your question. Please try again.' }]);
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-[var(--color-accent-indigo-light)] animate-pulse" />
              <h1 className="text-3xl font-black text-white uppercase tracking-tight">AI Assistant Hub</h1>
            </div>
            <p className="text-slate-400 font-medium mt-1">Supercharge your job hunt with smart recommendations, resume parsing, and RAG chat</p>
          </div>
          
          {/* Profile verification alert */}
          {user?.role === 'CANDIDATE' && (
            user.resumeUrl ? (
              <div className="flex items-center gap-1.5 px-4 py-2 text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl uppercase tracking-wider">
                <CheckCircle className="w-4 h-4" /> Verified candidate profile
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-4 py-2 text-xs font-black bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-xl uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" /> Unverified Profile (Please upload resume to apply)
              </div>
            )
          )}
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto whitespace-nowrap scrollbar-thin">
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'recommendations' 
                ? 'border-[var(--color-accent-indigo-light)] text-white' 
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Job Recommendations
          </button>
          <button
            onClick={() => setActiveTab('parser')}
            className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'parser' 
                ? 'border-[var(--color-accent-indigo-light)] text-white' 
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            AI Resume Parser
          </button>
          <button
            onClick={() => setActiveTab('coverletter')}
            className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'coverletter' 
                ? 'border-[var(--color-accent-indigo-light)] text-white' 
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            AI Cover Letter
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'chat' 
                ? 'border-[var(--color-accent-indigo-light)] text-white' 
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Interactive Bot (RAG)
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-[#020617] border border-white/10 shadow-2xl rounded-2xl p-6 md:p-8">
          
          {/* 1. recommendations */}
          {activeTab === 'recommendations' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-white uppercase tracking-tight">AI Tailored Matches</h3>
                <button
                  onClick={fetchRecommendations}
                  disabled={loadingRecs}
                  className="flex items-center gap-2 text-xs font-bold text-[var(--color-accent-indigo-light)] bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg hover:bg-indigo-500/20 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRecs ? 'animate-spin' : ''}`} />
                  Recalculate Matches
                </button>
              </div>

              {loadingRecs ? (
                <div className="flex justify-center py-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div>
                </div>
              ) : recommendations.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-xl bg-slate-900/10">
                  <Sparkles className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-400 font-bold text-lg">No matches calculated yet.</p>
                  <p className="text-slate-500 text-sm mt-1">Make sure you have added details/bio to your profile to get recommended jobs!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendations.map(job => (
                    <div key={job.id} className="bg-slate-950 border border-white/5 rounded-xl p-5 hover:border-[var(--color-accent-indigo-light)] transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-white text-lg tracking-tight line-clamp-1">{job.title}</h4>
                          <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                            Top Match
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs font-semibold mt-1">{job.companyName}</p>
                        
                        <div className="mt-4 space-y-2">
                          <div className="flex items-center text-xs text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 mr-2" />
                            {job.location}
                          </div>
                          <div className="flex items-center text-xs text-slate-300">
                            <DollarSign className="w-3.5 h-3.5 text-emerald-400 mr-2" />
                            {job.salary ? `$${job.salary.toLocaleString()}` : 'Not Specified'}
                          </div>
                          <div className="flex items-center text-xs text-slate-300">
                            <Briefcase className="w-3.5 h-3.5 text-purple-400 mr-2" />
                            {job.jobType}
                          </div>
                        </div>
                        
                        <p className="text-slate-400 text-xs mt-4 line-clamp-3 leading-relaxed">
                          {job.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/5 flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedJobId(job.id.toString());
                            setActiveTab('coverletter');
                          }}
                          className="flex-1 text-center py-2 px-3 rounded-lg border border-white/10 text-slate-300 font-bold text-xs hover:bg-white/5 hover:text-white transition-all uppercase"
                        >
                          Cover Letter
                        </button>
                        <a
                          href={`/jobs/${job.id}`}
                          className="flex-1 text-center py-2 px-3 rounded-lg bg-[var(--color-accent-indigo)] text-white font-bold text-xs hover:bg-[var(--color-accent-indigo-hover)] transition-all uppercase tracking-wide inline-flex items-center justify-center gap-1"
                        >
                          View Details <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. parser */}
          {activeTab === 'parser' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left input */}
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight mb-4">Paste Resume Text</h3>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your raw resume text here... AI will extract your name, email, bio, mobile, location, and skills automatically."
                  className="w-full h-80 bg-slate-900 border border-white/10 rounded-xl p-4 text-white text-sm outline-none focus:border-[var(--color-accent-indigo-light)] font-medium leading-relaxed"
                />
                <button
                  onClick={handleParseResume}
                  disabled={parsing}
                  className="w-full py-3.5 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white rounded-xl font-bold uppercase tracking-wider mt-4 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-55"
                >
                  {parsing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Parsing resume with AI...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" /> AI Parse Resume
                    </>
                  )}
                </button>
              </div>

              {/* Right results */}
              <div className="border border-white/5 rounded-xl bg-slate-950/40 p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight mb-4">AI Extraction Results</h3>
                  
                  {parsedData ? (
                    <div className="space-y-4">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Name</span>
                        <span className="text-white font-bold">{parsedData.name || 'Not extracted'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Email</span>
                        <span className="text-white font-bold">{parsedData.email || 'Not extracted'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Mobile</span>
                        <span className="text-white font-bold">{parsedData.mobile || 'Not extracted'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Location</span>
                        <span className="text-white font-bold">{parsedData.location || 'Not extracted'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Bio</span>
                        <p className="text-slate-300 text-sm leading-relaxed mt-1 font-medium">{parsedData.bio || 'Not extracted'}</p>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Skills</span>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(parsedData.skills || '').split(',').map((skill, i) => (
                            <span key={i} className="text-[10px] font-bold bg-indigo-500/10 text-[var(--color-accent-indigo-light)] border border-indigo-500/20 px-2.5 py-1 rounded-md uppercase">
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20 text-slate-500 font-bold">
                      Parsed resume output will appear here.
                    </div>
                  )}
                </div>

                {parsedData && (
                  <button
                    onClick={handleSyncToProfile}
                    disabled={savingProfile}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold uppercase tracking-wider mt-6 flex items-center justify-center gap-2 transition-all disabled:opacity-55"
                  >
                    {savingProfile ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Syncing...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" /> Sync Parsed Data to Profile
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 3. coverletter */}
          {activeTab === 'coverletter' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Job selection */}
              <div className="lg:col-span-1 space-y-6">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Select a Job</h3>
                  <p className="text-xs text-slate-400 font-medium mb-4">Input a Job ID or choose from your AI recommendations</p>
                  
                  <input
                    type="number"
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    placeholder="Enter Job ID"
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[var(--color-accent-indigo-light)] font-bold mb-4"
                  />

                  {recommendations.length > 0 && (
                    <div className="space-y-2">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Recommended Jobs</span>
                      {recommendations.map(job => (
                        <button
                          key={job.id}
                          onClick={() => setSelectedJobId(job.id.toString())}
                          className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition-all ${
                            selectedJobId === job.id.toString()
                              ? 'bg-indigo-500/10 border-[var(--color-accent-indigo-light)] text-white'
                              : 'bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <div className="font-bold">{job.title}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{job.companyName}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleGenerateCoverLetter}
                  disabled={generatingLetter}
                  className="w-full py-3.5 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white rounded-xl font-bold uppercase tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-55"
                >
                  {generatingLetter ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Generating cover letter...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> AI Generate Cover Letter
                    </>
                  )}
                </button>
              </div>

              {/* Cover Letter Output */}
              <div className="lg:col-span-2 border border-white/10 rounded-xl bg-slate-950 p-6 flex flex-col justify-between min-h-[400px]">
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
                    <h3 className="text-lg font-black text-white uppercase tracking-tight">Tailored Cover Letter</h3>
                    {coverLetter && (
                      <button
                        onClick={handleCopyLetter}
                        className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition-all bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>

                  {coverLetter ? (
                    <div className="text-slate-300 text-sm leading-relaxed font-medium whitespace-pre-wrap">
                      {coverLetter}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-500 font-bold">
                      <Sparkles className="w-8 h-8 text-slate-600 mb-2 animate-bounce" />
                      Select a job and click Generate to create cover letter
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. chat */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[520px] bg-slate-950/40 border border-white/5 rounded-xl overflow-hidden justify-between">
              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-start gap-2.5 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-white/15 text-indigo-400'
                      }`}>
                        {msg.role === 'user' ? 'ME' : <Bot className="w-4 h-4" />}
                      </div>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed font-medium whitespace-pre-wrap ${
                        msg.role === 'user' 
                          ? 'bg-[var(--color-accent-indigo)] text-white rounded-tr-none' 
                          : 'bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none'
                      }`}>
                        {formatMessage(msg.text)}
                      </div>
                    </div>
                  </div>
                ))}
                {sendingChat && (
                  <div className="flex justify-start">
                    <div className="flex items-start gap-2.5 max-w-[80%]">
                      <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/15 text-indigo-400 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-900 border border-white/5 text-slate-500 rounded-tl-none text-sm inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce"></span>
                        <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce delay-100"></span>
                        <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce delay-200"></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendChat} className="p-4 border-t border-white/10 bg-slate-950 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about active jobs, remote hiring positions, salary ranges, etc..."
                  className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm outline-none focus:border-[var(--color-accent-indigo-light)] font-medium"
                />
                <button
                  type="submit"
                  disabled={sendingChat || !chatInput.trim()}
                  className="bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white px-5 rounded-xl flex items-center justify-center transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </ProtectedRoute>
  );
}
