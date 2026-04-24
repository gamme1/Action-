import React, { createContext, useContext, useEffect, useState } from 'react';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean; // Keep simple for now as subtasks are usually per-instance
}

export interface Task {
  id: string;
  title: string;
  category: string;
  time: string; // HH:mm format preferred for logic, but can be any string
  repetition: 'Once' | 'Daily' | 'Weekly' | 'Weekdays';
  date?: string; // YYYY-MM-DD for Once tasks
  alarmEnabled: boolean;
  note: string;
  
  // Track completion dates for repetitions
  completedDates: string[]; // Array of 'YYYY-MM-DD'
  
  createdAt: number;
  subtasks: Subtask[];
}

export const getLocalYMD = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getWeekBoundary = (dStr: string) => {
  const [y, m, d] = dStr.split('-').map(Number);
  const dateStrDate = new Date(y, m - 1, d);
  const day = dateStrDate.getDay();
  const diff = dateStrDate.getDate() - day + (day === 0 ? -6 : 1);
  return getLocalYMD(new Date(dateStrDate.setDate(diff)));
};

export const isTaskCompletedOnDate = (task: Task, dateStr: string) => {
  if (task.repetition === 'Weekly') {
     const weekKey = getWeekBoundary(dateStr);
     return task.completedDates.some(d => getWeekBoundary(d) === weekKey);
  }
  return task.completedDates.includes(dateStr);
};

export const isTaskActiveOnDate = (task: Task, dateStr: string) => {
  if (task.date && dateStr < task.date) {
    return false;
  }

  if (task.repetition === 'Once') {
     return task.date === dateStr;
  }
  
  const [y, m, d] = dateStr.split('-').map(Number);
  const checkDate = new Date(y, m - 1, d);
  const dayOfWeek = checkDate.getDay();

  if (task.repetition === 'Weekdays') {
    return dayOfWeek >= 1 && dayOfWeek <= 5;
  }
  
  if (task.repetition === 'Weekly') {
    if (task.date) {
      const [ty, tm, td] = task.date.split('-').map(Number);
      const startDate = new Date(ty, tm - 1, td);
      return dayOfWeek === startDate.getDay();
    }
    return true; 
  }
  
  return true; // Daily
};

interface TasksContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completedDates'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  activeAlarm: Task | null;
  dismissAlarm: () => void;
}

const TasksContext = createContext<TasksContextType | undefined>(undefined);

export const useTasks = () => {
  const context = useContext(TasksContext);
  if (!context) throw new Error('useTasks must be used within TasksProvider');
  return context;
};

const DEFAULT_TASKS: Task[] = [
  { id: '1', title: 'Read Atomic Habits Ch 2-3', time: '09:00', date: getLocalYMD(new Date()), category: 'Growth', repetition: 'Daily', alarmEnabled: false, note: '', completedDates: [getLocalYMD(new Date())], createdAt: Date.now(), subtasks: [] },
  { id: '2', title: 'Deep Work Session', time: '10:30', date: getLocalYMD(new Date()), category: 'Focus', repetition: 'Daily', alarmEnabled: true, note: 'Focus on project X', completedDates: [], createdAt: Date.now(), subtasks: [ { id: 's1', title: 'Setup workspace', completed: true }, { id: 's2', title: 'Code features', completed: false } ] },
  { id: '3', title: 'Gym Workout - Upper Body', time: '17:00', date: getLocalYMD(new Date()), category: 'Health', repetition: 'Daily', alarmEnabled: false, note: '', completedDates: [], createdAt: Date.now(), subtasks: [] },
  { id: '4', title: 'Evening Journal Reflection', time: '21:00', date: getLocalYMD(new Date()), category: 'Mind', repetition: 'Daily', alarmEnabled: true, note: '', completedDates: [], createdAt: Date.now(), subtasks: [] },
];

export const TasksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('action_tasks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // migrate old tasks
        return parsed.map((t: any) => ({
          ...t,
          completedDates: t.completedDates || (t.completed ? [new Date().toISOString().split('T')[0]] : []),
        }));
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_TASKS;
  });

  const [activeAlarm, setActiveAlarm] = useState<Task | null>(null);

  useEffect(() => {
    localStorage.setItem('action_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Alarm checker
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      
      // Look for tasks that are 5 minutes from now
      now.setMinutes(now.getMinutes() + 5);
      const targetHours = now.getHours().toString().padStart(2, '0');
      const targetMinutes = now.getMinutes().toString().padStart(2, '0');
      const targetTimeStr = `${targetHours}:${targetMinutes}`;
      const todayStr = getLocalYMD(new Date());

      const alarmingTask = tasks.find(t => 
        t.alarmEnabled && 
        !isTaskCompletedOnDate(t, todayStr) && 
        isTaskActiveOnDate(t, todayStr) &&
        t.time === targetTimeStr
      );

      if (alarmingTask) {
        const lastFired = localStorage.getItem(`alarm_fired_${alarmingTask.id}`);
        const todayDStr = new Date().toDateString();
        if (lastFired !== todayDStr) {
          setActiveAlarm(alarmingTask);
          localStorage.setItem(`alarm_fired_${alarmingTask.id}`, todayDStr);
          
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('Action Task Reminder', {
              body: `Your task "${alarmingTask.title}" starts in 5 minutes!`,
            });
          }
        }
      }
    }, 1000 * 30);

    return () => clearInterval(interval);
  }, [tasks]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completedDates'>) => {
    const newTask: Task = {
      ...taskData,
      id: Date.now().toString(),
      createdAt: Date.now(),
      completedDates: [],
    };
    setTasks(prev => [...prev, newTask]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTask = (id: string) => {
    const todayStr = getLocalYMD(new Date());
    
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      
      const isCompleted = isTaskCompletedOnDate(t, todayStr);
      let newCompletedDates = [...t.completedDates];
      
      if (isCompleted) {
         // Uncomplete for today or week
         if (t.repetition === 'Weekly') {
           const weekKey = getWeekBoundary(todayStr);
           newCompletedDates = newCompletedDates.filter(d => getWeekBoundary(d) !== weekKey);
         } else {
           newCompletedDates = newCompletedDates.filter(d => d !== todayStr);
         }
      } else {
         // Complete for today
         newCompletedDates.push(todayStr);
      }
      
      // Also complete all subtasks if main task is checked (only for today visual state, not saving history for subtasks yet)
      const newSubtasks = t.subtasks?.map(st => ({ ...st, completed: !isCompleted })) || [];
      return { ...t, completedDates: newCompletedDates, subtasks: newSubtasks };
    }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      
      const newSubtasks = t.subtasks.map(st => 
        st.id === subtaskId ? { ...st, completed: !st.completed } : st
      );
      
      // Auto-complete main task if all subtasks are done
      const allDone = newSubtasks.length > 0 && newSubtasks.every(st => st.completed);
      
      return { ...t, subtasks: newSubtasks, completed: allDone };
    }));
  };

  const dismissAlarm = () => setActiveAlarm(null);

  return (
    <TasksContext.Provider value={{ tasks, addTask, updateTask, deleteTask, toggleTask, toggleSubtask, activeAlarm, dismissAlarm }}>
      {children}
    </TasksContext.Provider>
  );
};
