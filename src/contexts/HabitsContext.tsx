import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Habit {
  id: string;
  title: string;
  streak: number;
  lastCompletedDate: string | null;
  frequency: string; // 'Daily', 'Weekly', 'Weekdays'
  icon: string;
  color: string;
}

export const getWeekKey = (dStr: string) => {
  const d = new Date(dStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
};

export const isHabitCompleted = (habit: Habit, dateStr: string) => {
  if (!habit.lastCompletedDate) return false;
  if (habit.frequency === 'Weekly') {
     return getWeekKey(habit.lastCompletedDate) === getWeekKey(dateStr);
  }
  return habit.lastCompletedDate === dateStr;
};

export const isHabitActive = (habit: Habit, dateStr: string) => {
  if (habit.frequency === 'Weekdays') {
    // 0 is Sunday, 6 is Saturday
    const day = new Date(dateStr).getDay();
    return day >= 1 && day <= 5;
  }
  return true; // Daily and Weekly are always active
};

export const getRankForPoints = (pts: number) => {
  if (pts < 50) return { title: 'Novice', next: 50, level: 1 };
  if (pts < 150) return { title: 'Apprentice', next: 150, level: 2 };
  if (pts < 300) return { title: 'Adept', next: 300, level: 3 };
  if (pts < 600) return { title: 'Expert', next: 600, level: 4 };
  return { title: 'Master', next: 1500, level: 5 };
};

const defaultHabits: Habit[] = [
  { id: '1', title: 'Read 10 Pages', streak: 12, lastCompletedDate: new Date().toISOString().split('T')[0], frequency: 'Daily', icon: 'Book', color: 'blue' },
  { id: '2', title: 'Drink 2L Water', streak: 5, lastCompletedDate: null, frequency: 'Daily', icon: 'Drop', color: 'cyan' },
  { id: '3', title: 'Meditation', streak: 21, lastCompletedDate: null, frequency: 'Daily', icon: 'Brain', color: 'purple' },
];

interface HabitsContextType {
  habits: Habit[];
  points: number;
  addHabit: (habit: { title: string, frequency: string }) => void;
  trackHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  getHabitStats: () => { completed: number, total: number, percentage: number };
}

const HabitsContext = createContext<HabitsContextType | undefined>(undefined);

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [points, setPoints] = useState<number>(() => {
    const saved = localStorage.getItem('habits-points');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits-storage');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
           // migrate old formats
           return parsed.map((h: any) => ({
             ...h,
             lastCompletedDate: h.lastCompletedDate !== undefined ? h.lastCompletedDate : (h.completedToday ? new Date().toISOString().split('T')[0] : null)
           }));
        }
      } catch (e) {
        console.error('Failed to parse habits');
      }
    }
    return defaultHabits;
  });

  useEffect(() => {
    localStorage.setItem('habits-storage', JSON.stringify(habits));
    localStorage.setItem('habits-points', points.toString());
  }, [habits, points]);

  const addHabit = (habitData: { title: string, frequency: string }) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      title: habitData.title,
      streak: 0,
      lastCompletedDate: null,
      frequency: habitData.frequency,
      icon: 'Target',
      color: 'blue'
    };
    setHabits([...habits, newHabit]);
  };

  const trackHabit = (id: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    setHabits(habits.map(habit => {
      if (habit.id === id) {
        // Prevent completing if already done or disabled for today
        if (isHabitCompleted(habit, todayStr)) return habit;
        if (!isHabitActive(habit, todayStr)) return habit;
        
        // Add Score!
        setPoints(p => p + 15);

        return {
          ...habit,
          lastCompletedDate: todayStr,
          streak: habit.streak + 1
        };
      }
      return habit;
    }));
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const getHabitStats = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const activeHabits = habits.filter(h => isHabitActive(h, todayStr));
    const completedActive = activeHabits.filter(h => isHabitCompleted(h, todayStr)).length;
    const totalActive = activeHabits.length;
    const percentage = totalActive > 0 ? Math.round((completedActive / totalActive) * 100) : 0;
    
    return { completed: completedActive, total: totalActive, percentage };
  };

  return (
    <HabitsContext.Provider value={{ habits, points, addHabit, trackHabit, deleteHabit, getHabitStats }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (context === undefined) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
}
