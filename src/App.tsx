import React, { createContext, useContext, useState } from 'react';
import { Home, CheckSquare, Compass, Book, User, Bell, X } from 'lucide-react';
import { cn } from './lib/utils';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Tools } from './pages/Tools';
import { Journal } from './pages/Journal';
import { Profile } from './pages/Profile';
import { Habits } from './pages/Habits';
import { TasksProvider, useTasks } from './contexts/TasksContext';
import { HabitsProvider } from './contexts/HabitsContext';
import { AnimatePresence, motion } from 'motion/react';

export const NavigationContext = createContext({
  activeTab: 'dashboard',
  setActiveTab: (tab: string, action?: string) => {},
  navigationAction: '',
  setNavigationAction: (action: string) => {}
});

export const useNavigation = () => useContext(NavigationContext);

function MainApp() {
  const [activeTab, setActiveTabState] = useState('dashboard');
  const [navigationAction, setNavigationAction] = useState('');
  const { activeAlarm, dismissAlarm } = useTasks();

  const setActiveTab = (tab: string, action?: string) => {
    setActiveTabState(tab);
    if (action) {
      setNavigationAction(action);
    } else {
      setNavigationAction('');
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'tasks': return <Tasks />;
      case 'habits': return <Habits />;
      case 'tools': return <Tools />;
      case 'journal': return <Journal />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <NavigationContext.Provider value={{ activeTab, setActiveTab, navigationAction, setNavigationAction }}>
      <div className="flex justify-center w-full min-h-screen bg-neutral-100 sm:p-4 relative">
        {/* Mobile Shell Constraint */}
        <div className="flex flex-col w-full h-[100dvh] sm:max-w-md sm:h-[85vh] sm:min-h-[750px] bg-white sm:rounded-3xl sm:shadow-2xl overflow-hidden relative sm:border-[8px] sm:border-neutral-900 mx-auto">
          
          {/* Main Scrollable Area */}
          <main className="flex-1 overflow-y-auto w-full bg-neutral-50 pb-20">
            {renderContent()}
          </main>

          {/* Bottom Navigation */}
          <nav className="absolute bottom-0 w-full bg-white border-t border-neutral-100 px-6 py-4 pb-6 sm:pb-4 flex justify-between items-center z-50">
            <NavItem icon={Home} label="Home" isActive={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavItem icon={CheckSquare} label="Plan" isActive={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} />
            <NavItem icon={Compass} label="Tools" isActive={activeTab === 'tools'} onClick={() => setActiveTab('tools')} />
            <NavItem icon={Book} label="Journal" isActive={activeTab === 'journal'} onClick={() => setActiveTab('journal')} />
            <NavItem icon={User} label="Profile" isActive={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
          </nav>
          
          {/* Global Alarm Overlay */}
          <AnimatePresence>
            {activeAlarm && (
              <motion.div 
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="absolute top-4 left-4 right-4 z-[100] bg-neutral-900 text-white p-5 rounded-3xl shadow-2xl border border-neutral-700 flex flex-col items-center text-center"
              >
                <div className="bg-blue-600/20 p-4 rounded-full mb-3 text-blue-400 animate-pulse">
                  <Bell size={32} />
                </div>
                <h3 className="text-xl font-bold mb-1">Task Starting Soon!</h3>
                <p className="text-neutral-400 mb-6 font-medium">"{activeAlarm.title}" begins in 5 minutes at {activeAlarm.time}</p>
                <button 
                  onClick={dismissAlarm}
                  className="w-full bg-white text-neutral-900 font-bold py-3.5 rounded-2xl active:scale-95 transition-transform"
                >
                  I'm ready
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </NavigationContext.Provider>
  );
}

export default function App() {
  return (
    <TasksProvider>
      <HabitsProvider>
        <MainApp />
      </HabitsProvider>
    </TasksProvider>
  );
}

function NavItem({ icon: Icon, label, isActive, onClick }: { icon: any, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1 w-14",
        isActive ? "text-neutral-900" : "text-neutral-400 hover:text-neutral-600 transition-colors"
      )}
    >
      <div className={cn("p-1 rounded-full transition-all", isActive && "bg-neutral-100")}>
        <Icon size={22} className={cn(isActive && "fill-neutral-900/10")} />
      </div>
      <span className="text-[10px] font-medium tracking-wide">{label}</span>
    </button>
  );
}
