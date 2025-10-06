import React, { createContext, useContext, useState, useEffect } from 'react';

interface TimerSettings {
  defaultDuration: number; // in seconds
  timerTheme: string;
  autoStart: boolean;
  soundEnabled: boolean;
  breakDuration: number; // in seconds
  longBreakDuration: number; // in seconds
  sessionsUntilLongBreak: number;
}

interface TimerContextType {
  timerSettings: TimerSettings;
  updateTimerSettings: (settings: Partial<TimerSettings>) => void;
}

const defaultSettings: TimerSettings = {
  defaultDuration: 25 * 60, // 25 minutes
  timerTheme: 'default',
  autoStart: false,
  soundEnabled: true,
  breakDuration: 5 * 60, // 5 minutes
  longBreakDuration: 15 * 60, // 15 minutes
  sessionsUntilLongBreak: 4,
};

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [timerSettings, setTimerSettings] = useState<TimerSettings>(defaultSettings);

  useEffect(() => {
    const savedSettings = localStorage.getItem('timer-settings');
    if (savedSettings) {
      setTimerSettings(JSON.parse(savedSettings));
    }
  }, []);

  const updateTimerSettings = (newSettings: Partial<TimerSettings>) => {
    const updatedSettings = { ...timerSettings, ...newSettings };
    setTimerSettings(updatedSettings);
    localStorage.setItem('timer-settings', JSON.stringify(updatedSettings));
  };

  return (
    <TimerContext.Provider value={{ timerSettings, updateTimerSettings }}>
      {children}
    </TimerContext.Provider>
  );
};

export const useTimerSettings = () => {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error('useTimerSettings must be used within a TimerProvider');
  }
  return context;
};
