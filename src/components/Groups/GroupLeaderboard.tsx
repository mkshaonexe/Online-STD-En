import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabaseClient';
import { useIsMobile } from '@/hooks/use-mobile';
import { Skeleton } from '@/components/ui/skeleton';

interface GroupLeaderboardProps {
  groupId: string;
}

const GroupLeaderboard: React.FC<GroupLeaderboardProps> = ({ groupId }) => {
  const [period, setPeriod] = useState('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const isMobile = useIsMobile();
  type LeaderboardUser = {
    user_id: string;
    name: string;
    avatar: string;
    total_minutes: number;
    sessions: number;
    rank: number;
  };
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserId() {
      const { data, error } = await supabase.auth.getUser();
      if (data && data.user) setUserId(data.user.id);
    }
    fetchUserId();
  }, []);

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      // 1. Get all group members (just user_ids first)
      const { data: membersData, error: membersError } = await supabase
        .from('group_members')
        .select('user_id')
        .eq('group_id', groupId);
      
      if (membersError || !membersData || membersData.length === 0) {
        setLeaderboardData([]);
        setLoading(false);
        setIsInitialLoad(false);
        return;
      }

      // Extract user_ids
      const memberIds = membersData.map((m: any) => m.user_id);

      // Fetch user profiles from public.users table
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, full_name, avatar_url')
        .in('id', memberIds);

      // Create a map of user data for quick lookup
      const usersMap = new Map();
      if (usersData) {
        usersData.forEach((user: any) => {
          usersMap.set(user.id, user);
        });
      }

      // 2. For each member, get their study time for the period
      const now = new Date();
      let fromDate: Date | null = null;
      if (period === 'day') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (period === 'week') {
        const day = now.getDay();
        fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
      } else if (period === 'month') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }
      
      let sessionsQuery = supabase
        .from('pomodoro_sessions')
        .select('user_id, duration, created_at')
        .in('user_id', memberIds);
      if (fromDate) {
        sessionsQuery = sessionsQuery.gte('created_at', fromDate.toISOString());
      }
      const { data: sessionsData, error: sessionsError } = await sessionsQuery;
      if (sessionsError || !sessionsData) {
        setLeaderboardData([]);
        setLoading(false);
        setIsInitialLoad(false);
        return;
      }
      // 3. Sum durations per user
      const userStats: Record<string, { total_minutes: number; sessions: number }> = {};
      sessionsData.forEach((s: any) => {
        if (!userStats[s.user_id]) userStats[s.user_id] = { total_minutes: 0, sessions: 0 };
        userStats[s.user_id].total_minutes += Math.round((s.duration || 0) / 60);
        userStats[s.user_id].sessions += 1;
      });
      // 4. Build leaderboard array
      const leaderboard: LeaderboardUser[] = memberIds.map((userId: string) => {
        const user = usersMap.get(userId);
        return {
          user_id: userId,
          name: user?.full_name || 'Unknown',
          avatar: user?.avatar_url || '',
          total_minutes: userStats[userId]?.total_minutes || 0,
          sessions: userStats[userId]?.sessions || 0,
          rank: 0,
        };
      }).sort((a, b) => b.total_minutes - a.total_minutes);
      leaderboard.forEach((u, i) => (u.rank = i + 1));
      setLeaderboardData(leaderboard);
      // 5. Set current user rank
      if (userId) {
        const userRank = leaderboard.find(u => u.user_id === userId);
        setCurrentUserRank(userRank ? { ...userRank, rank: leaderboard.indexOf(userRank) + 1 } : null);
      } else {
        setCurrentUserRank(null);
      }
      setLoading(false);
      setIsInitialLoad(false);
    }
    fetchLeaderboard();
  }, [groupId, period, userId]);

  const getRankIcon = (rank?: number) => {
    if (!rank) return null;
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return (
          <div className="h-6 w-6 flex items-center justify-center text-sm font-bold text-muted-foreground">
            #{rank}
          </div>
        );
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    // Always show as hh:mm:ss
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(hours)}:${pad(mins)}:00`;
  };

  const filteredData = leaderboardData.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
          <Skeleton className="h-6 w-32 mb-2" />
          <div className="flex space-x-1">
            {['Today', 'This Week', 'This Month', 'All Time'].map((label, idx) => (
              <Skeleton key={idx} className="h-7 w-16 rounded" />
            ))}
          </div>
        </div>
        {/* Mobile skeleton list */}
        <div className="flex flex-col sm:hidden h-[100vh] -mx-2">
          <div className="h-full flex-1 overflow-y-auto pt-2 pb-20">
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-32 mb-2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from({ length: 8 }).map((_, idx) => (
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
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        {/* Desktop/Tablet skeletons */}
        <div className="hidden sm:block">
          {/* Your Rank Card skeleton */}
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div>
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="text-right">
                  <Skeleton className="h-7 w-20 mb-2" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Search skeleton */}
          <Card>
            <CardContent className="p-4">
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
          {/* Top 3 Performers skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="relative overflow-hidden">
                <CardContent className="p-6 text-center">
                  <Skeleton className="w-10 h-10 mx-auto mb-4 rounded-full" />
                  <Skeleton className="w-16 h-16 mx-auto mb-4 rounded-full" />
                  <Skeleton className="h-5 w-24 mx-auto mb-2" />
                  <Skeleton className="h-7 w-20 mx-auto mb-2" />
                  <Skeleton className="h-4 w-16 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
          {/* Full Leaderboard skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="w-8 h-8 rounded-full" />
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-5 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 px-2 sm:px-0">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
        <h1 className="text-base sm:text-lg font-medium text-foreground text-left">Group Leaderboard</h1>
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList className="flex justify-end space-x-1 text-xs sm:text-sm">
            <TabsTrigger value="day">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
            <TabsTrigger value="all">All Time</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Mobile: Only Group Ranking List */}
      <div className="flex flex-col sm:hidden h-[100vh] -mx-2">
        <div className="h-full flex-1 overflow-y-auto pt-2 pb-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Group Ranking</CardTitle>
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
                  filteredData.map((user, index) => {
                    const isMe = user.user_id === userId;
                    return (
                      <div
                        key={user.user_id || index}
                        className={`flex items-center justify-between p-2 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors${isMe ? ' shadow-md z-10' : ''}`}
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
                              {formatTime(user.total_minutes)}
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
        {currentUserRank && (
          <div className="fixed bottom-20 right-3 z-50 sm:hidden">
            <div className="flex items-center space-x-2 px-2.5 py-1.5 bg-black/70 text-white backdrop-blur-md shadow-lg rounded-xl border border-white/30"
                 style={{ minWidth: 'auto', maxWidth: '90vw' }}>
              <span className="font-bold text-xs drop-shadow">#{currentUserRank.rank}</span>
              <Avatar className="w-6 h-6">
                <AvatarImage src={currentUserRank.avatar} alt={currentUserRank.name} />
                <AvatarFallback>
                  {currentUserRank.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-xs drop-shadow mr-1">{currentUserRank.name}</span>
              <span className="font-bold text-xs drop-shadow">{formatTime(currentUserRank.total_minutes)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Desktop/Tablet: Original Layout */}
      <div className="hidden sm:block">
        {/* Your Rank Card */}
        {currentUserRank && (
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-primary/20 rounded-full">
                    <span className="text-lg font-bold text-primary">#{currentUserRank.rank ?? ''}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Your Group Rank</h3>
                    <p className="text-sm text-muted-foreground">Keep studying to climb higher!</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-foreground">
                    {formatTime(currentUserRank.total_minutes)}
                  </div>
                  <Badge variant="secondary" className="mt-1">{period === 'day' ? 'Today' : period === 'week' ? 'This week' : period === 'month' ? 'This month' : 'All time'}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
              <Input
                placeholder="Search members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Top 3 Performers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredData.slice(0, 3).map((user, index) => (
            <Card 
              key={user.user_id} 
              className={`relative overflow-hidden ${index === 0 ? 'ring-2 ring-yellow-500/20' : ''}`}
            >
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">
                  {getRankIcon(user.rank)}
                </div>
                <Avatar className="w-16 h-16 mx-auto mb-4">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-semibold text-foreground mb-2">{user.name}</h3>
                <div className="text-2xl font-bold text-primary mb-2">
                  {formatTime(user.total_minutes)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {user.sessions} sessions
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Full Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle>All Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredData.map((user) => (
                <div 
                  key={user.user_id} 
                  className={`flex items-center justify-between p-4 rounded-lg hover:bg-muted/50 transition-colors ${
                    user.user_id === currentUserRank?.user_id ? 'bg-primary/5 border border-primary/20' : 'bg-muted/30'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8">
                      {getRankIcon(user.rank)}
                    </div>
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium text-foreground">{user.name}</h4>
                      <p className="text-sm text-muted-foreground">{user.sessions} sessions</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-foreground">
                      {formatTime(user.total_minutes)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Desktop/Tablet: Floating User Rank Button */}
      {currentUserRank && (
        <div className="hidden sm:block fixed bottom-20 right-6 z-50">
          <div className="flex items-center space-x-2 px-3 py-2 bg-black/70 text-white backdrop-blur-md shadow-lg rounded-xl border border-white/30"
               style={{ minWidth: 'auto', maxWidth: '90vw' }}>
            <span className="font-bold text-xs drop-shadow">#{currentUserRank.rank}</span>
            <Avatar className="w-7 h-7">
              <AvatarImage src={currentUserRank.avatar} alt={currentUserRank.name} />
              <AvatarFallback>
                {currentUserRank.name.split(' ').map((n) => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium text-xs drop-shadow mr-1">{currentUserRank.name}</span>
            <span className="font-bold text-xs drop-shadow">{formatTime(currentUserRank.total_minutes)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupLeaderboard;
