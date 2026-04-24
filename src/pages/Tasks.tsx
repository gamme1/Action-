import React, { useState, useEffect } from 'react';
import { Plus, Clock, MoreHorizontal, CheckCircle2, Circle, Search, X, Bell, Calendar, AlignLeft, Tag, Trash2 } from 'lucide-react';
import { useTasks, Task, Subtask, isTaskCompletedOnDate, isTaskActiveOnDate, getLocalYMD } from '../contexts/TasksContext';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigation } from '../App';

export function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask, toggleSubtask } = useTasks();
  const { navigationAction, setNavigationAction } = useNavigation();
  
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const today = new Date();
  const todayStr = getLocalYMD(today);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Growth');
  const [formTime, setFormTime] = useState('09:00');
  const [formDate, setFormDate] = useState(todayStr);
  const [formRepetition, setFormRepetition] = useState<'Once' | 'Daily' | 'Weekly' | 'Weekdays'>('Once');
  const [formAlarm, setFormAlarm] = useState(false);
  const [formNote, setFormNote] = useState('');
  
  const [formSubtasks, setFormSubtasks] = useState<Subtask[]>([]);
  const [subtaskInput, setSubtaskInput] = useState('');
  
  const [categoryInput, setCategoryInput] = useState('');

  const filters = ['All', 'Daily', 'Today', 'Tomorrow', 'Next Week'];

  const tmrwDate = new Date();
  tmrwDate.setDate(tmrwDate.getDate() + 1);
  const tomorrowStr = getLocalYMD(tmrwDate);
  
  const nextWeekDate = new Date();
  nextWeekDate.setDate(nextWeekDate.getDate() + 7);
  const nextWeekStr = getLocalYMD(nextWeekDate);

  const filteredTasks = tasks.filter(task => {
    let matchesFilter = false;
    
    if (activeFilter === 'All') {
      matchesFilter = true;
    }
    else if (activeFilter === 'Daily') {
      matchesFilter = task.repetition === 'Daily';
    }
    else if (activeFilter === 'Today') {
      matchesFilter = isTaskActiveOnDate(task, todayStr);
    }
    else if (activeFilter === 'Tomorrow') {
      matchesFilter = isTaskActiveOnDate(task, tomorrowStr);
    }
    else if (activeFilter === 'Next Week') {
      // For 'Next Week', we can check if it's active on ANY day in the next 7 days, 
      // or simply rely on whether it falls in the window.
      matchesFilter = false;
      for (let i = 1; i <= 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        if (isTaskActiveOnDate(task, getLocalYMD(d))) {
          matchesFilter = true;
          break;
        }
      }
    }

    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  filteredTasks.sort((a, b) => {
    const dateA = a.date || '';
    const dateB = b.date || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    return a.time.localeCompare(b.time);
  });

  const remainingCount = filteredTasks.filter(t => !isTaskCompletedOnDate(t, todayStr)).length;

  const addSubtask = () => {
    if (!subtaskInput.trim()) return;
    setFormSubtasks([...formSubtasks, { id: Date.now().toString(), title: subtaskInput.trim(), completed: false }]);
    setSubtaskInput('');
  };

  const removeSubtask = (id: string) => {
    setFormSubtasks(formSubtasks.filter(s => s.id !== id));
  };

  const baseCategories = ['Growth', 'Health', 'Mind', 'Focus', 'Maintenance', 'Work', 'Fun'];
  // Derive all unique categories created by user
  const uniqueCategories = Array.from(new Set(tasks.map(t => t.category)));
  const allCategories = Array.from(new Set([...baseCategories, ...uniqueCategories]));

  const addCategory = () => {
    if (categoryInput.trim()) {
      setFormCategory(categoryInput.trim());
      setCategoryInput('');
    }
  };

  const loadInitialData = () => {
    // If we wanted to load specific task logic
  };

  useEffect(() => {
    if (navigationAction === 'CREATE_TASK') {
      openAddModal();
      // Reset action so it doesn't reopen if they leave and return.
      // But only after opening the modal, to clear the intent.
      setTimeout(() => setNavigationAction(''), 100);
    }
  }, [navigationAction]);

  const openAddModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormCategory('Growth');
    setFormTime('09:00');
    setFormDate(todayStr);
    setFormRepetition('Once');
    setFormAlarm(false);
    setFormNote('');
    setFormSubtasks([]);
    setSubtaskInput('');
    setCategoryInput('');
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormCategory(task.category);
    setFormTime(task.time);
    setFormDate(task.date || todayStr);
    setFormRepetition(task.repetition);
    setFormAlarm(task.alarmEnabled);
    setFormNote(task.note || '');
    setFormSubtasks(task.subtasks || []);
    setSubtaskInput('');
    setCategoryInput('');
    setIsModalOpen(true);
  };

  const saveTask = () => {
    if (!formTitle.trim()) return;
    
    if (editingTask) {
      updateTask(editingTask.id, {
        title: formTitle,
        category: formCategory,
        time: formTime,
        date: formDate,
        repetition: formRepetition,
        alarmEnabled: formAlarm,
        note: formNote,
        subtasks: formSubtasks
      });
    } else {
      addTask({
        title: formTitle,
        category: formCategory,
        time: formTime,
        date: formDate,
        repetition: formRepetition,
        alarmEnabled: formAlarm,
        note: formNote,
        subtasks: formSubtasks
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col min-h-full pb-8 pt-10 px-5 relative">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plan Tasks</h1>
          <p className="text-neutral-500 font-medium mt-1">{remainingCount} {activeFilter.toLowerCase()} tasks remaining</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-neutral-900 text-white p-3 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-5">
        <input 
          type="text" 
          placeholder="Search tasks..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-neutral-200 rounded-2xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent text-sm font-medium"
        />
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-4 -mx-5 px-5">
        {filters.map(f => (
          <button 
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-bold flex-shrink-0 transition-colors ${
              activeFilter === f 
              ? 'bg-neutral-900 text-white shadow-md' 
              : 'bg-white border border-neutral-200 text-neutral-500 hover:text-neutral-900 hover:border-neutral-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Focus Timer Entry Banner */}
      <div className="bg-blue-600 text-white p-5 rounded-3xl mb-8 flex items-center justify-between shadow-blue-500/20 shadow-xl overflow-hidden relative">
        <div className="relative z-10 w-full">
           <h3 className="font-bold text-lg mb-1">Focus Timer</h3>
           <p className="text-blue-100 text-sm mb-4">Start your deep work session</p>
           <div className="flex gap-2">
             {['25m', '45m', '90m'].map(t => (
               <button key={t} className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-1.5 rounded-xl text-sm font-semibold transition-colors">
                 {t}
               </button>
             ))}
           </div>
        </div>
        <Clock size={120} className="absolute -right-8 -bottom-8 opacity-10" />
      </div>

      <div className="space-y-3 relative z-10">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => {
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
                
                <div className="flex-1">
                  <h4 className={`font-bold ${isCompleted ? 'line-through text-neutral-500' : 'text-neutral-900'}`}>
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {task.time}
                    </span>
                    {task.alarmEnabled && (
                      <span className="flex items-center gap-1 text-orange-500">
                        <Bell size={12} />
                        Alarm
                      </span>
                    )}
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
                      {task.category}
                    </span>
                  </div>

                  {/* Note */}
                  {task.note && (
                    <div className="mt-2 text-xs text-neutral-600 bg-neutral-50 px-3 py-2 rounded-xl">
                      {task.note}
                    </div>
                  )}

                  {/* Subtasks inline */}
                  {task.subtasks && task.subtasks.length > 0 && (
                    <div className="mt-3 space-y-2 pl-2 border-l-[3px] border-neutral-100">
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
                
                <button 
                  onClick={() => openEditModal(task)}
                  className="text-neutral-400 p-1 hover:text-neutral-900 transition-colors"
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>
            </div>
            );
          })
        ) : (
          <div className="text-center py-10 bg-white rounded-3xl border border-neutral-100 shadow-sm">
            <p className="text-neutral-500 font-medium">No tasks found.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 sm:absolute sm:inset-0 bg-neutral-900/40 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 sm:absolute sm:bottom-0 bg-white rounded-t-[2rem] z-50 p-6 flex flex-col gap-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">{editingTask ? 'Edit Task' : 'New Task'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="bg-neutral-100 p-2 rounded-full text-neutral-500 hover:text-neutral-900">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <input 
                    type="text" 
                    placeholder="E.g., Morning workout" 
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full text-lg font-bold bg-transparent border-b-2 border-neutral-100 py-3 focus:outline-none focus:border-neutral-900 transition-colors placeholder:font-normal placeholder:text-neutral-300"
                  />
                </div>

                {/* Categories */}
                <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block flex items-center gap-1.5"><Tag size={12}/> Category</label>
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-2 px-2 items-center">
                    {allCategories.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setFormCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-sm font-semibold flex-shrink-0 transition-all ${
                          formCategory === cat ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                    {!allCategories.includes(formCategory) && formCategory !== '' && (
                      <button 
                         className="px-3 py-1.5 rounded-xl text-sm font-semibold flex-shrink-0 transition-all bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      >
                        {formCategory}
                      </button>
                    )}
                    <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                      <input 
                        type="text"
                        placeholder="New category..."
                        value={categoryInput}
                        onChange={(e) => setCategoryInput(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Enter') addCategory(); }}
                        className="px-3 py-1.5 w-32 rounded-xl text-sm font-semibold bg-neutral-100 outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                      <button onClick={addCategory} className="bg-neutral-900 text-white p-1.5 rounded-xl">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Date, Time & Repetition */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block flex items-center gap-1.5"><Calendar size={12}/> Target Date</label>
                      <input 
                        type="date" 
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full bg-neutral-100 p-3 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block flex items-center gap-1.5"><Calendar size={12}/> Repeat</label>
                      <select 
                        value={formRepetition}
                        onChange={(e: any) => setFormRepetition(e.target.value)}
                        className="w-full bg-neutral-100 p-3 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-neutral-900 appearance-none"
                      >
                        <option value="Once">Once</option>
                        <option value="Daily">Daily</option>
                        <option value="Weekdays">Weekdays</option>
                        <option value="Weekly">Weekly</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block flex items-center gap-1.5"><Clock size={12}/> Target Time</label>
                    <input 
                      type="time" 
                      value={formTime}
                      onChange={(e) => setFormTime(e.target.value)}
                      className="w-full bg-neutral-100 p-3 rounded-2xl font-semibold outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                </div>

                {/* Alarm */}
                <div className="flex items-center justify-between bg-neutral-100 p-4 rounded-2xl mt-2 cursor-pointer" onClick={() => setFormAlarm(!formAlarm)}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl transition-colors ${formAlarm ? 'bg-orange-500 text-white' : 'bg-neutral-200 text-neutral-500'}`}>
                      <Bell size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Remind me</h4>
                      <p className="text-xs text-neutral-500 font-medium">Alert 5 mins before</p>
                    </div>
                  </div>
                  <div className={`w-12 h-7 rounded-full p-1 transition-colors ${formAlarm ? 'bg-orange-500' : 'bg-neutral-300'}`}>
                    <div className={`bg-white w-5 h-5 rounded-full shadow-sm transform transition-transform ${formAlarm ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>

                {/* Subtasks */}
                <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><CheckCircle2 size={12}/> Subtasks</label>
                  
                  <div className="space-y-2 mb-3">
                    {formSubtasks.map((st) => (
                      <div key={st.id} className="flex items-center justify-between bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100">
                        <span className="text-sm font-semibold text-neutral-700">{st.title}</span>
                        <button onClick={() => removeSubtask(st.id)} className="text-neutral-400 hover:text-red-500">
                           <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Add a subtask..."
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={(e) => { if(e.key === 'Enter') addSubtask(); }}
                      className="flex-1 bg-neutral-100 p-3 rounded-2xl text-sm font-semibold outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    <button 
                      onClick={addSubtask}
                      className="bg-neutral-900 text-white px-4 rounded-2xl font-bold flex-shrink-0 active:scale-95 transition-transform"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 flex items-center gap-1.5"><AlignLeft size={12}/> Short Note</label>
                  <textarea 
                    placeholder="Add an optional note..."
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    className="w-full bg-neutral-100 p-4 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-neutral-900 resize-none h-24"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2 pb-16 sm:pb-4 flex-shrink-0">
                {editingTask && (
                  <button 
                    onClick={() => {
                      deleteTask(editingTask.id);
                      setIsModalOpen(false);
                    }}
                    className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={24} />
                  </button>
                )}
                <button 
                  onClick={saveTask}
                  className="flex-1 bg-neutral-900 text-white font-bold p-4 rounded-2xl active:scale-95 transition-transform"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
