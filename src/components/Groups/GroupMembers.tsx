import React, { useEffect, useState, useRef } from 'react';
import { User, MoreVertical, AlertTriangle } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import StudyIcon from '../icons/StudyIcon';
import studyProfilePic from '../../../1750522133897.png';
import notStudyProfilePic from '../../../1750522906529.png';
import { Skeleton } from '@/components/ui/skeleton';
import computerStatusImg from '../../../computer.png';
import phoneStatusImg from '../../../phone.png';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';

interface GroupMembersProps {
  groupId: string;
  userRole: string | null;
}

const GroupMembers: React.FC<GroupMembersProps> = ({ groupId, userRole }) => {
  const isMobile = useIsMobile();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [studyTimes, setStudyTimes] = useState<{ [userId: string]: number }>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuth();
  const [liveTimes, setLiveTimes] = useState<{ [userId: string]: { totalToday: number, timestamp: number, pomodoroStatusImg?: string } }>({});
  const liveChannelRef = useRef<any>(null);
  const { theme } = useTheme();
  const [warnedMembers, setWarnedMembers] = useState<{ [userId: string]: boolean }>({});

  function isStudying(userId: string): boolean {
    const live = liveTimes[userId];
    return !!(live && Date.now() - live.timestamp < 5000);
  }

  // Helper to format seconds as HH:MM:SS
  function formatSecondsToHHMMSS(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // Fetch study times for all members
  async function fetchStudyTimesForMembers(membersList: any[]) {
    if (!membersList.length) return;
    const userIds = membersList.map(m => m.id);
    // Get today's 4:00 AM in local time
    const now = new Date();
    const today4am = new Date(now);
    today4am.setHours(4, 0, 0, 0);
    if (now < today4am) {
      today4am.setDate(today4am.getDate() - 1);
    }
    const from = today4am.toISOString();
    const to = now.toISOString();
    // Query all pomodoro_sessions for these users today
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .select('user_id, duration, start_time')
      .in('user_id', userIds)
      .gte('start_time', from)
      .lte('start_time', to);
    if (error || !data) return;
    const map: { [userId: string]: number } = {};
    data.forEach((session: any) => {
      if (!map[session.user_id]) map[session.user_id] = 0;
      map[session.user_id] += session.duration || 0;
    });
    setStudyTimes(map);
  }

  useEffect(() => {
    let subscription: any;
    async function fetchMembersAndTimes() {
      setLoading(true);
      // First, fetch group_members to get user_ids and warned status
      const { data: membersData, error: membersError } = await supabase
        .from('group_members')
        .select('user_id, warned')
        .eq('group_id', groupId);
      
      if (membersError) {
        console.error('Error fetching group members:', membersError);
        setLoading(false);
        return;
      }

      if (!membersData || membersData.length === 0) {
        setMembers([]);
        setLoading(false);
        return;
      }

      // Extract user_ids
      const userIds = membersData.map((m: any) => m.user_id);
      
      // Then fetch user profiles from public.users table
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, full_name, avatar_url')
        .in('id', userIds);

      if (usersError) {
        console.error('Error fetching users:', usersError);
        setLoading(false);
        return;
      }

      // Create a map of user data for quick lookup
      const usersMap = new Map();
      if (usersData) {
        usersData.forEach((user: any) => {
          usersMap.set(user.id, user);
        });
      }

      // Combine group_members data with user profiles
      const membersList = membersData.map((m: any) => {
        const user = usersMap.get(m.user_id);
        return {
          id: m.user_id,
          name: user?.full_name || 'Unknown',
          avatar: user?.avatar_url || '',
          warned: m.warned || false,
        };
      });

      setMembers(membersList);
      
      // Set warnedMembers state from DB
      const warnedMap: { [userId: string]: boolean } = {};
      membersList.forEach((m: any) => { warnedMap[m.id] = !!m.warned; });
      setWarnedMembers(warnedMap);
      
      await fetchStudyTimesForMembers(membersList);
      setLoading(false);
    }
    fetchMembersAndTimes();
    // Real-time updates
    subscription = supabase
      .channel('public:group_members')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members', filter: `group_id=eq.${groupId}` }, fetchMembersAndTimes)
      .subscribe();
    // Poll study times every 10 seconds
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => fetchStudyTimesForMembers(members), 10000);
    return () => {
      if (subscription) supabase.removeChannel(subscription);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [groupId]);

  // Subscribe to Supabase Realtime for live study time
  useEffect(() => {
    if (!groupId) return;
    if (!liveChannelRef.current) {
      liveChannelRef.current = supabase.channel('group_live_study_time');
      liveChannelRef.current.on('broadcast', { event: 'study_time' }, (payload: any) => {
        const { userId, groupId: msgGroupId, totalToday, timestamp, pomodoroStatusImg } = payload.payload;
        if (msgGroupId === groupId) {
          setLiveTimes(prev => ({ ...prev, [userId]: { totalToday, timestamp, pomodoroStatusImg } }));
        }
      });
      liveChannelRef.current.subscribe();
    }
    return () => {
      if (liveChannelRef.current) supabase.removeChannel(liveChannelRef.current);
    };
  }, [groupId]);

  // Helper to get the best (live or db) time for a member
  function getDisplayTime(userId: string) {
    // If we have a recent live time (within 5 seconds), use it
    const live = liveTimes[userId];
    if (live && Date.now() - live.timestamp < 5000) {
      return live.totalToday;
    }
    return studyTimes[userId] || 0;
  }

  return (
    <div>
      <div className={`flex items-center justify-between ${isMobile ? 'mb-3' : 'mb-6'}`}>
        <h2 className={`font-bold text-card-foreground ${isMobile ? 'text-lg' : 'text-2xl'}`}>
          Members
        </h2>
        <span className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
          {loading ? 'Loading...' : `${members.length} members`}
        </span>
      </div>
      
      <div className={`grid gap-2 ${isMobile ? 'grid-cols-4' : 'grid-cols-4'}`}>
        {loading
          ? Array.from({ length: isMobile ? 8 : 12 }).map((_, idx) => (
              <div key={idx} className={`rounded-lg ${theme === 'ash' ? '' : 'bg-card'} ${isMobile ? 'p-1.5' : 'p-3'}`}>
                <div className={`flex flex-col items-center ${isMobile ? 'space-y-1' : 'space-y-2'}`}>
                  <Skeleton className={isMobile ? 'w-7 h-7 mb-1' : 'w-12 h-12 mb-2'} />
                  <Skeleton className={isMobile ? 'h-3 w-10 mb-0.5' : 'h-4 w-16 mb-1'} />
                  <Skeleton className={isMobile ? 'h-2 w-8' : 'h-3 w-12'} />
                </div>
              </div>
            ))
          : members.map((member) => {
              const live = liveTimes[member.id];
              let statusImg = notStudyProfilePic;
              if (live && Date.now() - live.timestamp < 5000) {
                if (live.pomodoroStatusImg) statusImg = live.pomodoroStatusImg;
                else statusImg = studyProfilePic;
              }
              return (
                <div 
                  key={member.id} 
                  className={`relative rounded-lg hover:bg-accent/50 transition-colors ${
                    theme === 'ash' ? '' : 'bg-card'
                  } ${
                    isMobile ? 'p-1.5' : 'p-3'
                  }`}
                >
                  {/* Show warning icon for all users if member is warned */}
                  {warnedMembers[member.id] && (
                    <div className="absolute top-2 right-2 z-20">
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    </div>
                  )}
                  {/* Admin menu: only show if userRole is admin and not self */}
                  {userRole === 'admin' && user?.id !== member.id && (
                    <div className="absolute top-2 right-2 z-30 flex items-center gap-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 rounded-full hover:bg-accent focus:outline-none">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {warnedMembers[member.id] ? (
                            <DropdownMenuItem onClick={async () => {
                              setWarnedMembers(w => ({ ...w, [member.id]: false }));
                              await supabase
                                .from('group_members')
                                .update({ warned: false })
                                .eq('group_id', groupId)
                                .eq('user_id', member.id);
                            }}>Unwarn</DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={async () => {
                              setWarnedMembers(w => ({ ...w, [member.id]: true }));
                              await supabase
                                .from('group_members')
                                .update({ warned: true })
                                .eq('group_id', groupId)
                                .eq('user_id', member.id);
                            }}>Warn</DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => alert(`Suspend ${member.name}`)}>Suspend</DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={async () => {
                              // Remove member from group_members table
                              await supabase
                                .from('group_members')
                                .delete()
                                .eq('group_id', groupId)
                                .eq('user_id', member.id);
                              // Remove from UI immediately
                              setMembers(members => members.filter(m => m.id !== member.id));
                              // Show modern, glassy, small, bottom notification
                              toast({
                                title: 'Member Kicked',
                                description: `${member.name} was successfully kicked from the group`,
                                duration: 3000,
                                style: {
                                  position: 'fixed',
                                  left: '50%',
                                  bottom: '32px',
                                  transform: 'translateX(-50%)',
                                  minWidth: 'min(90vw, 320px)',
                                  maxWidth: '95vw',
                                  padding: window.innerWidth < 500 ? '10px 16px' : '16px 24px',
                                  fontSize: window.innerWidth < 500 ? '0.92rem' : '1rem',
                                  borderRadius: '18px',
                                  background: 'rgba(30, 30, 40, 0.65)',
                                  color: '#fff',
                                  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
                                  backdropFilter: 'blur(12px)',
                                  border: '1.5px solid rgba(255,255,255,0.18)',
                                  zIndex: 9999,
                                },
                                className: 'glass-toast',
                              });
                            }}
                            className="text-red-600"
                          >
                            Kick
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                  <div className={`flex flex-col items-center ${isMobile ? 'space-y-1' : 'space-y-2'}`}>
                    {/* Profile Picture */}
                    <div className="relative">
                      <img
                        src={statusImg}
                        alt={live && Date.now() - live.timestamp < 5000 ? 'Studying' : 'Not Studying'}
                        className={isMobile ? 'w-7 h-7' : 'w-12 h-12'}
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    {/* Name */}
                    <div className="text-center min-w-0 w-full">
                      <span className={`block font-medium truncate ${live && Date.now() - live.timestamp < 5000 ? 'text-orange-500' : ''} ${isMobile ? 'text-[11px]' : 'text-sm'}`} title={member.name}>{member.name}</span>
                      <span className={`block ${live && Date.now() - live.timestamp < 5000 ? 'text-orange-500' : 'text-muted-foreground'} ${isMobile ? 'text-[10px]' : 'text-xs'}`}>{formatSecondsToHHMMSS(getDisplayTime(member.id))}</span>
                    </div>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
};

export default GroupMembers;
