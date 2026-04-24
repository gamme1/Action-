import React, { useState } from 'react';
import { Flame, Trophy, Clock, MoreHorizontal, CheckCircle2, Circle, Plus, Utensils, Sparkles, Brain, AlarmClock, X, Grid, ChevronRight, ChevronDown, MessageSquare, ChevronUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigation } from '../App';
import { useTasks, isTaskActiveOnDate, isTaskCompletedOnDate, getLocalYMD } from '../contexts/TasksContext';
import { useHabits } from '../contexts/HabitsContext';

const data = [
  { day: 'Mon', focus: 120 },
  { day: 'Tue', focus: 90 },
  { day: 'Wed', focus: 150 },
  { day: 'Thu', focus: 200 },
  { day: 'Fri', focus: 180 },
  { day: 'Sat', focus: 60 },
  { day: 'Sun', focus: 0 },
];

export function Dashboard() {
  const { setActiveTab } = useNavigation();
  const { tasks, toggleTask, toggleSubtask } = useTasks();
  const { habits } = useHabits();
  
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isFocusTrendVisible, setIsFocusTrendVisible] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const todayStr = getLocalYMD(new Date());
  
  // Dashboard should only show tasks active specifically today 
  const todaysTasks = tasks.filter(t => isTaskActiveOnDate(t, todayStr));
  todaysTasks.sort((a, b) => a.time.localeCompare(b.time));

  // Filter tasks out of the dashboard view if they are completed
  const todaysRemainingTasks = todaysTasks.filter(t => !isTaskCompletedOnDate(t, todayStr));

  // Today's specific stats (optional if used elsewhere)
  const todaysCompleted = todaysTasks.filter(t => isTaskCompletedOnDate(t, todayStr)).length;
  const todaysTotal = todaysTasks.length;

  // All Tasks stats (for Task Score)
  const allTasksCompleted = tasks.filter(t => isTaskCompletedOnDate(t, todayStr)).length;
  const allTotalTasks = tasks.length;
  const allCompletionPercentage = allTotalTasks > 0 ? Math.round((allTasksCompleted / allTotalTasks) * 100) : 0;
  
  // Habit Stats
  const { getHabitStats } = useHabits();
  const { percentage: habitCompletionPercentage, completed: habitsCompleted, total: totalHabits } = getHabitStats();
  
  const fabMenu = [
    { label: 'Add Task', icon: Plus, onClick: () => setActiveTab('tasks', 'CREATE_TASK') },
    { label: 'Smart Alarm', icon: AlarmClock, onClick: () => setActiveTab('tools') },
    { label: 'Timer', icon: Clock, onClick: () => setActiveTab('tasks') },
    { label: 'Growth Games', icon: Brain, onClick: () => setActiveTab('tools', 'OPEN_MIND_GAMES') },
    { label: 'AI Assistants', icon: Sparkles, onClick: () => setActiveTab('tools') },
    { label: 'Food Scanner', icon: Utensils, onClick: () => setActiveTab('tools') },
  ];

  // Circle Math
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (allCompletionPercentage / 100) * circumference;

  return (
    <div className="flex flex-col min-h-full pb-8">
      {/* Header */}
      <div className="bg-neutral-900 text-white px-5 pt-6 pb-4 rounded-b-3xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Action</h1>
            <p className="text-neutral-400 text-xs mt-0.5">Let's go!</p>
          </div>
          <div className="size-9 rounded-full bg-neutral-800 border p-0.5 overflow-hidden border-neutral-700">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=27272a" alt="User Avatar" className="w-full h-full rounded-full" />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="bg-orange-500/20 p-1.5 rounded-xl text-orange-500">
              <Flame size={16} className="fill-orange-500" />
            </div>
            <div>
              <div className="text-lg font-bold leading-tight">12</div>
              <div className="text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">Day Streak</div>
            </div>
          </div>
          
          <div className="h-6 w-px bg-neutral-800" />
          
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-500/20 p-1.5 rounded-xl text-blue-400">
              <Trophy size={16} className="fill-blue-400/50" />
            </div>
            <div>
              <div className="text-lg font-bold leading-tight">Lvl 4</div>
              <div className="text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">Rank</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-6 space-y-6">
        {/* Progress Overview */}
        <section>
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-lg font-bold">Daily Overview</h2>
          </div>
          
          <div className="flex flex-col gap-3">
            {/* Master Dashboard Controller */}
            <div 
              onClick={() => setActiveTab('tools')}
              className="bg-white p-4 px-5 rounded-3xl shadow-sm border border-neutral-100 flex justify-between items-center cursor-pointer active:scale-95 transition-transform"
            >
              <div className="flex items-center gap-3">
                 <div className="bg-neutral-900 text-white p-2.5 rounded-xl shadow-md cursor-pointer">
                   <Grid size={20} />
                 </div>
                 <div>
                   <h3 className="font-bold text-neutral-900 leading-tight">Dashboard for all</h3>
                   <p className="text-[11px] font-medium text-neutral-500 mt-0.5">Games, system, & settings</p>
                 </div>
              </div>
              <button className="bg-neutral-50 p-2 rounded-full text-neutral-400">
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Scores Row */}
            <div className="grid grid-cols-2 gap-3">
              {/* Task Score */}
              <div className="bg-white px-4 py-5 rounded-3xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <h3 className="font-bold text-[11px] text-neutral-400 uppercase tracking-widest mb-4">Task Score</h3>
                
                <div className="relative flex items-center justify-center shrink-0 mb-3">
                  <svg className="transform -rotate-90 w-[72px] h-[72px]">
                    <circle cx="36" cy="36" r={30} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-neutral-100" />
                    <motion.circle 
                      cx="36" cy="36" r={30} 
                      stroke="currentColor" strokeWidth="6" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 30} 
                      initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                      animate={{ strokeDashoffset: (2 * Math.PI * 30) - (allCompletionPercentage / 100) * (2 * Math.PI * 30) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      strokeLinecap="round" 
                      className="text-blue-600" 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-neutral-900 font-bold text-sm leading-none">{allCompletionPercentage}%</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-neutral-800 text-[13px] leading-tight mb-1">
                    {allCompletionPercentage === 100 ? "All done!" : "Keep it up!"}
                  </h4>
                  <p className="text-[10px] text-neutral-500 font-medium">
                    {allTasksCompleted}/{allTotalTasks} tasks
                  </p>
                </div>
              </div>

              {/* Habit Score */}
              <div className="bg-white px-4 py-5 rounded-3xl shadow-sm border border-neutral-100 flex flex-col items-center text-center">
                <h3 className="font-bold text-[11px] text-neutral-400 uppercase tracking-widest mb-4">Habit Score</h3>
                
                <div className="relative flex items-center justify-center shrink-0 mb-3">
                  <svg className="transform -rotate-90 w-[72px] h-[72px]">
                    <circle cx="36" cy="36" r={30} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-neutral-100" />
                    <motion.circle 
                      cx="36" cy="36" r={30} 
                      stroke="currentColor" strokeWidth="6" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 30} 
                      initial={{ strokeDashoffset: 2 * Math.PI * 30 }}
                      animate={{ strokeDashoffset: (2 * Math.PI * 30) - (habitCompletionPercentage / 100) * (2 * Math.PI * 30) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      strokeLinecap="round" 
                      className="text-emerald-500" 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-neutral-900 font-bold text-sm leading-none">{habitCompletionPercentage}%</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-neutral-800 text-[13px] leading-tight mb-1">
                    {habitCompletionPercentage === 100 ? "Perfect!" : "Awesome!"}
                  </h4>
                  <p className="text-[10px] text-neutral-500 font-medium">{habitsCompleted}/{totalHabits} tracked</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Coach & My Habits */}
        <section>
          <div className="grid grid-cols-2 gap-3">
            {/* AI Coach */}
            <div 
              onClick={() => setActiveTab('tools')}
              className="bg-black p-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-neutral-900 flex flex-col justify-between items-start cursor-pointer active:scale-95 transition-transform h-[130px]"
            >
              <div className="bg-neutral-800 p-2.5 rounded-2xl">
                <MessageSquare size={22} className="text-white" />
              </div>
              <div className="w-full flex justify-between items-end">
                 <div>
                   <h3 className="font-bold text-white text-[15px] leading-tight mb-0.5">AI Coach</h3>
                   <p className="text-[10px] font-medium text-neutral-400">Chat & guidance</p>
                 </div>
                 <button className="bg-neutral-800 p-1.5 rounded-full text-white mb-1">
                   <ChevronRight size={14} />
                 </button>
              </div>
            </div>

            {/* My Habits */}
            <div 
              onClick={() => setActiveTab('habits')}
              className="bg-blue-600 p-4 rounded-3xl shadow-md border border-blue-500 flex flex-col justify-between items-start cursor-pointer active:scale-95 transition-transform h-[130px]"
            >
              <div className="bg-blue-500 p-2.5 rounded-2xl">
                <Flame size={22} className="text-white" />
              </div>
              <div className="w-full flex justify-between items-end">
                 <div>
                   <h3 className="font-bold text-white text-[15px] leading-tight mb-0.5">My Habits</h3>
                   <p className="text-[10px] font-medium text-blue-100">Track routines</p>
                 </div>
                 <button className="bg-blue-500 p-1.5 rounded-full text-white mb-1">
                   <ChevronRight size={14} />
                 </button>
              </div>
            </div>
          </div>
        </section>

        {/* Weekly Chart */}
        <section>
          <button 
            onClick={() => setIsFocusTrendVisible(!isFocusTrendVisible)}
            className="flex items-center gap-2 mb-4 group active:scale-95 transition-transform"
          >
            <h2 className="text-lg font-bold">Focus Trend</h2>
            <ChevronDown 
              size={18} 
              className={`text-neutral-400 transition-transform ${isFocusTrendVisible ? 'rotate-180' : ''}`} 
            />
          </button>
          
          <AnimatePresence>
            {isFocusTrendVisible && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-white p-5 rounded-3xl border border-neutral-100 shadow-sm h-48 w-full mb-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                      <Tooltip 
                        cursor={false} 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="focus" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorFocus)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Today's Tasks */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Today's Tasks</h2>
            {todaysCompleted > 0 && (
               <span className="text-xs font-bold text-neutral-400">
                 {todaysCompleted} completed
               </span>
            )}
          </div>
          <div className="space-y-3">
            {todaysRemainingTasks.length > 0 ? (
              todaysRemainingTasks.map((task) => {
                const isExpanded = expandedTaskId === task.id;
                const isCompleted = isTaskCompletedOnDate(task, todayStr);
                
                return (
                  <div 
                    key={task.id}
                    className={`bg-white p-4 rounded-3xl border transition-all ${
                      isCompleted ? 'border-neutral-200 opacity-60' : 'border-neutral-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className="pt-1 flex-shrink-0"
                      >
                        {isCompleted ? (
                          <CheckCircle2 size={24} className="fill-neutral-900 border-none text-white" />
                        ) : (
                          <Circle size={24} className="text-neutral-300" />
                        )}
                      </button>
                      
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => {
                          if (task.subtasks && task.subtasks.length > 0) {
                            setExpandedTaskId(isExpanded ? null : task.id);
                          }
                        }}
                      >
                        <h4 className={`font-bold ${isCompleted ? 'line-through text-neutral-500' : 'text-neutral-900'}`}>
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-neutral-500">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {task.time}
                          </span>
                          <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
                            {task.category}
                          </span>
                          {task.subtasks && task.subtasks.length > 0 && (
                            <span className="flex items-center gap-1 bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-md">
                              {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} subtasks
                              {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                            </span>
                          )}
                        </div>

                        {/* Inline Expandable Subtasks */}
                        {isExpanded && task.subtasks && task.subtasks.length > 0 && (
                          <div className="mt-4 space-y-2 pl-2 border-l-[3px] border-neutral-100" onClick={(e) => e.stopPropagation()}>
                            {task.subtasks.map(st => (
                              <div key={st.id} className="flex items-center gap-3">
                                <button onClick={() => toggleSubtask(task.id, st.id)}>
                                  {st.completed ? (
                                    <CheckCircle2 size={16} className="fill-blue-600 border-none text-white transition-transform" />
                                  ) : (
                                    <Circle size={16} className="text-neutral-300 hover:text-blue-600 transition-colors" />
                                  )}
                                </button>
                                <span className={`text-xs font-semibold ${st.completed ? 'line-through text-neutral-400' : 'text-neutral-700'}`}>
                                  {st.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <button className="text-neutral-400 p-1">
                        <MoreHorizontal size={20} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 bg-white rounded-3xl border border-neutral-100 shadow-sm">
                <p className="text-neutral-500 font-medium">No tasks for today.</p>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* FAB Overlay Background */}
      <AnimatePresence>
        {isFabOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFabOpen(false)}
            className="fixed inset-0 sm:absolute sm:inset-0 bg-white/80 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      {/* Floating Action Menu */}
      <div className="fixed bottom-[90px] right-6 sm:absolute sm:bottom-[90px] z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {isFabOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.9 }}
              className="flex flex-col gap-3 mb-2"
            >
              {fabMenu.map((action, i) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 justify-end"
                >
                  <span className="bg-white px-3 py-1.5 rounded-xl font-bold text-sm shadow-md border border-neutral-100">
                    {action.label}
                  </span>
                  <button 
                    onClick={() => {
                      action.onClick();
                      setIsFabOpen(false);
                    }}
                    className="bg-white p-3 rounded-full shadow-lg border border-neutral-100 text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    <action.icon size={20} />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setIsFabOpen(!isFabOpen)}
          className={`p-4 rounded-full shadow-xl transition-all duration-300 ${
            isFabOpen ? 'bg-neutral-800 text-white rotate-45' : 'bg-blue-600 text-white hover:scale-105'
          }`}
        >
          {isFabOpen ? <X size={24} /> : <Plus size={24} />}
        </button>
      </div>

    </div>
  );
}
