import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PomodoroTimer from '@/components/Pomodoro/PomodoroTimer';
import { useTimerSettings } from '@/contexts/TimerContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { savePomodoroSession, updatePomodoroSession, getSubjectStudyTime, getAllSubjectsStudyTimeToday } from '@/lib/pomodoroService';
import { useAuth } from '@/contexts/AuthContext';
import { useSubjects } from '@/contexts/SubjectsContext';
import { supabase } from '@/lib/supabaseClient';
import { Pause, Menu } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { useTheme } from '@/contexts/ThemeContext';
import computerStatusImg from '../../computer.png';
import focusedStatusImg from '../../1750522133897.png';
import notStudyingStatusImg from '../../1750522906529.png';
import phoneStatusImg from '../../phone.png';

const Pomodoro = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { timerSettings } = useTimerSettings();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { subjects } = useSubjects();
  const { theme } = useTheme();

  const subjectName = searchParams.get('subject');
  const subjectId = searchParams.get('subjectId');
  const autoStart = searchParams.get('autoStart') === 'true';

  console.log('Pomodoro Page - autoStart prop:', autoStart); // Debugging line

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const sessionStartTimeRef = React.useRef<string | null>(null);
  const [totalStudyTimeAllSubjects, setTotalStudyTimeAllSubjects] = useState(0);
  const [currentSessionElapsed, setCurrentSessionElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [userGroupIds, setUserGroupIds] = useState<string[]>([]);
  const lastSaveTimeRef = useRef<number>(0);
  const [isTimerCompleted, setIsTimerCompleted] = useState(false);

  const broadcastIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const channelRef = useRef<any>(null);

  // Add state for focus
  type PomodoroStatus = 'not_studying' | 'focused' | 'not_focused' | 'mobile_not_focused';
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  const [pomodoroStatus, setPomodoroStatus] = useState<PomodoroStatus>('not_studying');

  useEffect(() => {
    if (!subjectName || !subjectId) {
      navigate('/');
    }
  }, [subjectName, subjectId, navigate]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    async function fetchAndUpdateAllSubjectsTime() {
      if (user?.id) {
        const allTimes = await getAllSubjectsStudyTimeToday(user.id);
        const total = allTimes.reduce((sum, item) => sum + (item.total_duration || 0), 0);
        setTotalStudyTimeAllSubjects(total);
      }
    }
    fetchAndUpdateAllSubjectsTime();
    interval = setInterval(fetchAndUpdateAllSubjectsTime, 10000);
    return () => clearInterval(interval);
  }, [user?.id]);

  // Fetch all group IDs for the user
  useEffect(() => {
    async function fetchUserGroups() {
      if (!user?.id) return;
      const { data, error } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', user.id);
      if (!error && data) {
        setUserGroupIds(data.map((g: any) => g.group_id));
      }
    }
    fetchUserGroups();
  }, [user?.id]);

  useEffect(() => {
    const onFocus = () => setIsWindowFocused(true);
    const onBlur = () => setIsWindowFocused(false);
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Update pomodoroStatus based on timer and focus
  useEffect(() => {
    if (isTimerRunning) {
      if (isMobile && !isWindowFocused) {
        setPomodoroStatus('mobile_not_focused');
      } else if (isWindowFocused) {
        setPomodoroStatus('focused');
      } else {
        setPomodoroStatus('not_focused');
      }
    } else {
      setPomodoroStatus('not_studying');
    }
  }, [isTimerRunning, isWindowFocused, isMobile]);

  function formatSecondsToHHMMSS(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  const handleSessionStart = async () => {
    console.log('handleSessionStart called'); // Debugging line
    if (!user?.id || !subjectId) return;

    sessionStartTimeRef.current = new Date().toISOString();
    const sessionData = {
      user_id: user.id,
      subject_id: subjectId,
      start_time: sessionStartTimeRef.current,
      completed: false,
    };
    const savedSession = await savePomodoroSession(sessionData);
    if (savedSession) {
      setCurrentSessionId(savedSession.id);
    }
  };

  // Helper to update streak after session
  async function updateUserStreak(userId: string) {
    // 1. Get today's total study time (in seconds)
    const todayTimes = await getAllSubjectsStudyTimeToday(userId);
    const totalToday = todayTimes.reduce((sum, item) => sum + (item.total_duration || 0), 0);
    const totalTodayMinutes = Math.floor(totalToday / 60);

    // 2. Get current streak info
    let { data: streakData, error } = await supabase
      .from('user_streaks')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    if (!streakData) {
      // No streak yet, create one if studied >= 1 min
      if (totalTodayMinutes >= 1) {
        await supabase.from('user_streaks').insert({
          user_id: userId,
          current_streak: 1,
          highest_streak: 1,
          last_streak_date: todayStr,
        });
      }
      return;
    }

    // Check if last_streak_date is yesterday or today
    const lastDate = streakData.last_streak_date;
    const last = lastDate ? new Date(lastDate) : null;
    let expectedStreak = streakData.current_streak || 0;
    let shouldIncrement = false;

    // Calculate yesterday's date string
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (lastDate === todayStr) {
      // Already updated today, check if user reached next streak requirement
      if (totalTodayMinutes >= expectedStreak + 1) {
        // Increment streak for today
        expectedStreak += 1;
        await supabase.from('user_streaks').update({
          current_streak: expectedStreak,
          highest_streak: Math.max(streakData.highest_streak, expectedStreak),
          last_streak_date: todayStr,
        }).eq('user_id', userId);
      }
      return;
    } else if (lastDate === yesterdayStr) {
      // Next day, check if user meets requirement
      if (totalTodayMinutes >= expectedStreak + 1) {
        expectedStreak += 1;
        await supabase.from('user_streaks').update({
          current_streak: expectedStreak,
          highest_streak: Math.max(streakData.highest_streak, expectedStreak),
          last_streak_date: todayStr,
        }).eq('user_id', userId);
      } else {
        // Reset streak
        await supabase.from('user_streaks').update({
          current_streak: 0,
          last_streak_date: todayStr,
        }).eq('user_id', userId);
      }
      return;
    } else {
      // Missed a day or more, reset streak if studied today
      if (totalTodayMinutes >= 1) {
        await supabase.from('user_streaks').update({
          current_streak: 1,
          last_streak_date: todayStr,
        }).eq('user_id', userId);
      } else {
        await supabase.from('user_streaks').update({
          current_streak: 0,
          last_streak_date: todayStr,
        }).eq('user_id', userId);
      }
      return;
    }
  }

  const handleSessionStop = async (durationInSeconds: number, completed: boolean) => {
    console.log(`handleSessionStop called. Duration: ${durationInSeconds}, Completed: ${completed}`); // Debugging line
    if (currentSessionId && user?.id) {
      await updatePomodoroSession(currentSessionId, {
        end_time: new Date().toISOString(),
        duration: durationInSeconds,
        completed: completed,
      });
      setCurrentSessionId(null);
      sessionStartTimeRef.current = null;
      // Update streak after session
      await updateUserStreak(user.id);
    }
  };

  const handleGiveUp = async () => {
    console.log('handleGiveUp called'); // Debugging line
    // Calculate elapsed time if a session was active
    if (currentSessionId && sessionStartTimeRef.current) {
      const startTime = new Date(sessionStartTimeRef.current);
      const endTime = new Date();
      const durationInSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      await handleSessionStop(durationInSeconds, false); // Mark as not completed
    }
    navigate('/');
  };

  // Listen to timer updates
  const handleTimerUpdate = (timeLeft: number, isRunning: boolean) => {
    setIsTimerRunning(isRunning);
    // Calculate elapsed time for the current session
    if (isRunning && timerSettings.defaultDuration) {
      const elapsed = timerSettings.defaultDuration - timeLeft;
      setCurrentSessionElapsed(elapsed);

      // --- New logic for periodic saving ---
      const now = Date.now();
      if (currentSessionId && now - lastSaveTimeRef.current > 15000) { // Save every 15 seconds
        updatePomodoroSession(currentSessionId, {
          duration: elapsed,
          // We don't update end_time or completed here, only on final stop.
        });
        lastSaveTimeRef.current = now;
      }
      // --- End of new logic ---

    } else if (!isRunning) {
      setCurrentSessionElapsed(0);
    }
  };

  // Real-time total study time (all subjects + current session)
  const realTimeTotalAllSubjects = totalStudyTimeAllSubjects + (isTimerRunning ? currentSessionElapsed : 0);

  // Broadcast real-time study time and status image to Supabase Realtime channel for ALL groups
  useEffect(() => {
    if (!user?.id || userGroupIds.length === 0) return;
    if (!channelRef.current) {
      channelRef.current = supabase.channel('group_live_study_time');
      channelRef.current.subscribe();
    }
    if (isTimerRunning || pomodoroStatus === 'not_studying') {
      if (broadcastIntervalRef.current) clearInterval(broadcastIntervalRef.current);
      broadcastIntervalRef.current = setInterval(() => {
        let statusImg = notStudyingStatusImg;
        if (pomodoroStatus === 'focused') statusImg = focusedStatusImg;
        else if (pomodoroStatus === 'not_focused') statusImg = computerStatusImg;
        else if (pomodoroStatus === 'mobile_not_focused') statusImg = phoneStatusImg;
        userGroupIds.forEach(groupId => {
          channelRef.current.send({
            type: 'broadcast',
            event: 'study_time',
            payload: {
              userId: user.id,
              groupId,
              elapsed: currentSessionElapsed,
              totalToday: totalStudyTimeAllSubjects + currentSessionElapsed,
              timestamp: Date.now(),
              pomodoroStatusImg: statusImg,
            },
          });
        });
      }, 1000);
    } else {
      if (broadcastIntervalRef.current) {
        clearInterval(broadcastIntervalRef.current);
        broadcastIntervalRef.current = null;
      }
    }
    return () => {
      if (broadcastIntervalRef.current) clearInterval(broadcastIntervalRef.current);
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [isTimerRunning, currentSessionElapsed, totalStudyTimeAllSubjects, user?.id, userGroupIds, pomodoroStatus]);

  // Add a pause handler
  const handlePause = () => {
    // Find the PomodoroTimer ref and call its pause method, or set a paused state if needed
    // For now, just reload or do nothing (implement actual pause logic as needed)
    // Example: setIsTimerRunning(false);
  };

  // Calculate study time for display
  const formattedStudyTime = formatSecondsToHHMMSS(currentSessionElapsed);

  if (!subjectName || !subjectId) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between items-center bg-black text-white" style={{ minHeight: '100dvh' }}>
      {/* 3-bar menu icon at the top left */}
      {isMobile && (
        <div className="absolute top-4 left-4 z-50">
          <Button className="bg-transparent text-white p-0 h-auto" onClick={() => { /* Add menu functionality here */ }}>
            <Menu className="w-8 h-8" />
          </Button>
        </div>
      )}
      {/* Desktop: 3-bar menu icon at the top left, a bit down and more to the right, even larger */}
      {!isMobile && (
        <div className="absolute left-12 top-12 z-50">
          <Button className="bg-transparent text-white p-0 h-auto" onClick={() => { /* Add menu functionality here */ }}>
            <Menu className="w-16 h-16" />
          </Button>
        </div>
      )}
      {/* Centered timer */}
      <div className="flex-1 flex flex-col justify-center items-center w-full">
        <div className="relative flex flex-col items-center justify-center" style={{ minHeight: '320px' }}>
          {/* PomodoroTimer component for full timer logic and display */}
          <PomodoroTimer
            onStart={handleSessionStart}
            onStop={handleSessionStop}
            initialSeconds={timerSettings.defaultDuration}
            autoStart={autoStart}
            subjectName={subjectName}
            subjectId={subjectId}
            showCard={false}
            onTimerComplete={async (duration) => { await handleSessionStop(duration, true); }}
            onTimerUpdate={handleTimerUpdate}
            forceTheme={undefined}
            theme={theme}
          />
        </div>
        {/* Info below timer */}
        <div className="flex flex-col items-center mt-12">
          <div className="text-orange-400 text-lg font-semibold">{user?.full_name || user?.name || 'User'}</div>
          {/* Real-time total study time (all subjects) */}
          <div className="text-base text-orange-400 font-mono mt-1">
            {formatSecondsToHHMMSS(realTimeTotalAllSubjects)}
          </div>
          {/* Pause button directly under user info */}
          <Button 
            className="bg-[#222] text-white w-24 h-12 rounded-xl text-2xl flex items-center justify-center mt-4" 
            style={{ boxShadow: '0 2px 12px #0008' }}
            onClick={handleGiveUp}
          >
            <Pause className="w-8 h-8" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Pomodoro;
