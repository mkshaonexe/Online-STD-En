import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useTimerSettings } from '@/contexts/TimerContext';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

type LeaderboardUser = {
  id: string;
  name: string;
  avatar: string;
  totalSeconds: number;
  sessions: number;
  username: string;
  rank: number;
};

const Leaderboard = ({ onUserClick }: { onUserClick?: () => void } = {}) => {
  const [period, setPeriod] = useState('day');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRank, setUserRank] = useState<any>(null);
  const { user } = useAuth ? useAuth() : { user: null };
  const [realTimeElapsed, setRealTimeElapsed] = useState(0);
  const [prevRank, setPrevRank] = useState<number | null>(null);
  const [highlight, setHighlight] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUserId() {
      const { data, error } = await supabase.auth.getUser();
      if (data && data.user) setUserId(data.user.id);
    }
    fetchUserId();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    async function fetchLeaderboard(isFirst = false) {
      if (isFirst) setLoading(true);
      // 1. Get all users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, full_name, avatar_url, username');
      if (usersError || !usersData) {
        setLeaderboardData([]);
        setLoading(false);
        if (isFirst) setIsInitialLoad(false);
        return;
      }
      // 2. For each user, get their study time for today
      // Get today's 4:00 AM in local time
      const now = new Date();
      const today4am = new Date(now);
      today4am.setHours(4, 0, 0, 0);
      if (now < today4am) {
        today4am.setDate(today4am.getDate() - 1);
      }
      const from = today4am.toISOString();
      const to = now.toISOString();
      const userIds = usersData.map((u: any) => u.id);
      let sessionsQuery = supabase
        .from('pomodoro_sessions')
        .select('user_id, duration, start_time')
        .in('user_id', userIds)
        .gte('start_time', from)
        .lte('start_time', to);
      const { data: sessionsData, error: sessionsError } = await sessionsQuery;
      if (sessionsError || !sessionsData) {
        setLeaderboardData([]);
        setLoading(false);
        if (isFirst) setIsInitialLoad(false);
        return;
      }
      // 3. Sum durations per user
      const userStats: Record<string, { totalSeconds: number; sessions: number }> = {};
      sessionsData.forEach((s: any) => {
        if (!userStats[s.user_id]) userStats[s.user_id] = { totalSeconds: 0, sessions: 0 };
        userStats[s.user_id].totalSeconds += (s.duration || 0);
        userStats[s.user_id].sessions += 1;
      });
      // 4. Build leaderboard array
      const leaderboard: LeaderboardUser[] = usersData.map((u: any) => ({
        id: u.id,
        name: u.full_name || u.username || 'Unknown',
        avatar: u.avatar_url || '',
        totalSeconds: userStats[u.id]?.totalSeconds || 0,
        sessions: userStats[u.id]?.sessions || 0,
        username: u.username || '',
        rank: 0,
      })).sort((a, b) => b.totalSeconds - a.totalSeconds);
      leaderboard.forEach((u, i) => (u.rank = i + 1));
      setLeaderboardData(leaderboard);
      // 5. Set current user rank
      if (userId) {
        const userRankObj = leaderboard.find(u => u.id === userId);
        const newRank = userRankObj ? leaderboard.indexOf(userRankObj) + 1 : null;
        if (prevRank && newRank && newRank < prevRank) {
          setHighlight(true);
          setTimeout(() => setHighlight(false), 1500);
        }
        setPrevRank(newRank);
        setUserRank(userRankObj ? { ...userRankObj, rank: newRank } : null);
      } else {
        setUserRank(null);
      }
      setLoading(false);
      if (isFirst) setIsInitialLoad(false);
    }
    fetchLeaderboard(true);
    interval = setInterval(() => fetchLeaderboard(false), 10000);
    return () => clearInterval(interval);
  }, [userId, period]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <div className="h-6 w-6 flex items-center justify-center text-sm font-bold text-muted-foreground">#{rank}</div>;
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // Find the current user's leaderboard entry
  const myEntry = leaderboardData.find(u => u.id === userId);
  // Add real-time elapsed if this is the current user and a session is running
  const myTotalSeconds = (myEntry?.totalSeconds || 0) + realTimeElapsed;

  return (
    <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
        <h1 className="text-base sm:text-lg font-medium text-foreground text-left">Leaderboard</h1>
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList className="flex justify-end space-x-1 text-xs sm:text-sm">
            <TabsTrigger value="day">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
            <TabsTrigger value="all">All Time</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Mobile: Only World Ranking List */}
      <div className="flex flex-col sm:hidden h-[100vh] -mx-2">
        <div className="h-full flex-1 overflow-y-auto pt-2 pb-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">World Ranking</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {isInitialLoad ? (
                  Array.from({ length: 8 }).map((_, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Skeleton className="w-6 h-6 rounded-full" />
                        <Skeleton className="w-8 h-8 rounded-full" />
                        <Skeleton className="h-3 w-16 rounded" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Skeleton className="h-4 w-10 rounded" />
                      </div>
                    </div>
                  ))
                ) : (
                  leaderboardData.map((user, index) => {
                    const isMe = user.id === userId;
                    return (
                      <div
                        key={user.id || index}
                        className={`flex items-center justify-between p-2 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer${isMe ? ' shadow-md z-10' : ''}`}
                        style={isMe && highlight ? { background: '#facc15' } : {}}
                        onClick={() => {
                          if (user.username) {
                            navigate(`/${user.username}`);
                            if (onUserClick) onUserClick();
                          }
                        }}
                        title={user.username ? `View ${user.name}'s profile` : undefined}
                      >
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center justify-center w-6 h-6">
                            {getRankIcon(index + 1)}
                          </div>
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback>
                              {user.name.split(' ').map((n: string) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground text-sm">{user.name}</span>
                            <span className="text-xs text-muted-foreground">Rank #{index + 1}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <div className="font-semibold text-foreground text-sm">
                              {formatTime(user.totalSeconds)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Fixed user rank button at bottom */}
        {myEntry && (
          <div className="fixed bottom-20 right-3 z-50 sm:hidden">
            <div className="flex items-center space-x-2 px-2.5 py-1.5 bg-black/70 text-white backdrop-blur-md shadow-lg rounded-xl border border-white/30"
                 style={{ minWidth: 'auto', maxWidth: '90vw' }}>
              <span className="font-bold text-xs drop-shadow">#{myEntry.rank}</span>
              <Avatar className="w-6 h-6">
                <AvatarImage src={myEntry.avatar} alt={myEntry.name} />
                <AvatarFallback>
                  {myEntry.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-xs drop-shadow mr-1">{myEntry.name}</span>
              <span className="font-bold text-xs drop-shadow">{formatTime(myTotalSeconds)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Desktop/Tablet: Original Layout */}
      <div className="hidden sm:block">
      {/* Top Performers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6">
        {isInitialLoad ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} className="relative overflow-hidden">
                <CardContent className="p-3 sm:p-6 text-center">
                  <div className="flex justify-center mb-2 sm:mb-4">
                    <Skeleton className="w-6 h-6 sm:w-8 sm:h-8 rounded-full" />
                </div>
                  <Skeleton className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 sm:mb-4 rounded-full" />
                  <Skeleton className="h-4 w-16 sm:w-24 mx-auto mb-1 sm:mb-2 rounded" />
                  <Skeleton className="h-5 w-14 sm:w-20 mx-auto mb-1 sm:mb-2 rounded" />
              </CardContent>
            </Card>
          ))
        ) : (
          leaderboardData.slice(0, 3).map((user, index) => (
            <Card
              key={user.id || index}
              className={`relative overflow-hidden ${index === 0 ? 'ring-2 ring-yellow-500/20' : ''} cursor-pointer`}
              onClick={() => user.username && navigate(`/${user.username}`)}
              title={user.username ? `View ${user.name}'s profile` : undefined}
            >
                <CardContent className="p-3 sm:p-6 text-center">
                  <div className="flex justify-center mb-2 sm:mb-4">
                  {getRankIcon(index + 1)}
                </div>
                  <Avatar className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 sm:mb-4">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>
                    {user.name.split(' ').map((n: string) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                  <h3 className="font-semibold text-foreground mb-1 sm:mb-2 text-base sm:text-lg">{user.name}</h3>
                  <div className="text-lg sm:text-2xl font-bold text-primary mb-1 sm:mb-2">
                  {formatTime(user.totalSeconds)}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      {/* Full Leaderboard */}
        <Card className="mt-4">
        <CardHeader>
            <CardTitle className="text-base sm:text-lg">Top Performers</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-2 sm:space-y-4">
            {isInitialLoad ? (
              Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 sm:p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-2 sm:space-x-4">
                      <Skeleton className="w-6 h-6 sm:w-8 sm:w-8 rounded-full" />
                      <Skeleton className="w-8 h-8 sm:w-10 sm:h-10 rounded-full" />
                      <Skeleton className="h-3 w-16 sm:w-24 rounded" />
                  </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                      <Skeleton className="h-4 w-10 sm:w-16 rounded" />
                  </div>
                </div>
              ))
            ) : (
              leaderboardData.map((user, index) => {
                const isMe = user.id === userId;
                return (
                  <div
                    key={user.id || index}
                      className={`flex items-center justify-between p-2 sm:p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer${isMe ? ' shadow-md z-10' : ''}`}
                    style={isMe && highlight ? { background: '#facc15' } : {}}
                    onClick={() => user.username && navigate(`/${user.username}`)}
                    title={user.username ? `View ${user.name}'s profile` : undefined}
                  >
                      <div className="flex items-center space-x-2 sm:space-x-4">
                        <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8">
                        {getRankIcon(index + 1)}
                      </div>
                        <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>
                          {user.name.split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                          <h4 className="font-medium text-foreground text-sm sm:text-base">{user.name}</h4>
                          <p className="text-xs sm:text-sm text-muted-foreground">Rank #{index + 1}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 sm:space-x-4">
                      <div className="text-right">
                          <div className="font-semibold text-foreground text-sm sm:text-base">
                          {formatTime(user.totalSeconds)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
      </div>
      
      {/* Fixed user rank for desktop/tablet */}
      {myEntry && (
        <div className="hidden sm:block fixed bottom-20 right-6 z-50">
          <div className="flex items-center space-x-2 px-3 py-2 bg-black/70 text-white backdrop-blur-md shadow-lg rounded-xl border border-white/30"
               style={{ minWidth: 'auto', maxWidth: '90vw' }}>
            <span className="font-bold text-xs drop-shadow">#{myEntry.rank}</span>
            <Avatar className="w-7 h-7">
              <AvatarImage src={myEntry.avatar} alt={myEntry.name} />
              <AvatarFallback>
                {myEntry.name.split(' ').map((n) => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-xs drop-shadow mr-1">{myEntry.name}</span>
            <span className="font-bold text-xs drop-shadow">{formatTime(myTotalSeconds)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
