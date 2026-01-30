
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  BarChart3, 
  ShieldCheck,
  Settings
} from 'lucide-react';
import { FocusMode, Task, FocusSession, UserStats, ViewState, BlockedApp, AICoachMessage } from './types';
import { FOCUS_MODES, INITIAL_WEEKLY_DATA } from './constants';
import DashboardView from './components/DashboardView';
import FocusSetupView from './components/FocusSetupView';
import ActiveSessionView from './components/ActiveSessionView';
import SummaryReportView from './components/SummaryReportView';
import SoftBlockOverlay from './components/SoftBlockOverlay';
import AppBlockerView from './components/AppBlockerView';
import StatsDetailView from './components/StatsDetailView';
import SettingsMenuView from './components/SettingsMenuView';
import OnboardingView from './components/OnboardingView';
import { playStartupSound } from './utils/audio';
import { supabase } from './lib/supabase';
import { GoogleGenAI } from "@google/genai";

const GRACE_PERIOD_SECONDS = 10;

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewState>('onboarding');
  const [userName, setUserName] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [blockedApps, setBlockedApps] = useState<BlockedApp[]>([]);
  const [aiBriefing, setAiBriefing] = useState<AICoachMessage | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    emergencyUnlocks: 3,
    totalFocusTime: 0,
    bestDay: 'N/A',
    worstDay: 'N/A',
    weeklyProgress: INITIAL_WEEKLY_DATA.map(d => ({ ...d, minutes: 0 }))
  });

  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);
  const [isGracePeriod, setIsGracePeriod] = useState(false);
  const [showSoftBlock, setShowSoftBlock] = useState(false);
  const [lastSummary, setLastSummary] = useState<{ duration: number; distrations: number } | null>(null);

  const timerRef = useRef<any>(null);

  // Initial Auth Check
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (initialSession) {
        setSession(initialSession);
        setView('dashboard');
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string, authSession: any) => {
      console.log('Volt Auth Event:', event);
      setSession(authSession);
      if (authSession) {
        setView('dashboard');
      } else {
        setView('onboarding');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch data whenever session changes
  useEffect(() => {
    if (session?.user?.id) {
      fetchUserData(session.user.id);
    }
  }, [session?.user?.id]);

  const fetchUserData = async (userId: string) => {
    try {
      // 1. Fetch Profile with self-healing
      const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();
      
      if (profile) {
        setUserName(profile.name);
        setStats(prev => ({
          ...prev,
          streak: profile.streak || 0,
          emergencyUnlocks: profile.emergency_unlocks ?? 3,
          totalFocusTime: profile.total_focus_time || 0
        }));
      } else {
        console.log("Profile missing, creating self-healing record...");
        const newProfile = { 
          id: userId, 
          name: session.user.user_metadata?.full_name || 'Focus User', 
          streak: 1, 
          emergency_unlocks: 3, 
          total_focus_time: 0 
        };
        await supabase.from('profiles').insert([newProfile]);
        setUserName(newProfile.name);
      }

      // 2. Fetch Tasks
      const { data: dbTasks } = await supabase.from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (dbTasks) {
        setTasks(dbTasks.map((t: any) => ({
          id: t.id,
          title: t.title,
          completed: t.completed,
          createdAt: new Date(t.created_at).getTime()
        })));
      }

      // 3. Fetch Blocked Apps
      const { data: dbApps } = await supabase.from('blocked_apps').select('*').eq('user_id', userId);
      if (dbApps && dbApps.length > 0) {
        setBlockedApps(dbApps.map((a: any) => ({
          id: a.id,
          name: a.name,
          icon: a.icon || 'Smartphone',
          isBlocked: a.is_blocked,
          isScheduled: a.is_scheduled,
          startTime: a.start_time,
          endTime: a.end_time
        })));
      }
    } catch (err) {
      console.error("Critical error in fetchUserData:", err);
    }
  };

  const getAIBriefing = async () => {
    if (tasks.length === 0 || isAiLoading) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `You are Volt, a high-performance focus coach. 
      Analyze these tasks: ${tasks.map(t => t.title).join(', ')}. 
      The user has a ${stats.streak} day streak. 
      Provide a punchy 2-sentence focus plan. 
      Return ONLY valid JSON: {"plan": "...", "motivation": "..."}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      const cleanText = response.text?.replace(/```json|```/g, '').trim() || '{}';
      const result = JSON.parse(cleanText);
      setAiBriefing({ ...result, timestamp: Date.now() });
    } catch (error) {
      console.warn("AI Briefing failed, using fallback:", error);
      setAiBriefing({ 
        plan: "Crush your high-priority goals today.", 
        motivation: "Consistency is the root of all genius.", 
        timestamp: Date.now() 
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'dashboard' && tasks.length > 0 && !aiBriefing) {
      getAIBriefing();
    }
  }, [view, tasks.length]);

  const handleAddTask = async (title: string) => {
    if (!session?.user) return;
    const newTask = { user_id: session.user.id, title, completed: false };
    const { data } = await supabase.from('tasks').insert([newTask]).select();
    if (data && data[0]) {
      setTasks(prev => [{
        id: data[0].id,
        title: data[0].title,
        completed: data[0].completed,
        createdAt: new Date(data[0].created_at).getTime()
      }, ...prev]);
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', id);
    if (!error) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setView('onboarding');
  };

  const endSession = useCallback(async (completed: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (currentSession && session?.user) {
      const duration = (currentSession.duration * 60) - currentSession.remainingSeconds;
      const minutes = Math.floor(duration / 60);
      
      if (minutes > 0) {
        const newTotal = stats.totalFocusTime + minutes;
        await supabase.from('profiles').update({ 
          total_focus_time: newTotal,
          streak: Math.max(1, stats.streak)
        }).eq('id', session.user.id);

        setStats(prev => ({
          ...prev,
          totalFocusTime: newTotal,
          streak: prev.streak === 0 ? 1 : prev.streak,
          weeklyProgress: prev.weeklyProgress.map((d, i) => 
            i === 6 ? { ...d, minutes: d.minutes + minutes } : d
          )
        }));
      }
      setLastSummary({ duration, distrations: currentSession.distractionCount });
      setCurrentSession(null);
      setView('summary');
    }
  }, [currentSession, session, stats]);

  useEffect(() => {
    if (currentSession?.status === 'active') {
      timerRef.current = setInterval(() => {
        setCurrentSession(prev => {
          if (!prev) return null;
          if (prev.remainingSeconds <= 0) {
            endSession(true);
            return null;
          }
          return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentSession?.status, endSession]);

  const handleStartSession = (mode: FocusMode, promise: string) => {
    const config = FOCUS_MODES.find(m => m.label === mode)!;
    setCurrentSession({
      id: Math.random().toString(36).substr(2, 9),
      startTime: Date.now(),
      duration: config.duration,
      remainingSeconds: config.duration * 60,
      mode,
      promise,
      status: 'active',
      distractionCount: 0
    });
    setIsGracePeriod(true);
    setTimeout(() => setIsGracePeriod(false), GRACE_PERIOD_SECONDS * 1000);
    setView('active');
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
      <Zap size={48} className="text-orange-500 animate-pulse" />
    </div>
  );

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-[#0a0a0a] overflow-hidden relative shadow-2xl border-x border-white/5">
      <AnimatePresence mode="wait">
        {!session ? (
          <OnboardingView key="onboarding" onComplete={(user) => setSession({ user })} />
        ) : (
          <>
            {view === 'dashboard' && (
              <DashboardView 
                key="dashboard"
                userName={userName}
                stats={stats}
                tasks={tasks}
                aiBriefing={aiBriefing}
                isAiLoading={isAiLoading}
                onStartClick={() => setView('setup')}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
              />
            )}
            {view === 'setup' && (
              <FocusSetupView key="setup" onBack={() => setView('dashboard')} onStart={handleStartSession} />
            )}
            {view === 'active' && currentSession && (
              <ActiveSessionView 
                key="active"
                session={currentSession}
                isGracePeriod={isGracePeriod}
                onCancel={() => endSession(false)}
                onSimulateDistraction={() => {
                  if (!isGracePeriod) {
                    setCurrentSession(prev => prev ? { ...prev, distractionCount: prev.distractionCount + 1 } : null);
                    setShowSoftBlock(true);
                  }
                }}
              />
            )}
            {view === 'blocker' && (
              <AppBlockerView 
                key="blocker"
                apps={blockedApps}
                onUpdateApp={async (app) => {
                   const { error } = await supabase.from('blocked_apps').upsert({ ...app, user_id: session.user.id });
                   if (!error) setBlockedApps(prev => prev.map(a => a.id === app.id ? app : a));
                }}
                onDeleteApp={async (id) => {
                   const { error } = await supabase.from('blocked_apps').delete().eq('id', id);
                   if (!error) setBlockedApps(prev => prev.filter(a => a.id !== id));
                }}
                onAddApp={async (name) => {
                   const { data } = await supabase.from('blocked_apps').insert([{ user_id: session.user.id, name, is_blocked: true }]).select();
                   if (data) fetchUserData(session.user.id);
                }}
                onBack={() => setView('dashboard')}
              />
            )}
            {view === 'stats' && (
              <StatsDetailView key="stats" stats={stats} onBack={() => setView('dashboard')} />
            )}
            {view === 'settings' && (
              <SettingsMenuView 
                key="settings"
                userName={userName}
                userEmail={session.user.email}
                onUpdateName={setUserName}
                onBack={() => setView('dashboard')}
                onLogout={handleLogout}
              />
            )}
            {view === 'summary' && lastSummary && (
              <SummaryReportView key="summary" data={lastSummary} onClose={() => setView('dashboard')} />
            )}
          </>
        )}
      </AnimatePresence>

      {showSoftBlock && (
        <SoftBlockOverlay 
          promise={currentSession?.promise || "Focus"}
          unlocksRemaining={stats.emergencyUnlocks}
          onBackToFocus={() => setShowSoftBlock(false)}
          onUseUnlock={() => {
            setStats(prev => ({ ...prev, emergencyUnlocks: Math.max(0, prev.emergencyUnlocks - 1) }));
            setShowSoftBlock(false);
          }}
        />
      )}

      {session && ['dashboard', 'stats', 'blocker', 'settings'].includes(view) && (
        <nav className="flex justify-around items-center h-20 bg-[#121212]/95 backdrop-blur-xl border-t border-white/5 pb-4 shrink-0 z-50">
          {[
            { id: 'dashboard', icon: Zap, label: 'Focus' },
            { id: 'stats', icon: BarChart3, label: 'Stats' },
            { id: 'blocker', icon: ShieldCheck, label: 'Blocker' },
            { id: 'settings', icon: Settings, label: 'Menu' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setView(tab.id as ViewState)}
              className={`flex flex-col items-center transition-all duration-300 w-full ${view === tab.id ? 'text-orange-500 scale-110' : 'text-gray-500'}`}
            >
              <tab.icon size={22} className={view === tab.id ? 'fill-orange-500' : ''} />
              <span className="text-[10px] mt-1 uppercase tracking-widest font-bold">{tab.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

export default App;
