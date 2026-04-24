import React, { useState } from 'react';
import { Plus, Flame, MoreHorizontal, CheckCircle2, Circle, ArrowLeft, Trophy, Zap, Target, Star } from 'lucide-react';
import { useNavigation } from '../App';
import { useHabits, isHabitCompleted, isHabitActive, getRankForPoints } from '../contexts/HabitsContext';
import { motion, AnimatePresence } from 'motion/react';

export function Habits() {
  const { setActiveTab } = useNavigation();
  const { habits, addHabit: contextAddHabit, trackHabit, points, getHabitStats } = useHabits();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formFrequency, setFormFrequency] = useState('Daily');

  const addHabit = () => {
    if (!formTitle.trim()) return;
    
    contextAddHabit({
      title: formTitle,
      frequency: formFrequency
    });
    
    // Reset
    setFormTitle('');
    setFormFrequency('Daily');
    setIsModalOpen(false);
  };

  const { percentage, completed, total } = getHabitStats();
  const rank = getRankForPoints(points);
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="flex flex-col min-h-full bg-neutral-50 pb-8">
      {/* Header Area */}
      <div className="bg-blue-600 text-white px-5 pt-6 pb-5 rounded-b-3xl shadow-md sticky top-0 z-10 transition-all">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>
            <h1 className="text-lg font-bold tracking-tight">My Habits</h1>
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full border border-white/20">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-bold">{points}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 gap-4">
          <div>
            <h2 className="text-2xl font-black mb-0.5 leading-none">{percentage}%</h2>
            <p className="text-blue-200 text-xs font-medium">Daily score</p>
          </div>
          
          <div className="flex-1 bg-white/10 backdrop-blur-md px-3 py-2.5 rounded-2xl border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
               <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-black text-xs">
                 {rank.level}
               </div>
               <div>
                 <div className="text-xs font-bold leading-tight">{rank.title}</div>
                 <div className="text-[9px] text-blue-200 leading-tight">{rank.next - points} pts to level up</div>
               </div>
            </div>
            <div className="w-16 h-1.5 bg-black/20 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-yellow-400 rounded-full" 
                 style={{ width: `${(points / rank.next) * 100}%` }} 
               />
            </div>
          </div>

          <div className="bg-blue-500/50 px-3 py-2 rounded-2xl backdrop-blur-sm border border-blue-400/50 flex flex-col items-center justify-center shrink-0">
             <Trophy size={16} className={percentage === 100 && total > 0 ? 'text-yellow-400' : 'text-blue-200'} />
             <span className="text-[10px] font-bold mt-1 text-white">{completed}/{total}</span>
          </div>
        </div>
      </div>

      {/* Habits List */}
      <div className="px-5 mt-6 flex-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-widest">Active Tracking</h2>
        </div>

        <div className="space-y-4">
          {habits.map((habit) => {
            const isCompleted = isHabitCompleted(habit, todayStr);
            const isActive = isHabitActive(habit, todayStr);

            return (
              <motion.div 
                key={habit.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 items-center rounded-3xl border transition-all flex gap-4 ${
                  !isActive ? 'bg-neutral-100 border-neutral-200 opacity-60 grayscale-[0.5]' :
                  isCompleted ? 'bg-neutral-50 border-neutral-200 shadow-sm' : 
                  'bg-white border-neutral-200 shadow-sm shadow-blue-100/50'
                }`}
              >
                <button 
                  onClick={() => trackHabit(habit.id)}
                  disabled={isCompleted || !isActive}
                  className={`p-1 flex-shrink-0 transition-transform active:scale-90 disabled:active:scale-100 ${
                    isCompleted ? 'text-neutral-400' : 
                    !isActive ? 'text-neutral-300' : 'text-neutral-300 hover:text-blue-500'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={32} className="fill-neutral-400 border-none text-neutral-100" />
                  ) : (
                    <Circle size={32} />
                  )}
                </button>
                
                <div className="flex-1">
                  <h4 className={`font-bold text-lg ${
                    isCompleted ? 'text-neutral-400 line-through' : 
                    !isActive ? 'text-neutral-500' : 'text-neutral-900'
                  }`}>
                    {habit.title}
                  </h4>
                  <div className="flex gap-2 items-center mt-1">
                    <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md ${
                      isActive && !isCompleted ? 'text-orange-500 bg-orange-50' : 'text-neutral-500 bg-neutral-200/50'
                    }`}>
                       <Flame size={12} className={isActive && !isCompleted ? 'fill-orange-500' : 'fill-neutral-400'} />
                       {habit.streak} Day
                    </span>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase">
                      {habit.frequency}
                    </span>
                    {!isActive && (
                      <span className="text-[10px] font-bold text-neutral-400 uppercase border border-neutral-200 px-1.5 rounded">
                        Tomorrow
                      </span>
                    )}
                  </div>
                </div>

                <button className="text-neutral-400 p-2 disabled:opacity-50" disabled={isCompleted}>
                  <MoreHorizontal size={20} />
                </button>
              </motion.div>
            );
          })}

          {habits.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-neutral-300">
               <Target size={40} className="mx-auto text-neutral-300 mb-3" />
               <h3 className="font-bold text-neutral-700">No habits tracked</h3>
               <p className="text-sm text-neutral-400 mt-1">Ready to build something new?</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Add Button for Habits */}
      <div className="fixed bottom-[100px] right-6 sm:absolute sm:bottom-[100px] z-20">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-neutral-900 hover:bg-black text-white p-4 rounded-full shadow-xl shadow-neutral-900/20 active:scale-95 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Create Habit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 sm:absolute sm:inset-0 bg-neutral-900/40 backdrop-blur-sm z-50"
            />
            
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed sm:absolute bottom-0 w-full bg-white rounded-t-[2.5rem] z-50 overflow-y-auto max-h-[90vh] shadow-2xl pb-[env(safe-area-inset-bottom)]"
            >
              <div className="p-6 pb-20">
                <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-6" />
                
                <h3 className="text-xl font-bold mb-6">Create New Habit</h3>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">Habit Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Read 10 Pages..."
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      onKeyDown={(e) => { if(e.key === 'Enter') addHabit(); }}
                      className="w-full bg-neutral-100 p-4 rounded-2xl font-bold text-neutral-900 outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-lg"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">Frequency</label>
                    <div className="grid grid-cols-3 gap-2">
                       {['Daily', 'Weekly', 'Weekdays'].map(f => (
                         <button
                           key={f}
                           onClick={() => setFormFrequency(f)}
                           className={`p-3 rounded-2xl font-bold text-sm transition-all ${
                             formFrequency === f ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-neutral-100 text-neutral-600'
                           }`}
                         >
                           {f}
                         </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <button 
                      onClick={addHabit}
                      className="w-full bg-neutral-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-neutral-900/20 active:scale-[0.98] transition-transform"
                    >
                      Create Habit
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
