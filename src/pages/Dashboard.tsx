import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartContainer } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, LineChart, Line } from 'recharts';
import { useSubjects } from '@/contexts/SubjectsContext';
import { Calendar } from '@/components/ui/calendar';
import { getDailyTotalStudyTimeForMonth, getAllSubjectsStudyTimeToday } from '@/lib/pomodoroService';
import { useAuth } from '@/contexts/AuthContext';
import SubjectPieChart from '@/components/Dashboard/SubjectPieChart';

const Dashboard = () => {
  const [period, setPeriod] = useState('day');
  const { subjects } = useSubjects();
  const { user } = useAuth();
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [calendarData, setCalendarData] = useState<{ date: string, total_seconds: number }[]>([]);
  const [subjectStudyTimes, setSubjectStudyTimes] = useState<{ [subjectId: string]: number }>({});
  const [trendData, setTrendData] = useState<{ day: string, minutes: number }[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth() + 1;
    getDailyTotalStudyTimeForMonth(user.id, year, month).then(setCalendarData);
    getAllSubjectsStudyTimeToday(user.id).then((data) => {
      const map: { [subjectId: string]: number } = {};
      data.forEach(item => { map[item.subject_id] = item.total_duration; });
      setSubjectStudyTimes(map);
    });
  }, [user?.id, calendarMonth]);

  useEffect(() => {
    if (!user?.id) return;
    const fetchTrend = () => {
      const year = calendarMonth.getFullYear();
      const month = calendarMonth.getMonth() + 1;
      getDailyTotalStudyTimeForMonth(user.id, year, month).then((data) => {
        // Only show last 7 days up to today, no future days
        const today = new Date();
        const daysInMonth = new Date(year, month, 0).getDate();
        const currentDay = (year === today.getFullYear() && month === today.getMonth() + 1) ? today.getDate() : daysInMonth;
        // Build a list of the last 7 days (full date strings)
        const last7Days = Array.from({ length: Math.min(7, currentDay) }, (_, i) => {
          const date = new Date(year, month - 1, currentDay - (Math.min(7, currentDay) - 1) + i);
          const key = date.toISOString().slice(0, 10); // YYYY-MM-DD
          return key;
        });
        const dataMap = new Map(data.map(d => [d.date, Math.round((d.total_seconds || 0) / 60)]));
        const formatted = last7Days.map(dateStr => ({
          day: dateStr.slice(-2), // for x-axis label, e.g., "25"
          minutes: dataMap.get(dateStr) || 0
        }));
        setTrendData(formatted);
      });
    };
    fetchTrend();
    const interval = setInterval(fetchTrend, 10000);
    return () => clearInterval(interval);
  }, [user?.id, calendarMonth]);

  function formatSecondsToHHMM(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  function formatSecondsToHHMMSS(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // Sample data for different periods
  const periodData = {
    day: {
      insights: { streak: 0, minutes: 0, thisWeek: 0 },
      startEndTime: [
        { day: 'Mon', hours: 2, minutes: 4 },
        { day: 'Tue', hours: 3, minutes: 3 },
        { day: 'Wed', hours: 2, minutes: 2 },
        { day: 'Thu', hours: 4, minutes: 4 },
        { day: 'Fri', hours: 3, minutes: 2 },
        { day: 'Sat', hours: 5, minutes: 5 },
        { day: 'Sun', hours: 2, minutes: 1 }
      ],
      cumulativeTime: [
        { day: 'Mon', Chemistry: 0.2, Higher: 0.3, Physics: 0.2, Planning: 0.15, Revision: 0.1, English: 0.05 },
        { day: 'Tue', Chemistry: 0.25, Higher: 0.25, Physics: 0.25, Planning: 0.15, Revision: 0.08, English: 0.02 },
        { day: 'Wed', Chemistry: 0.3, Higher: 0.2, Physics: 0.3, Planning: 0.12, Revision: 0.06, English: 0.02 },
        { day: 'Thu', Chemistry: 0.35, Higher: 0.15, Physics: 0.35, Planning: 0.1, Revision: 0.04, English: 0.01 },
        { day: 'Fri', Chemistry: 0.4, Higher: 0.1, Physics: 0.4, Planning: 0.08, Revision: 0.02, English: 0 },
        { day: 'Sat', Chemistry: 0.45, Higher: 0.05, Physics: 0.45, Planning: 0.05, Revision: 0, English: 0 },
        { day: 'Sun', Chemistry: 0.5, Higher: 0, Physics: 0.5, Planning: 0, Revision: 0, English: 0 }
      ],
      subjectTime: [
        { date: '5/5', Chemistry: 16, Higher: 8, Physics: 4, Planning: 2, Revision: 1, English: 1 },
        { date: '5/6', Chemistry: 2, Higher: 2, Physics: 2, Planning: 1, Revision: 1, English: 0 },
        { date: '5/7', Chemistry: 4, Higher: 4, Physics: 4, Planning: 2, Revision: 1, English: 1 }
      ],
      pieData: [
        { name: 'Study', value: 64, color: '#ff6b35' },
        { name: 'Break', value: 25, color: '#4fb3d9' },
        { name: 'Other', value: 12, color: '#6b7280' }
      ]
    },
    week: {
      insights: { streak: 5, minutes: 480, thisWeek: 120 },
      startEndTime: [
        { day: 'Mon', hours: 3, minutes: 5 },
        { day: 'Tue', hours: 4, minutes: 4 },
        { day: 'Wed', hours: 2, minutes: 3 },
        { day: 'Thu', hours: 5, minutes: 6 },
        { day: 'Fri', hours: 4, minutes: 3 },
        { day: 'Sat', hours: 6, minutes: 7 },
        { day: 'Sun', hours: 3, minutes: 2 }
      ],
      cumulativeTime: [
        { day: 'Mon', Chemistry: 0.3, Higher: 0.25, Physics: 0.25, Planning: 0.12, Revision: 0.06, English: 0.02 },
        { day: 'Tue', Chemistry: 0.35, Higher: 0.2, Physics: 0.3, Planning: 0.1, Revision: 0.04, English: 0.01 },
        { day: 'Wed', Chemistry: 0.4, Higher: 0.15, Physics: 0.35, Planning: 0.08, Revision: 0.02, English: 0 },
        { day: 'Thu', Chemistry: 0.45, Higher: 0.1, Physics: 0.4, Planning: 0.05, Revision: 0, English: 0 },
        { day: 'Fri', Chemistry: 0.5, Higher: 0.05, Physics: 0.45, Planning: 0, Revision: 0, English: 0 },
        { day: 'Sat', Chemistry: 0.55, Higher: 0, Physics: 0.45, Planning: 0, Revision: 0, English: 0 },
        { day: 'Sun', Chemistry: 0.6, Higher: 0, Physics: 0.4, Planning: 0, Revision: 0, English: 0 }
      ],
      subjectTime: [
        { date: 'Week 1', Chemistry: 20, Higher: 12, Physics: 8, Planning: 4, Revision: 2, English: 2 },
        { date: 'Week 2', Chemistry: 4, Higher: 4, Physics: 4, Planning: 2, Revision: 1, English: 1 },
        { date: 'Week 3', Chemistry: 8, Higher: 8, Physics: 8, Planning: 4, Revision: 2, English: 2 }
      ],
      pieData: [
        { name: 'Study', value: 68, color: '#ff6b35' },
        { name: 'Break', value: 22, color: '#4fb3d9' },
        { name: 'Other', value: 10, color: '#6b7280' }
      ]
    },
    month: {
      insights: { streak: 12, minutes: 1440, thisWeek: 360 },
      startEndTime: [
        { day: 'Week 1', hours: 15, minutes: 20 },
        { day: 'Week 2', hours: 18, minutes: 22 },
        { day: 'Week 3', hours: 12, minutes: 15 },
        { day: 'Week 4', hours: 25, minutes: 28 }
      ],
      cumulativeTime: [
        { day: 'Week 1', Chemistry: 0.4, Higher: 0.2, Physics: 0.25, Planning: 0.1, Revision: 0.04, English: 0.01 },
        { day: 'Week 2', Chemistry: 0.45, Higher: 0.15, Physics: 0.3, Planning: 0.08, Revision: 0.02, English: 0 },
        { day: 'Week 3', Chemistry: 0.5, Higher: 0.1, Physics: 0.35, Planning: 0.05, Revision: 0, English: 0 },
        { day: 'Week 4', Chemistry: 0.55, Higher: 0.05, Physics: 0.4, Planning: 0, Revision: 0, English: 0 }
      ],
      subjectTime: [
        { date: 'Month 1', Chemistry: 80, Higher: 40, Physics: 32, Planning: 16, Revision: 8, English: 8 },
        { date: 'Month 2', Chemistry: 16, Higher: 16, Physics: 16, Planning: 8, Revision: 4, English: 4 },
        { date: 'Month 3', Chemistry: 32, Higher: 32, Physics: 32, Planning: 16, Revision: 8, English: 8 }
      ],
      pieData: [
        { name: 'Study', value: 72, color: '#ff6b35' },
        { name: 'Break', value: 20, color: '#4fb3d9' },
        { name: 'Other', value: 8, color: '#6b7280' }
      ]
    }
  };

  const currentData = periodData[period as keyof typeof periodData];

  const chartConfig = {
    hours: { label: 'Hours', color: '#ff6b35' },
    minutes: { label: 'Minutes', color: '#4fb3d9' },
    Chemistry: { label: 'Chemistry', color: '#ef4444' },
    Higher: { label: 'Higher', color: '#3b82f6' },
    Physics: { label: 'Physics', color: '#06b6d4' },
    Planning: { label: 'Planning', color: '#10b981' },
    Revision: { label: 'Revision', color: '#f59e0b' },
    English: { label: 'English', color: '#8b5cf6' }
  };

  // Helper: Calculate linear regression (returns array of y values for each x)
  function getTrendLine(data: { day: string, minutes: number }[]) {
    if (data.length < 2) return data.map(d => ({ ...d, trend: d.minutes }));
    const n = data.length;
    const sumX = data.reduce((sum, _, i) => sum + i, 0);
    const sumY = data.reduce((sum, d) => sum + d.minutes, 0);
    const sumXY = data.reduce((sum, d, i) => sum + i * d.minutes, 0);
    const sumXX = data.reduce((sum, _, i) => sum + i * i, 0);
    const m = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1); // avoid div by 0
    const c = (sumY - m * sumX) / n;
    return data.map((d, i) => ({ ...d, trend: m * i + c }));
  }

  const trendDataWithLine = getTrendLine(trendData);

  // If the selected period is not supported, show a message
  if (!currentData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Dashboard Insights</h1>
        <p className="mb-4 text-muted-foreground text-sm">The selected period is not supported yet.</p>
        <p className="text-xs text-muted-foreground">Please choose "Day", "Week", or "Month" to view insights and charts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-6 min-h-screen bg-background">
      {/* Responsive Row: Calendar left, Insights/Period Tabs right */}
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Calendar on the left */}
        <div className="lg:w-[420px] w-full">
          <Card className="bg-card shadow-lg calendar-desktop-card h-full p-0 m-0" style={{ minWidth: 0, maxWidth: '100%' }}>
            <CardHeader className="pb-2 sm:pb-3 pt-3 sm:pt-4">
              <CardTitle className="text-sm sm:text-lg">Calendar</CardTitle>
            </CardHeader>
            <CardContent className="p-1 sm:p-3 pt-0 calendar-desktop-content" style={{ minWidth: 0 }}>
              <div className="flex justify-center w-full m-0 p-0">
                <div className="w-full max-w-full calendar-desktop-inner" style={{ minWidth: 0, maxWidth: '100%' }}>
                  <Calendar
                    month={calendarMonth}
                    onMonthChange={setCalendarMonth}
                    renderDay={(date) => {
                      const key = date.toISOString().slice(0, 10);
                      const entry = calendarData.find(d => d.date === key);
                      const seconds = entry ? entry.total_seconds : 0;
                      let bg = '';
                      if (seconds > 0) {
                        if (seconds > 6 * 3600) bg = 'bg-orange-700 text-white';
                        else if (seconds > 4 * 3600) bg = 'bg-orange-600 text-white';
                        else if (seconds > 2 * 3600) bg = 'bg-orange-400 text-white';
                        else bg = 'bg-orange-200 text-black';
                      }
                      return (
                        <div
                          className={`w-full h-full flex flex-col items-center justify-center rounded ${bg} calendar-cell-custom`}
                        >
                          <span className="font-medium leading-tight mb-0 calendar-date-desktop">{date.getDate()}</span>
                          <span className="font-normal leading-tight mt-0 calendar-time-desktop" style={{ fontFamily: 'Inter, Arial, sans-serif' }}>{formatSecondsToHHMM(seconds)}</span>
                        </div>
                      );
                    }}
                    showOutsideDays={true}
                  />
                </div>
              </div>
              <style>{`
                @media (min-width: 641px) {
                  .calendar-desktop-card {
                    padding: 0 !important;
                    border-radius: 14px !important;
                    min-width: 0 !important;
                    max-width: 100% !important;
                    margin-left: 0 !important;
                    margin-right: 0 !important;
                  }
                  .calendar-desktop-content {
                    padding: 0.5rem 0.5rem 0.5rem 0.5rem !important;
                  }
                  .calendar-desktop-inner {
                    max-width: 100% !important;
                    min-width: 0 !important;
                  }
                  .calendar-cell-custom {
                    font-size: 1.1rem !important;
                    min-height: 48px !important;
                    padding: 0.15rem 0 !important;
                    border-radius: 8px !important;
                  }
                  .calendar-date-desktop {
                    font-size: 1.1rem !important;
                    margin-bottom: 0.05rem !important;
                  }
                  .calendar-time-desktop {
                    font-size: 0.8rem !important;
                    margin-top: 0.05rem !important;
                    opacity: 0.7 !important;
                  }
                }
                @media (max-width: 640px) {
                  .calendar-cell-custom {
                    font-size: 3vw;
                    padding: 0.1rem 0;
                  }
                }
              `}</style>
            </CardContent>
          </Card>
        </div>
        {/* Study Trend Chart on the right */}
        <div className="flex-1 w-full">
          <Card className="bg-card shadow-lg h-full flex flex-col justify-center">
            <CardHeader className="pb-2 sm:pb-3 pt-3 sm:pt-4">
              <CardTitle className="text-sm sm:text-lg">Study Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-1 sm:p-3 pt-0 flex-1 flex items-center justify-center">
              {/* Line Chart */}
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendDataWithLine}>
                    <XAxis dataKey="day" tick={{ fill: '#aaa', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#aaa', fontSize: 12 }} />
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <Tooltip formatter={(value) => `${value} min`} />
                    {/* Actual data */}
                    <Line
                      type="monotone"
                      dataKey="minutes"
                      stroke="#22c55e"
                      strokeWidth={4}
                      dot={{ r: 6, fill: '#22c55e' }}
                      activeDot={{ r: 8 }}
                      name="Study Time"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6">
        {/* Study Time - Proportions (replaced with Study Time by Subject Pie Chart) */}
        <Card className="bg-card shadow-lg">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-sm sm:text-lg">Study Time by Subject</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-6 pt-0">
            <SubjectPieChart data={subjects.map(s => ({ ...s, minutes: (subjectStudyTimes[s.id] || 0) / 60 }))} />
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {subjects.map(subject => (
                <div key={subject.id} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: subject.color }} />
                  <span className="text-xs">{subject.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subject Details */}
        <Card className="bg-card shadow-lg">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-xl">Subject Details</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-6 pt-0">
            <div className="space-y-2 sm:space-y-4">
              {subjects.map((subject, index) => (
                <div key={index} className="flex items-center justify-between p-2 sm:p-4 bg-muted/50 rounded-lg border border-border/50">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div 
                      className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                      style={{ backgroundColor: subject.color }}
                    />
                    <span className="font-medium text-foreground text-sm sm:text-base">{subject.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-foreground text-sm sm:text-base">
                      {formatSecondsToHHMMSS(subjectStudyTimes[subject.id] || 0)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
