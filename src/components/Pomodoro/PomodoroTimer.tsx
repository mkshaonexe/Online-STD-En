import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';
import { useTimerSettings } from '@/contexts/TimerContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { timerThemes } from './TimerThemes';

interface PomodoroTimerProps {
  onStart?: () => void;
  onStop?: (durationInSeconds: number, completed: boolean) => void;
  onTimerComplete?: (durationInSeconds: number) => void;
  initialSeconds?: number;
  autoStart?: boolean;
  subjectName?: string;
  subjectId?: string;
  showCard?: boolean;
  onTimerUpdate?: (timeLeft: number, isRunning: boolean) => void;
  forceTheme?: string;
  theme?: string;
  circleSize?: number;
}

const PomodoroTimer = forwardRef<any, PomodoroTimerProps>(({
  onStart,
  onStop,
  onTimerComplete,
  initialSeconds = 25 * 60,
  autoStart = false,
  subjectName = 'Study',
  subjectId,
  showCard = true,
  onTimerUpdate,
  forceTheme,
  theme,
  circleSize
}, ref) => {
  const { timerSettings } = useTimerSettings();
  const isMobile = useIsMobile();
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isBreak, setIsBreak] = useState(false);
  const [pomodoroEnded, setPomodoroEnded] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();
  const startTimeRef = useRef<number>(Date.now());
  const isFirstRender = useRef(true);
  const [elapsed, setElapsed] = useState(0);
  const lastStartRef = useRef<number | null>(null);

  useEffect(() => {
    setTimeLeft(initialSeconds);
    setElapsed(0);
    lastStartRef.current = null;
    if (autoStart) {
      startTimeRef.current = Date.now();
      lastStartRef.current = Date.now();
    }
  }, [initialSeconds, autoStart]);

  useEffect(() => {
    if (autoStart && isFirstRender.current) {
      onStart?.();
      isFirstRender.current = false;
    }
  }, [autoStart, onStart]);

  useEffect(() => {
    if (isRunning) {
      if (!intervalRef.current) {
        startTimeRef.current = Date.now() - (initialSeconds - timeLeft) * 1000;
        lastStartRef.current = Date.now();
      }
      intervalRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 0) {
            clearInterval(intervalRef.current);
            // Add last running segment
            if (lastStartRef.current) {
              setElapsed((prev) => prev + Math.floor((Date.now() - lastStartRef.current!) / 1000));
              lastStartRef.current = null;
            }
            const rawDuration = elapsed + (lastStartRef.current ? Math.floor((Date.now() - lastStartRef.current) / 1000) : 0);
            let duration;
            if (!isBreak) {
              // Timer ended naturally, use intended duration
              duration = initialSeconds;
              onTimerComplete?.(duration);
              setSessions((prevSessions) => prevSessions + 1);
              setIsRunning(false);
              setPomodoroEnded(true);
              // Do not start break
              return 0;
            } else {
              // For break logic (if ever used)
              duration = Math.max(0, Math.min(rawDuration, 21600));
              setIsBreak(false);
              setTimeLeft(timerSettings.defaultDuration);
              return timerSettings.defaultDuration;
            }
          }
          return prevTime - 1;
        });
      }, 1000);
    } else if (!isRunning && intervalRef.current) {
      clearInterval(intervalRef.current);
      // Add last running segment
      if (lastStartRef.current) {
        setElapsed((prev) => prev + Math.floor((Date.now() - lastStartRef.current!) / 1000));
        lastStartRef.current = null;
      }
    }
    return () => {
      clearInterval(intervalRef.current);
      // Add last running segment
      if (isRunning && lastStartRef.current) {
        setElapsed((prev) => prev + Math.floor((Date.now() - lastStartRef.current!) / 1000));
        lastStartRef.current = null;
      }
    };
  }, [isRunning, isBreak, timerSettings, onTimerComplete, initialSeconds, timeLeft]);

  useEffect(() => {
    onTimerUpdate?.(timeLeft, isRunning);
  }, [timeLeft, isRunning, onTimerUpdate]);

  useImperativeHandle(ref, () => ({
    getElapsedTime: () => {
      if (isRunning && lastStartRef.current) {
        return elapsed + Math.floor((Date.now() - lastStartRef.current) / 1000);
      }
      return elapsed;
    }
  }));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setPomodoroEnded(false);
    setElapsed(0);
    lastStartRef.current = Date.now();
    onStart?.();
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setPomodoroEnded(false);
    setElapsed(0);
    lastStartRef.current = null;
    setTimeLeft(isBreak ? timerSettings.breakDuration : timerSettings.defaultDuration);
  };

  let progress = 0;
  if (isRunning) {
    progress = isBreak
      ? 1 - (timeLeft / timerSettings.breakDuration)
      : 1 - (timeLeft / initialSeconds);
  }

  // Find the selected theme or default to classic circle
  const themeId = forceTheme || timerSettings.timerTheme;
  const selectedTheme = timerThemes.find(theme => theme.id === themeId) || timerThemes[0];
  const TimerComponent = selectedTheme.component;

  const timerContent = (
    <div className={`text-center ${showCard ? (isMobile ? 'p-2' : 'p-8') : ''}`}>
      {/* Timer Display */}
      <div className={`relative ${isMobile ? 'mb-3' : 'mb-6'}`}>
        {selectedTheme.id === 'default' ? (
          // Default circular timer
          <div className={`relative mx-auto`} style={{ width: circleSize || 224, height: circleSize || 224 }}>
            {/* Progress Circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                className="text-muted-foreground/20"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress)}`}
                className={isBreak ? "text-blue-500" : "text-green-500"}
                strokeLinecap="round"
              />
            </svg>
            
            {/* Time Display */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div>
                <div
                  className={`font-mono font-bold text-center ${
                    circleSize && circleSize <= 140
                      ? 'text-3xl'
                      : isMobile
                        ? 'text-5xl'
                        : 'text-4xl'
                  }`}
                  style={theme === 'modern' ? { color: '#fff' } : {}}
                >
                  {formatTime(timeLeft)}
                </div>
                <div
                  className={`text-muted-foreground text-center ${
                    circleSize && circleSize <= 140
                      ? 'text-xs mt-2'
                      : isMobile
                        ? 'text-base mt-2'
                        : 'text-base mt-1'
                  }`}
                >
                  {isBreak ? 'Break Time' : subjectName}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Themed timer
          <div className="flex flex-col items-center">
            <TimerComponent timeLeft={timeLeft} isRunning={isRunning} theme={theme} />
            <div className={`text-muted-foreground mt-2 ${
              isMobile ? 'text-xs' : 'text-base'
            }`}>
              {isBreak ? 'Break Time' : subjectName}
            </div>
          </div>
        )}
      </div>

      {/* Pomodoro Ended Message */}
      {pomodoroEnded && (
        <div className="mb-4 text-lg font-bold text-green-600">Pomodoro Ended</div>
      )}

      {/* Session Counter */}
      {/* Removed Sessions completed UI */}

      {/* Control Buttons */}
      {/* Removed Pause/Reset buttons UI */}
    </div>
  );

  if (!showCard) {
    return timerContent;
  }

  return (
    <Card className={`w-full mx-auto ${isMobile ? 'max-w-xs' : 'max-w-md'}`}>
      <CardContent>
        {timerContent}
      </CardContent>
    </Card>
  );
});

export default PomodoroTimer;
