import React, { useState } from 'react';
import { PenTool, Smile, Meh, Frown, Plus, Calendar, Mic, CheckSquare, Paperclip, PlayCircle } from 'lucide-react';

export function Journal() {
  const [activeMood, setActiveMood] = useState<string | null>('good');
  const [isRecording, setIsRecording] = useState(false);

  const moods = [
    { id: 'great', icon: Smile, color: 'text-green-500', bg: 'bg-green-100' },
    { id: 'good', icon: Smile, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { id: 'okay', icon: Meh, color: 'text-yellow-500', bg: 'bg-yellow-100' },
    { id: 'bad', icon: Frown, color: 'text-orange-500', bg: 'bg-orange-100' },
    { id: 'awful', icon: Frown, color: 'text-red-500', bg: 'bg-red-100' },
  ];

  const entries = [
    { 
      id: 1, 
      date: 'Today, 8:00 PM', 
      excerpt: 'Had a really productive day. Finished the book...', 
      mood: 'good',
      hasAudio: true,
      tasks: [
        { label: "Reflect on chapter 3", completed: true }
      ]
    },
    { 
      id: 2, 
      date: 'Yesterday', 
      excerpt: 'Felt a bit anxious in the morning but the AI coach helped.', 
      mood: 'okay',
      hasAudio: false,
      tasks: []
    },
  ];

  return (
    <div className="flex flex-col min-h-full pb-10 pt-10 px-5">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Journal</h1>
        <p className="text-neutral-500 font-medium">Clear your mind</p>
      </div>

      {/* Mood Tracker */}
      <section className="bg-white p-5 rounded-3xl border border-neutral-100 shadow-sm mb-6">
        <h2 className="font-bold text-lg mb-4 text-center">How are you feeling?</h2>
        <div className="flex justify-between px-2">
          {moods.map((mood) => {
            const isActive = activeMood === mood.id;
            return (
              <button
                key={mood.id}
                onClick={() => setActiveMood(mood.id)}
                className={`flex flex-col items-center gap-2 transition-transform ${isActive ? 'scale-110' : 'opacity-50 grayscale hover:grayscale-0'}`}
              >
                <div className={`p-3 rounded-full ${isActive ? mood.bg : 'bg-neutral-100'}`}>
                  <mood.icon size={28} className={isActive ? mood.color : 'text-neutral-500'} />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Quick Entry Canvas */}
      <section className="mb-8">
        <div className="relative bg-white border border-neutral-200 rounded-3xl overflow-hidden focus-within:ring-2 focus-within:ring-neutral-900 focus-within:border-transparent transition-all shadow-sm">
          <textarea 
            placeholder="What's on your mind? Start typing..."
            className="w-full h-32 p-5 pb-0 resize-none focus:outline-none text-neutral-800 placeholder:text-neutral-400 bg-transparent"
          ></textarea>
          
          <div className="flex justify-between items-center p-3 px-4 bg-white/50">
            <div className="flex gap-2">
              <button className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors">
                <CheckSquare size={20} />
              </button>
              <button 
                onClick={() => setIsRecording(!isRecording)}
                className={`p-2 rounded-xl transition-colors ${isRecording ? 'text-red-500 bg-red-50 animate-pulse' : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100'}`}
              >
                <Mic size={20} />
              </button>
              <button className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors">
                <Paperclip size={20} />
              </button>
            </div>
            
            <button className="bg-neutral-900 text-white p-2.5 px-4 rounded-xl shadow-lg flex items-center gap-2 font-semibold text-sm active:scale-95 transition-transform">
              <PenTool size={16} /> Save
            </button>
          </div>
        </div>
      </section>

      {/* Previous Entries */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Recent Entries</h2>
          <button className="text-blue-600 font-semibold text-sm">View All</button>
        </div>
        <div className="space-y-3">
          {entries.map(entry => (
            <div key={entry.id} className="bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col gap-3">
              <div className="flex gap-4 items-start">
                <div className="bg-neutral-100 p-3 flex-shrink-0 rounded-2xl text-neutral-500">
                  <Calendar size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-neutral-400 mb-1 uppercase tracking-wide">{entry.date}</h4>
                  <p className="text-sm font-medium text-neutral-900 leading-snug">{entry.excerpt}</p>
                </div>
              </div>
              
              {/* Media & Tasks Preview */}
              {(entry.hasAudio || (entry.tasks && entry.tasks.length > 0)) && (
                <div className="pl-16 pt-1 flex gap-2 overflow-hidden">
                  {entry.hasAudio && (
                    <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold max-w-fit cursor-pointer hover:bg-blue-100">
                      <PlayCircle size={14} /> Voice Note
                    </div>
                  )}
                  {entry.tasks && entry.tasks.length > 0 && (
                    <div className="flex items-center gap-1.5 bg-neutral-100 text-neutral-600 px-3 py-1.5 rounded-lg text-xs font-bold max-w-fit">
                      <CheckSquare size={14} /> {entry.tasks.length} task(s)
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
