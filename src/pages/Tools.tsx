import React, { useState, useEffect } from 'react';
import { PenTool, Brain, Image as ImageIcon, Shirt, Utensils, Lock, MessageSquare, Mic, Gamepad2, Sparkles, ChevronRight, AlarmClock } from 'lucide-react';
import { MindGamesHub } from '../components/games/MindGamesHub';
import { useNavigation } from '../App';

export function Tools() {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const { navigationAction, setNavigationAction } = useNavigation();

  useEffect(() => {
    if (navigationAction === 'OPEN_MIND_GAMES') {
      setActiveTool('Mind Games');
      setTimeout(() => setNavigationAction(''), 100);
    }
  }, [navigationAction]);

  if (activeTool === 'Mind Games') {
    return <MindGamesHub onClose={() => setActiveTool(null)} />;
  }

  const tools = [
    {
      category: 'AI Assistants',
      items: [
        { icon: Sparkles, label: 'AI Coach', desc: 'Personalized advice & chat', color: 'bg-purple-100 text-purple-600' },
        { icon: ImageIcon, label: 'Face Analyzer', desc: 'Skin & symmetry check', color: 'bg-pink-100 text-pink-600' },
        { icon: Shirt, label: 'Outfit Matcher', desc: 'Style recommendations', color: 'bg-orange-100 text-orange-600' },
        { icon: Utensils, label: 'Food Scanner', desc: 'Calorie & macro estimation', color: 'bg-emerald-100 text-emerald-600' }
      ]
    },
    {
      category: 'Growth Games',
      items: [
        { icon: Brain, label: 'Mind Games', desc: 'Cognitive training & logic', color: 'bg-blue-100 text-blue-600' },
        { icon: MessageSquare, label: 'Social Simulator', desc: 'Communication skills', color: 'bg-indigo-100 text-indigo-600' },
        { icon: Mic, label: 'Voice Training', desc: 'Confidence & articulation', color: 'bg-rose-100 text-rose-600' },
        { icon: Gamepad2, label: 'Anxiety Buster', desc: 'Calm down minigames', color: 'bg-sky-100 text-sky-600' }
      ]
    },
    {
      category: 'Digital Detox & Utility',
      items: [
        { icon: Lock, label: 'App Blocker', desc: 'Lock social media addictions', color: 'bg-neutral-800 text-white' },
        { icon: AlarmClock, label: 'Smart Alarm', desc: 'Wake up optimization', color: 'bg-yellow-100 text-yellow-600' }
      ]
    }
  ];

  return (
    <div className="flex flex-col min-h-full pb-10 pt-10 px-5">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Explore Tools</h1>
        <p className="text-neutral-500 font-medium">Level up your life with AI & Games</p>
      </div>

      <div className="space-y-8">
        {tools.map((section, idx) => (
          <div key={idx}>
            <h2 className="text-lg font-bold mb-4">{section.category}</h2>
            <div className="grid grid-cols-2 gap-3">
              {section.items.map((tool, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveTool(tool.label)}
                  className="bg-white p-4 rounded-3xl border border-neutral-100 shadow-sm text-left active:scale-95 transition-transform flex flex-col justify-between min-h-[140px]"
                >
                  <div className={`p-3 rounded-2xl w-fit mb-4 ${tool.color}`}>
                    <tool.icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[15px] mb-1 leading-tight text-neutral-900">{tool.label}</h3>
                    <p className="text-[11px] font-medium text-neutral-500 leading-snug">{tool.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Full width banner for AI Coach */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-3xl p-6 relative overflow-hidden">
          <div className="relative z-10">
            <span className="bg-white/20 px-3 py-1 text-xs font-bold rounded-lg inline-block mb-3 backdrop-blur-sm">PRO FEATURE</span>
            <h3 className="text-2xl font-bold mb-2">Need advice?</h3>
            <p className="text-purple-100 text-sm mb-5 w-4/5">Chat with your AI coach to overcome procrastination or anxiety instantly.</p>
            <button className="bg-white text-purple-600 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm">
              Start Chat <ChevronRight size={16} />
            </button>
          </div>
          <Sparkles size={140} className="absolute -right-10 -bottom-10 opacity-10 text-white mix-blend-overlay" />
        </div>
      </div>
    </div>
  );
}
