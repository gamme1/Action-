import React from 'react';
import { Settings, Shield, Award, Zap, Camera, Star, ChevronRight, LogOut, Bell } from 'lucide-react';

export function Profile() {
  const achievements = [
    { title: 'Early Bird', icon: Zap, unlocked: true, color: 'text-yellow-500 bg-yellow-100' },
    { title: '7 Day Streak', icon: FlameIcon, unlocked: true, color: 'text-orange-500 bg-orange-100' },
    { title: 'Bookworm', icon: Star, unlocked: false, color: 'text-neutral-400 bg-neutral-100' },
    { title: 'Zen Master', icon: Shield, unlocked: false, color: 'text-neutral-400 bg-neutral-100' }
  ];

  return (
    <div className="flex flex-col min-h-full pb-10">
      {/* Profile Header */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-3xl border-b border-neutral-100 shadow-sm text-center relative flex flex-col items-center">
        <button className="absolute top-8 right-6 text-neutral-400 hover:text-neutral-900">
          <Settings size={24} />
        </button>
        
        <div className="relative mb-4 group cursor-pointer">
          <div className="size-24 rounded-full bg-neutral-100 border-4 border-white shadow-xl overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=f5f5f5" alt="Profile" className="w-full h-full" />
          </div>
          <div className="absolute bottom-0 right-0 bg-neutral-900 text-white p-2 rounded-full border-2 border-white">
            <Camera size={14} />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold">Felix Mitchell</h1>
        <p className="text-neutral-500 font-medium text-sm mt-1">Level 4 Voyager</p>

        <div className="flex gap-4 mt-6">
          <div className="text-center px-4">
            <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-500">12</div>
            <div className="text-xs uppercase tracking-wide font-bold text-neutral-400 mt-1">Day Streak</div>
          </div>
          <div className="w-px h-10 bg-neutral-200" />
          <div className="text-center px-4">
            <div className="text-xl font-bold">140</div>
            <div className="text-xs uppercase tracking-wide font-bold text-neutral-400 mt-1">Tasks Done</div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-8 space-y-8">
        
        {/* Achievements Showcase */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Achievements</h2>
            <span className="text-sm font-bold text-neutral-400">2 / 24 Unlocked</span>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-5 px-5">
            {achievements.map((badge, idx) => (
              <div key={idx} className={`flex flex-col items-center flex-shrink-0 w-20 transition-transform ${!badge.unlocked && 'opacity-60 grayscale'}`}>
                <div className={`p-4 rounded-full mb-2 ${badge.color}`}>
                  <badge.icon size={26} className={badge.unlocked ? '' : 'opacity-60'} />
                </div>
                <span className="text-xs font-bold text-center leading-tight whitespace-nowrap">{badge.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Preferences Menu */}
        <section>
          <h2 className="text-lg font-bold mb-4">Settings & Prefs</h2>
          <div className="bg-white rounded-3xl border border-neutral-100 overflow-hidden">
            <MenuRow icon={Bell} label="Notifications" />
            <MenuRow icon={Shield} label="Privacy & Data" />
            <MenuRow icon={Award} label="Goals Configuration" />
            <MenuRow icon={LogOut} label="Log Out" isDestructive borderBottom={false} />
          </div>
        </section>

      </div>
    </div>
  );
}

function FlameIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
    </svg>
  );
}

function MenuRow({ icon: Icon, label, borderBottom = true, isDestructive = false }: any) {
  return (
    <button className={`w-full flex items-center justify-between p-4 px-5 active:bg-neutral-50 transition-colors ${borderBottom ? 'border-b border-neutral-100' : ''}`}>
      <div className={`flex items-center gap-3 ${isDestructive ? 'text-red-500' : 'text-neutral-800'}`}>
        <Icon size={20} />
        <span className="font-semibold text-sm">{label}</span>
      </div>
      {!isDestructive && <ChevronRight size={20} className="text-neutral-300" />}
    </button>
  );
}
