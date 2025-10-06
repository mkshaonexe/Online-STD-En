import React from 'react';
import { Card } from '@/components/ui/card';
import { useTheme } from '@/contexts/ThemeContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame } from 'lucide-react';

const demoData = [
  { day: 'Mon', streak: 1 },
  { day: 'Tue', streak: 2 },
  { day: 'Wed', streak: 3 },
  { day: 'Thu', streak: 4 },
  { day: 'Fri', streak: 5 },
  { day: 'Sat', streak: 6 },
  { day: 'Sun', streak: 7 },
];

const rules = [
  'A streak increases by 1 each day you study (using the timer) without missing a day.',
  'If you miss a day, your streak resets to 0.',
  'Streaks are tracked from 4:00 AM to 3:59 AM the next day.',
  'You must complete at least one Pomodoro session to keep your streak.',
  'Streaks motivate you to build consistent study habits!'
];

const tips = [
  'Set a daily reminder to study.',
  "Even a short session counts—just don't break the chain!",
  'Use the Pomodoro timer for focused sessions.',
  'Track your progress and celebrate milestones.',
  'Join study groups for extra motivation.'
];

const StreakPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark' || theme === 'ash';
  return (
    <div className="min-h-screen flex flex-col items-center pt-8 pb-16 px-2" style={{ background: isDark ? '#23293a' : '#f7faf9' }}>
      <Card className="w-full max-w-2xl p-6 rounded-2xl shadow-xl border-0 mb-8 backdrop-blur-md bg-white/70 dark:bg-gray-900/70" style={{ background: isDark ? 'rgba(35,41,58,0.85)' : 'rgba(255,255,255,0.85)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Flame className="h-7 w-7 text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Streaks: Build Your Study Habit</h1>
        </div>
        <p className="text-gray-700 dark:text-gray-200 mb-6 text-lg">Streaks help you stay motivated by rewarding you for studying every day. Keep your streak going and see your progress grow!</p>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">How Streaks Work</h2>
          <ul className="list-disc pl-6 space-y-1 text-gray-700 dark:text-gray-200">
            {rules.map((rule, i) => <li key={i}>{rule}</li>)}
          </ul>
        </div>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Demo: Streak Growth</h2>
          <div className="bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900 dark:to-orange-800 rounded-xl p-4">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={demoData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStreak" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb923c" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#fdba74" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke={isDark ? '#fff' : '#333'} />
                <YAxis stroke={isDark ? '#fff' : '#333'} allowDecimals={false} />
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#444' : '#eee'} />
                <Tooltip />
                <Area type="monotone" dataKey="streak" stroke="#fb923c" fillOpacity={1} fill="url(#colorStreak)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Tips to Keep Your Streak</h2>
          <ul className="list-disc pl-6 space-y-1 text-gray-700 dark:text-gray-200">
            {tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default StreakPage; 