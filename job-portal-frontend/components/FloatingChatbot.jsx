'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/axios';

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

export default function FloatingChatbot() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi there! Ask me any questions about job listings, salaries, or remote positions!' }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Don't render chatbot if user is not authenticated
  if (!user) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setSending(true);

    try {
      const response = await api.post('/ai/chat', { message: userText });
      setMessages(prev => [...prev, { role: 'assistant', text: response.data.reply || "I couldn't get a response." }]);
    } catch (error) {
      console.error('Chatbot request error', error);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error connecting to AI. Please try again.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20"
          title="Open AI Job Assistant"
        >
          <Bot className="w-6 h-6 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-[360px] h-[480px] bg-[#020617]/95 border border-white/10 rounded-2xl shadow-2xl flex flex-col justify-between overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-slate-900 border-b border-white/10 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-accent-indigo-light)]" />
              <div>
                <h4 className="text-white text-xs font-black uppercase tracking-wider">JobPortal Assistant</h4>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Active RAG Bot</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] ${
                    msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-indigo-400'
                  }`}>
                    {msg.role === 'user' ? 'ME' : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`p-3 rounded-xl text-xs leading-relaxed font-semibold whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[var(--color-accent-indigo)] text-white rounded-tr-none'
                      : 'bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none'
                  }`}>
                    {formatMessage(msg.text)}
                  </div>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="flex items-start gap-2 max-w-[85%]">
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-indigo-400 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-white/5 text-slate-500 rounded-tl-none text-xs inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce delay-75"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce delay-150"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-slate-900 flex gap-1.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about active jobs..."
              className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white text-xs outline-none focus:border-[var(--color-accent-indigo-light)] font-semibold"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white px-3.5 rounded-lg flex items-center justify-center transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
