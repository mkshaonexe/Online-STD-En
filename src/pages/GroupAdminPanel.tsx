import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, ArrowLeft, Pencil, Check, X, ChevronDown, ChevronUp, Filter, MoreVertical, Shield, BarChart2, Users, Info, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import GroupMembers from '@/components/Groups/GroupMembers';
import MemberManagement from '@/components/Groups/MemberManagement';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatDistanceToNow } from 'date-fns';
import { Filter as FilterIcon } from 'lucide-react';

const groupTypes = [
  { value: 'productive_study', label: 'Productive Study' },
  { value: 'knowledge', label: 'Knowledge' },
  { value: 'casual', label: 'Casual' },
  { value: 'self_improvement', label: 'Self Improvement' },
  { value: 'community', label: 'Community' },
];

const fieldLabels = {
  name: 'Group Name',
  description: 'Group Description',
  rules: 'Group Rules',
  members_approval: 'Members Approval',
  is_public: 'Group Privacy',
  group_type: 'Group Type',
};

// Donut chart component for group quality
function GroupQualityDonut({ percent, size = 90 }) {
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (percent / 100) * circ;
  let color = '#22c55e'; // green
  if (percent < 80 && percent >= 30) color = '#facc15'; // yellow
  if (percent < 30) color = '#ef4444'; // red
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s, stroke 0.4s' }}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.35em"
        fontSize={size * 0.22}
        fontWeight="bold"
        fill={color}
      >
        {Math.round(percent)}%
      </text>
    </svg>
  );
}

// Add this helper to group and count members by join date
function getJoinGraphData(members) {
  // Group by date (YYYY-MM-DD)
  const counts = {};
  members.forEach(m => {
    if (!m.joined_at) return;
    const date = m.joined_at.slice(0, 10);
    counts[date] = (counts[date] || 0) + 1;
  });
  // Sort by date and compute cumulative sum
  const dates = Object.keys(counts).sort();
  let cumulative = 0;
  const allData = dates.map(date => {
    cumulative += counts[date];
    return { date, count: cumulative };
  });
  // Only last 7 days
  const today = new Date();
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const found = allData.find(x => x.date === dateStr);
    last7.push({ date: dateStr, count: found ? found.count : (last7.length > 0 ? last7[last7.length-1].count : 0) });
  }
  return last7;
}

// Simple responsive SVG line chart for join graph
function JoinLineChart({ data, width = 320, height = 90 }) {
  if (!data || data.length === 0) return <div className="text-xs text-muted-foreground">No join data.</div>;
  // Padding
  const pad = 18;
  const w = width - pad * 2;
  const h = height - pad * 2;
  // X/Y scales
  const maxCount = Math.max(...data.map(d => d.count), 1);
  const points = data.map((d, i) => [
    pad + (w * i) / (data.length - 1 || 1),
    pad + h - (h * d.count) / maxCount
  ]);
  const path = points.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="block">
      {/* Axis */}
      <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#d1d5db" strokeWidth={1} />
      <line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke="#d1d5db" strokeWidth={1} />
      {/* Path */}
      <path d={path} fill="none" stroke="#3b82f6" strokeWidth={2.5} />
      {/* Dots */}
      {points.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={2.8} fill="#3b82f6" />
      ))}
      {/* Labels */}
      <text x={pad} y={pad - 4} fontSize={10} fill="#6b7280">{maxCount} members</text>
      <text x={pad} y={height - 2} fontSize={10} fill="#6b7280">{data[0]?.date}</text>
      <text x={width - pad} y={height - 2} fontSize={10} fill="#6b7280" textAnchor="end">{data[data.length - 1]?.date}</text>
    </svg>
  );
}

const GroupAdminPanel: React.FC = () => {
  const { groupName } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editField, setEditField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<any>(null);
  const [debug, setDebug] = useState<any>(null);
  const [groupNotFound, setGroupNotFound] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const [activeTab, setActiveTab] = useState('insights');
  const [members, setMembers] = useState<any[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [showPending, setShowPending] = useState(true);
  const [sortByStudyTime, setSortByStudyTime] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [studyFilter, setStudyFilter] = useState<'none' | 'ns24h' | 'lt1h' | 'lt2h' | 'custom'>('none');
  const [customMinutes, setCustomMinutes] = useState('');
  const [filterPeriod, setFilterPeriod] = useState<'day' | 'week' | 'month'>('day');
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [bannedMembers, setBannedMembers] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const statusOptions = [
    { key: 'all', label: 'All statuses', desc: 'See all of the people who can participate in your group or have participated in the past.' },
    { key: 'invited', label: 'Invited to join', desc: 'These people have been invited and approved to join, but haven\'t accepted yet.' },
    { key: 'warning', label: 'Warning', desc: 'These people have been warned by an admin.' },
    { key: 'suspend', label: 'Suspend', desc: 'These people have been suspended from the group.' },
    { key: 'banned', label: 'Banned', desc: 'These people can\'t view, join or find your group.' },
  ];
  const filteredMembers = members.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    const fetchGroupAndRole = async () => {
      setLoading(true);
      let { data: groupData } = await supabase
        .from('groups')
        .select('*')
        .eq('username', groupName)
        .single();
      if (!groupData) {
        // fallback to id
        const { data } = await supabase
          .from('groups')
          .select('*')
          .eq('id', groupName)
          .single();
        groupData = data;
      }
      setGroup(groupData);
      if (!groupData || !user) {
        setIsAdmin(false);
        setGroupNotFound(!groupData);
        setDebug({ groupData, memberData: null });
        setLoading(false);
        return;
      }
      const { data: memberData } = await supabase
        .from('group_members')
        .select('role')
        .eq('group_id', groupData.id)
        .eq('user_id', user.id)
        .single();
      setDebug({ groupData, memberData });
      const role = memberData?.role;
      setIsAdmin(role === 'admin' || role === 'owner' || role === 'creator');
      setLoading(false);
    };
    fetchGroupAndRole();
  }, [groupName, user]);

  // Fetch members for admin panel list style
  useEffect(() => {
    if (!group?.id) return;
    setMembersLoading(true);
    supabase
      .from('group_members')
      .select('user_id, joined_at, role, warned, status, users(id, full_name, avatar_url, username)')
      .eq('group_id', group.id)
      .order('joined_at', { ascending: false })
      .then(async ({ data, error }) => {
        if (!error && data) {
          const userIds = data.map((m: any) => m.user_id);
          const now = Date.now();
          const since24h = new Date(now - 24 * 60 * 60 * 1000).toISOString();
          const since7d = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
          const since30d = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
          const [sessions24h, sessions7d, sessions30d] = await Promise.all([
            supabase.from('pomodoro_sessions').select('user_id, duration, start_time').in('user_id', userIds).gte('start_time', since24h),
            supabase.from('pomodoro_sessions').select('user_id, duration, start_time').in('user_id', userIds).gte('start_time', since7d),
            supabase.from('pomodoro_sessions').select('user_id, duration, start_time').in('user_id', userIds).gte('start_time', since30d),
          ]);
          const makeMap = (sessions: any) => {
            const map: Record<string, number> = {};
            (sessions.data || []).forEach((s: any) => {
              map[s.user_id] = (map[s.user_id] || 0) + (s.duration || 0);
            });
            return map;
          };
          const map24h = makeMap(sessions24h);
          const map7d = makeMap(sessions7d);
          const map30d = makeMap(sessions30d);
          // Separate pending and approved
          setPendingRequests(data.filter((m: any) => m.status === 'pending').map((m: any) => ({
            id: m.user_id,
            name: m.users?.full_name || 'Unknown',
            avatar: m.users?.avatar_url || '',
            username: m.users?.username || '',
            requested_at: m.joined_at,
          })));
          setMembers(data.filter((m: any) => m.status === 'approved').map((m: any) => ({
            id: m.user_id,
            name: m.users?.full_name || 'Unknown',
            avatar: m.users?.avatar_url || '',
            username: m.users?.username || '',
            joined_at: m.joined_at,
            role: m.role || 'member',
            warned: !!m.warned,
            study_time_day: map24h[m.user_id] || 0,
            study_time_week: map7d[m.user_id] || 0,
            study_time_month: map30d[m.user_id] || 0,
          })));
        }
        setMembersLoading(false);
      });
  }, [group?.id]);

  // Fetch banned users info when group or statusFilter changes
  useEffect(() => {
    const fetchBannedUsers = async () => {
      if (statusFilter !== 'banned' || !group?.banned_users || group.banned_users.length === 0) {
        setBannedMembers([]);
        return;
      }
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, avatar_url, username')
        .in('id', group.banned_users);
      if (!error && data) {
        setBannedMembers(data.map((u: any) => ({
          id: u.id,
          name: u.full_name || 'Unknown',
          avatar: u.avatar_url || '',
          username: u.username || '',
          role: 'banned',
        })));
      } else {
        setBannedMembers([]);
      }
    };
    fetchBannedUsers();
  }, [group?.banned_users, statusFilter]);

  function timeAgo(dateStr: string) {
    if (!dateStr) return '';
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `about ${Math.floor(diff/60)} minute${Math.floor(diff/60)===1?'':'s'} ago`;
    if (diff < 86400) return `about ${Math.floor(diff/3600)} hour${Math.floor(diff/3600)===1?'':'s'} ago`;
    if (diff < 2592000) return `about ${Math.floor(diff/86400)} day${Math.floor(diff/86400)===1?'':'s'} ago`;
    if (diff < 31536000) return `about ${Math.floor(diff/2592000)} month${Math.floor(diff/2592000)===1?'':'s'} ago`;
    return `about ${Math.floor(diff/31536000)} year${Math.floor(diff/31536000)===1?'':'s'} ago`;
  }

  const handleEdit = (field: string) => {
    setEditField(field);
    setEditValue(group[field] ?? (field === 'members_approval' ? false : field === 'is_public' ? true : ''));
  };

  const handleCancel = () => {
    setEditField(null);
    setEditValue(null);
  };

  const handleSave = async () => {
    if (!group || !editField) return;
    setSaving(true);
    const updateObj: any = { [editField]: editValue };
    const { error } = await supabase
      .from('groups')
      .update(updateObj)
      .eq('id', group.id);
    if (!error) {
      setGroup({ ...group, ...updateObj });
      setEditField(null);
      setEditValue(null);
      toast({
        title: 'Saved successfully!',
        duration: 3000,
        style: {
          background: 'rgba(30,30,30,0.7)',
          color: '#fff',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.08)',
        },
        className: 'glass-toast',
      });
    } else {
      toast({
        title: 'Error saving changes.',
        duration: 3000,
        style: {
          background: 'rgba(30,30,30,0.7)',
          color: '#fff',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.08)',
        },
        className: 'glass-toast',
      });
    }
    setSaving(false);
  };

  // Filter members by study time in selected period if filter is active
  const now = new Date();
  let periodLabel = '24h';
  let periodMs = 24 * 60 * 60 * 1000;
  if (filterPeriod === 'week') { periodLabel = '7d'; periodMs = 7 * 24 * 60 * 60 * 1000; }
  if (filterPeriod === 'month') { periodLabel = '30d'; periodMs = 30 * 24 * 60 * 60 * 1000; }
  const filteredByStudy = members.filter(m => {
    if (studyFilter === 'none') return true;
    const studyMins = Math.floor((m[`study_time_${filterPeriod}`] || 0) / 60);
    if (studyFilter === 'ns24h') return studyMins === 0;
    if (studyFilter === 'lt1h') return studyMins > 0 && studyMins < 60;
    if (studyFilter === 'lt2h') return studyMins > 0 && studyMins < 120;
    if (studyFilter === 'custom' && customMinutes) return studyMins > 0 && studyMins < parseInt(customMinutes);
    return true;
  });
  const sortedMembers = sortByStudyTime
    ? [...filteredByStudy].sort((a, b) => (b[`study_time_${filterPeriod}`] || 0) - (a[`study_time_${filterPeriod}`] || 0))
    : filteredByStudy;

  // Mock status filter logic and user lists
  const statusFilteredMembers = statusFilter === 'banned'
    ? bannedMembers
    : sortedMembers.filter(m => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'suspend') return m.role === 'suspend';
        if (statusFilter === 'warning') return m.warned === true;
        if (statusFilter === 'invited') return m.role === 'invited';
        return m.role === statusFilter;
      });

  if (loading) {
    return <div className="flex justify-center items-center min-h-[40vh] text-muted-foreground">Loading...</div>;
  }

  if (groupNotFound) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown size={20} className="text-yellow-500" />
              <span>Admin Panel</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-lg font-semibold text-destructive">Group Not Found</p>
              <p className="text-muted-foreground">The group you are trying to access does not exist.</p>
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft size={16} className="mr-2" /> Go Back
              </Button>
              {debug && (
                <pre className="text-xs text-left mt-4 bg-muted p-2 rounded overflow-x-auto">
                  {JSON.stringify(debug, null, 2)}
                </pre>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown size={20} className="text-yellow-500" />
              <span>Admin Panel</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-lg font-semibold text-destructive">Access Denied</p>
              <p className="text-muted-foreground">You must be a group admin to view this page.</p>
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft size={16} className="mr-2" /> Go Back
              </Button>
              {debug && (
                <pre className="text-xs text-left mt-4 bg-muted p-2 rounded overflow-x-auto">
                  {JSON.stringify(debug, null, 2)}
                </pre>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render settings rows
  const settingsRows = [
    {
      key: 'name',
      value: group.name,
      renderEdit: () => (
        <Input value={editValue} onChange={e => setEditValue(e.target.value)} maxLength={100} className={isMobile ? 'h-7 text-xs px-2 py-1' : 'h-9 text-sm'} />
      ),
    },
    {
      key: 'description',
      value: group.description,
      renderEdit: () => (
        <Textarea value={editValue} onChange={e => setEditValue(e.target.value)} rows={2} maxLength={500} className={isMobile ? 'text-xs px-2 py-1 h-16' : 'text-sm'} />
      ),
    },
    {
      key: 'rules',
      value: group.rules,
      renderEdit: () => (
        <Textarea value={editValue} onChange={e => setEditValue(e.target.value)} rows={1} maxLength={300} className={isMobile ? 'text-xs px-2 py-1 h-12' : 'text-sm'} />
      ),
    },
    {
      key: 'members_approval',
      value: group.members_approval ? 'Approval required' : 'Anyone can join',
      renderEdit: () => (
        <div className="flex items-center gap-1">
          <Switch checked={!!editValue} onCheckedChange={v => setEditValue(v)} className={isMobile ? 'scale-75' : ''} />
          <span className={isMobile ? 'text-[10px]' : 'text-xs text-muted-foreground'}>{editValue ? 'Approval required' : 'Anyone can join'}</span>
        </div>
      ),
    },
    {
      key: 'is_public',
      value: group.is_public ? 'Public' : 'Private',
      renderEdit: () => (
        <div className="flex items-center gap-1">
          <Switch checked={!!editValue} onCheckedChange={v => setEditValue(v)} className={isMobile ? 'scale-75' : ''} />
          <span className={isMobile ? 'text-[10px]' : 'text-xs text-muted-foreground'}>{editValue ? 'Public' : 'Private'}</span>
        </div>
      ),
    },
    {
      key: 'group_type',
      value: group.group_type ? (groupTypes.find(t => t.value === group.group_type)?.label || 'Not set') : 'Not set',
      renderEdit: () => (
        <Select value={editValue || ''} onValueChange={v => setEditValue(v)}>
          <SelectTrigger className={isMobile ? 'h-7 text-xs w-28' : 'h-9 text-sm w-40'}>
            <SelectValue placeholder="Select group type" />
          </SelectTrigger>
          <SelectContent className={isMobile ? 'text-xs' : ''}>
            {groupTypes.map(type => (
              <SelectItem key={type.value} value={type.value} className={isMobile ? 'text-xs px-2 py-1' : ''}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
  ];

  return (
    <div className={`min-h-screen bg-background flex flex-col items-center ${isMobile ? 'py-1 px-0.5' : 'py-8 px-2'}`}>
      <div className="w-full flex justify-start mb-1">
        <Button variant="outline" type="button" onClick={() => navigate(`/groups/${groupName}`)} className={isMobile ? 'h-6 text-xs px-1.5 py-1' : ''}>
          <ArrowLeft size={isMobile ? 10 : 16} className="mr-1" /> Back to Group
        </Button>
      </div>
      <div className={`w-full ${isMobile ? 'max-w-full' : 'max-w-3xl'}`}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className={`mb-2 w-full flex ${isMobile ? 'gap-0' : ''}`}>
            {isMobile ? (
              <>
                <TabsTrigger value="insights" className="flex-1 flex flex-col items-center justify-center p-1"><BarChart2 size={18} /></TabsTrigger>
                <TabsTrigger value="members" className="flex-1 flex flex-col items-center justify-center p-1"><Users size={18} /></TabsTrigger>
                <TabsTrigger value="details" className="flex-1 flex flex-col items-center justify-center p-1"><Info size={18} /></TabsTrigger>
                <TabsTrigger value="adminmod" className="flex-1 flex flex-col items-center justify-center p-1"><Crown size={18} /></TabsTrigger>
              </>
            ) : (
              <>
                <TabsTrigger value="insights" className="flex-1">Insights</TabsTrigger>
                <TabsTrigger value="members" className="flex-1">Members</TabsTrigger>
                <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
                <TabsTrigger value="adminmod" className="flex-1">Admin & Mod</TabsTrigger>
              </>
            )}
          </TabsList>
          <TabsContent value="insights">
            <Card className={isMobile ? 'rounded-md' : ''}>
              <CardHeader className={isMobile ? 'p-2 pb-1' : ''}>
                <CardTitle className={isMobile ? 'text-sm' : ''}>Insights</CardTitle>
              </CardHeader>
              <CardContent className={isMobile ? 'p-2 pt-0' : ''}>
                {/* Group Quality Section */}
                <div className={isMobile ? 'flex flex-row items-center justify-between gap-2 mb-4' : 'flex flex-row items-center gap-8 mb-8'}>
                  <div className={isMobile ? 'flex flex-col items-start flex-1' : 'flex items-center gap-3 flex-1'}>
                    <span className={isMobile ? 'text-xs font-semibold' : 'text-base font-semibold'}>Group Quality</span>
                    <span className={isMobile ? 'text-muted-foreground text-xs mt-0.5' : 'ml-3 text-muted-foreground text-sm'}>
                      (last 24h)
                    </span>
                  </div>
                  <div className={isMobile ? '' : ''}>
                    {/* Calculate group quality: percent of members with study_time_day > 0 */}
                    {(() => {
                      const total = members.length;
                      const active = members.filter(m => (m.study_time_day || 0) > 0).length;
                      const percent = total === 0 ? 0 : (active / total) * 100;
                      return <GroupQualityDonut percent={percent} size={isMobile ? 70 : 90} />;
                    })()}
                  </div>
                </div>
                {/* Member Join Graph Section (side by side) */}
                {(() => {
                  const joinData = getJoinGraphData(members);
                  const total = joinData.length > 0 ? joinData[joinData.length - 1].count : 0;
                  const startDate = joinData.length > 0 ? joinData[0].date : '';
                  const endDate = joinData.length > 0 ? joinData[joinData.length - 1].date : '';
                  return (
                    <div className={isMobile ? 'flex flex-row items-center justify-between gap-2 mt-2' : 'flex flex-row items-center gap-8 mt-2'}>
                      <div className={isMobile ? 'flex flex-col items-start flex-1' : 'flex flex-col items-start flex-1'}>
                        <div className={isMobile ? 'text-xs font-semibold mb-1' : 'text-base font-semibold mb-1'}>Joins (last 7 days)</div>
                        <div className={isMobile ? 'text-[11px] text-muted-foreground mb-0.5' : 'text-sm text-muted-foreground mb-1'}>{total} members</div>
                        <div className={isMobile ? 'text-[10px] text-muted-foreground' : 'text-xs text-muted-foreground'}>{startDate} - {endDate}</div>
                      </div>
                      <div className={isMobile ? '' : 'ml-4'} style={{ minWidth: isMobile ? 220 : 340 }}>
                        <JoinLineChart data={joinData} width={isMobile ? 220 : 340} height={isMobile ? 80 : 120} />
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="members">
            <Card className={isMobile ? 'rounded-md' : ''}>
              <CardHeader className={isMobile ? 'p-2 pb-1' : ''}>
                <CardTitle className={isMobile ? 'text-sm' : ''}>People</CardTitle>
              </CardHeader>
              <CardContent className={isMobile ? 'p-2 pt-0' : ''}>
                {/* Need Approval Section - moved directly below People heading */}
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground mb-1 font-semibold">Need Approval - {pendingRequests.length}</div>
                    <Button variant="ghost" size="icon" onClick={() => setShowPending(v => !v)} aria-label="Toggle Need Approval">
                      {showPending ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </Button>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">These people requested to join your group.</div>
                  {showPending && (
                    pendingRequests.length === 0 ? (
                      <div className="text-muted-foreground text-xs mb-2">No pending requests.</div>
                    ) : (
                      pendingRequests.map((pending) => (
                        <div key={pending.id} className="flex items-center gap-3 py-2 border-b border-border/20 last:border-b-0">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>{pending.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground text-sm truncate">{pending.name}</div>
                            <div className="text-xs text-muted-foreground">Requested to join {timeAgo(pending.requested_at)}</div>
                          </div>
                          <Button size={isMobile ? 'sm' : 'sm'}
                            variant="default"
                            className={`mr-1 px-2 py-1 rounded-full shadow-sm border border-green-400 bg-green-500/80 text-white hover:bg-green-600/90 transition-all ${isMobile ? 'text-[11px] h-6 min-w-[48px]' : 'text-xs h-7 min-w-[60px]'}`}
                            onClick={async () => {
                              await supabase
                                .from('group_members')
                                .update({ status: 'approved' })
                                .eq('group_id', group.id)
                                .eq('user_id', pending.id);
                              toast({ title: 'Request Approved', description: `${pending.name} is now a member.` });
                              setPendingRequests(reqs => reqs.filter(r => r.id !== pending.id));
                              setMembers(mems => [
                                ...mems,
                                {
                                  id: pending.id,
                                  name: pending.name,
                                  avatar: pending.avatar,
                                  username: pending.username,
                                  joined_at: pending.requested_at,
                                  role: 'member',
                                  warned: false,
                                  study_time_day: 0,
                                  study_time_week: 0,
                                  study_time_month: 0,
                                },
                              ]);
                            }}
                          >
                            Approve
                          </Button>
                          <Button size={isMobile ? 'sm' : 'sm'}
                            variant="destructive"
                            className={`px-2 py-1 rounded-full shadow-sm border border-red-400 bg-red-500/80 text-white hover:bg-red-600/90 transition-all ${isMobile ? 'text-[11px] h-6 min-w-[48px]' : 'text-xs h-7 min-w-[60px]'}`}
                            onClick={async () => {
                              await supabase
                                .from('group_members')
                                .delete()
                                .eq('group_id', group.id)
                                .eq('user_id', pending.id);
                              toast({ title: 'Request Rejected', description: `${pending.name}'s request was rejected.` });
                              setPendingRequests(reqs => reqs.filter(r => r.id !== pending.id));
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      ))
                    )
                  )}
                </div>
                {/* Status Filter, Search, and Study Time Filter */}
                <div className="flex items-center gap-2 mb-2">
                  <Popover open={statusDropdownOpen} onOpenChange={setStatusDropdownOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size={isMobile ? 'xs' : 'sm'} className={`flex items-center gap-2 rounded-md shadow border ${isMobile ? 'px-2 py-1 text-[11px] h-7 min-w-[80px]' : 'px-4 py-2 text-xs h-8 min-w-[120px]'}`} onClick={() => setStatusDropdownOpen(v => !v)}>
                        <span className={isMobile ? 'text-[11px]' : ''}>{statusOptions.find(opt => opt.key === statusFilter)?.label || 'All statuses'}</span>
                        <ChevronDown className={isMobile ? 'w-3 h-3' : 'w-4 h-4'} />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className={isMobile ? "w-36 p-0 rounded-md shadow-lg bg-background border text-[11px]" : "w-80 p-0 rounded-md shadow-lg bg-background border"}>
                      <div className={isMobile ? "py-0.5" : "py-2"}>
                        {statusOptions.map(opt => (
                          <div key={opt.key} className={`px-2 py-0.5 cursor-pointer ${statusFilter === opt.key ? 'bg-muted/40 border-l-4 border-primary' : ''} ${isMobile ? 'text-[11px]' : ''}`} onClick={() => { setStatusFilter(opt.key); setStatusDropdownOpen(false); }}>
                            <div className={isMobile ? 'font-semibold text-[11px]' : 'font-semibold text-sm'}>{opt.label}</div>
                            <div className={isMobile ? 'text-[9px] text-muted-foreground' : 'text-xs text-muted-foreground'}>{opt.desc}</div>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <div className="flex-1 relative">
                    <Search className={`absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground ${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                    <Input
                      placeholder="Search"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className={`bg-background border-border text-foreground placeholder:text-muted-foreground ${isMobile ? 'pl-7 pr-2 py-1 text-[11px] h-7' : 'pl-10 pr-3 py-2 text-xs h-8'}`}
                    />
                  </div>
                  {/* Study Time Filter Popover */}
                  <Popover open={filterOpen} onOpenChange={setFilterOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size={isMobile ? 'xs' : 'icon'} className={`ml-1 ${isMobile ? 'h-7 w-7 p-0 flex items-center justify-center' : ''}`}>
                        <FilterIcon
                          className={isMobile ? 'w-3 h-3' : 'w-4 h-4'}
                          color={(studyFilter !== 'none' && (studyFilter !== 'custom' || !!customMinutes)) ? '#facc15' : undefined}
                          style={(studyFilter !== 'none' && (studyFilter !== 'custom' || !!customMinutes)) ? { filter: 'drop-shadow(0 0 2px #facc15)' } : {}}
                        />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className={isMobile ? "w-40 p-1 rounded-md shadow-lg bg-background border text-[11px]" : "w-64 p-2 rounded-md shadow-lg bg-background border"}>
                      <div className={isMobile ? 'flex mb-1 border-b pb-1 gap-1' : 'flex mb-2 border-b pb-2 gap-2'}>
                        {['day', 'week', 'month'].map(period => (
                          <Button
                            key={period}
                            variant={filterPeriod === period ? 'default' : 'ghost'}
                            size="sm"
                            className={isMobile ? 'flex-1 px-1 py-0 h-6 text-[11px]' : 'flex-1'}
                            onClick={() => setFilterPeriod(period as typeof filterPeriod)}
                          >
                            {period.charAt(0).toUpperCase() + period.slice(1)}
                          </Button>
                        ))}
                      </div>
                      <div className={isMobile ? 'flex flex-col gap-1' : 'flex flex-col gap-2'}>
                        <Button variant={studyFilter === 'ns24h' ? 'default' : 'ghost'} size="sm" className={isMobile ? 'h-6 text-[11px]' : ''} onClick={() => { setStudyFilter(studyFilter === 'ns24h' ? 'none' : 'ns24h'); setFilterOpen(false); }}>NS 24h (No study in 24h)</Button>
                        <Button variant={studyFilter === 'lt1h' ? 'default' : 'ghost'} size="sm" className={isMobile ? 'h-6 text-[11px]' : ''} onClick={() => { setStudyFilter(studyFilter === 'lt1h' ? 'none' : 'lt1h'); setFilterOpen(false); }}>SLT 1H (Less than 1h)</Button>
                        <Button variant={studyFilter === 'lt2h' ? 'default' : 'ghost'} size="sm" className={isMobile ? 'h-6 text-[11px]' : ''} onClick={() => { setStudyFilter(studyFilter === 'lt2h' ? 'none' : 'lt2h'); setFilterOpen(false); }}>SLT 2H (Less than 2h)</Button>
                        <div className={isMobile ? 'flex items-center gap-1' : 'flex items-center gap-2'}>
                          <Input
                            type="number"
                            min={1}
                            placeholder="Custom min"
                            value={customMinutes}
                            onChange={e => setCustomMinutes(e.target.value)}
                            className={isMobile ? 'flex-1 h-6 text-[11px] px-1' : 'flex-1 h-8 text-xs'}
                          />
                          <Button
                            variant={studyFilter === 'custom' ? 'default' : 'ghost'}
                            size="sm"
                            className={isMobile ? 'h-6 text-[11px] px-1' : ''}
                            onClick={() => { setStudyFilter('custom'); setFilterOpen(false); }}
                          >
                            Custom
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
                {/* Members List */}
                <div className={`mb-2 ${isMobile ? 'space-y-1' : ''}`}>
                  <div className={`text-xs text-muted-foreground mb-1 font-semibold ${isMobile ? 'text-[10px]' : ''}`}>Members - {members.length}</div>
                  <div className={`text-xs text-muted-foreground mb-2 ${isMobile ? 'text-[10px]' : ''}`}>These are people who've joined your group.</div>
                  {membersLoading ? (
                    <div className={`text-center text-muted-foreground py-4 ${isMobile ? 'text-xs' : ''}`}>Loading...</div>
                  ) : (
                    <>
                      {(showAll ? statusFilteredMembers : statusFilteredMembers.slice(0, isMobile ? 5 : 10)).map((member, idx) => (
                        <div key={member.id} className={`flex items-center gap-2 py-1 border-b border-border/20 last:border-b-0 ${isMobile ? 'text-xs' : ''} relative`}>
                          <div
                            className="flex items-center gap-1 cursor-pointer group flex-1"
                            onClick={() => {
                              if (member.username && member.username.length > 0) {
                                navigate(`/${member.username}`);
                              } else {
                                toast({
                                  title: 'This user does not have a public profile username set.',
                                  description: '',
                                  duration: 2000,
                                  style: {
                                    background: 'rgba(30, 30, 30, 0.85)',
                                    color: '#fff',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid rgba(255,255,255,0.18)',
                                    boxShadow: '0 4px 32px 0 rgba(31, 38, 135, 0.10)',
                                    fontWeight: 500,
                                    fontSize: isMobile ? 12 : 14,
                                    textShadow: '0 1px 2px rgba(0,0,0,0.15)',
                                  },
                                  className: 'glass-toast',
                                });
                              }
                            }}
                            title={`View ${member.name}'s profile`}
                          >
                            <Avatar className={isMobile ? 'w-6 h-6 group-hover:ring-2 group-hover:ring-primary transition' : 'w-8 h-8 group-hover:ring-2 group-hover:ring-primary transition'}>
                              <AvatarImage src={member.avatar} alt={member.name} />
                              <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div className={`flex-1 min-w-0 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                              <div className={`font-medium text-foreground truncate group-hover:underline flex items-center gap-1 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                {member.name}
                                {member.warned && (
                                  <AlertTriangle className={isMobile ? 'w-3 h-3' : 'w-4 h-4'} style={{ color: '#facc15' }} />
                                )}
                              </div>
                              <div className={`text-muted-foreground ${isMobile ? 'text-[9px]' : 'text-xs'}`}>Joined {timeAgo(member.joined_at)}</div>
                              <div className={`text-primary font-mono mt-0.5 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>{(() => {
                                let seconds = 0;
                                if (filterPeriod === 'day') seconds = member.study_time_day || 0;
                                else if (filterPeriod === 'week') seconds = member.study_time_week || 0;
                                else if (filterPeriod === 'month') seconds = member.study_time_month || 0;
                                const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
                                const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
                                const s = (seconds % 60).toString().padStart(2, '0');
                                return `${h}:${m}:${s}`;
                              })()}</div>
                            </div>
                          </div>
                          <div className="flex items-center h-full">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="ghost" size={isMobile ? 'icon' : 'icon'} className={`text-muted-foreground ${isMobile ? 'h-6 w-6 p-0' : ''}`}>
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent align="end" className={`w-28 p-1 ${isMobile ? 'text-xs' : ''}`} >
                                {/* Warn/Unwarn Button */}
                                {member.warned ? (
                                  <Button
                                    variant="ghost"
                                    size={isMobile ? 'sm' : 'sm'}
                                    className="w-full justify-start text-yellow-500"
                                    onClick={async () => {
                                      await supabase
                                        .from('group_members')
                                        .update({ warned: false })
                                        .eq('group_id', group.id)
                                        .eq('user_id', member.id);
                                      toast({
                                        title: 'Warning Removed',
                                        description: `${member.name} is no longer warned`,
                                        duration: 2000,
                                        style: {
                                          position: 'fixed',
                                          left: '50%',
                                          bottom: '32px',
                                          transform: 'translateX(-50%)',
                                          minWidth: 'min(90vw, 220px)',
                                          maxWidth: '95vw',
                                          padding: isMobile ? '8px 14px' : '12px 20px',
                                          fontSize: isMobile ? '0.92rem' : '1rem',
                                          borderRadius: '14px',
                                          background: 'rgba(30, 30, 40, 0.65)',
                                          color: '#fff',
                                          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
                                          backdropFilter: 'blur(12px)',
                                          border: '1.5px solid rgba(255,255,255,0.18)',
                                          zIndex: 9999,
                                        },
                                        className: 'glass-toast',
                                      });
                                      setMembers(members => members.map(m => m.id === member.id ? { ...m, warned: false } : m));
                                    }}
                                  >Unwarn</Button>
                                ) : (
                                  <Button
                                    variant="ghost"
                                    size={isMobile ? 'sm' : 'sm'}
                                    className="w-full justify-start text-warning"
                                    onClick={async () => {
                                      await supabase
                                        .from('group_members')
                                        .update({ warned: true })
                                        .eq('group_id', group.id)
                                        .eq('user_id', member.id);
                                      toast({
                                        title: 'Member Warned',
                                        description: `${member.name} has been warned`,
                                        duration: 2000,
                                        style: {
                                          position: 'fixed',
                                          left: '50%',
                                          bottom: '32px',
                                          transform: 'translateX(-50%)',
                                          minWidth: 'min(90vw, 220px)',
                                          maxWidth: '95vw',
                                          padding: isMobile ? '8px 14px' : '12px 20px',
                                          fontSize: isMobile ? '0.92rem' : '1rem',
                                          borderRadius: '14px',
                                          background: 'rgba(30, 30, 40, 0.65)',
                                          color: '#fff',
                                          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
                                          backdropFilter: 'blur(12px)',
                                          border: '1.5px solid rgba(255,255,255,0.18)',
                                          zIndex: 9999,
                                        },
                                        className: 'glass-toast',
                                      });
                                      setMembers(members => members.map(m => m.id === member.id ? { ...m, warned: true } : m));
                                    }}
                                  >Warn</Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size={isMobile ? 'sm' : 'sm'}
                                  className="w-full justify-start text-muted-foreground"
                                  onClick={async () => {
                                    if (!window.confirm('Are you sure you want to ban this member? This action cannot be undone.')) return;
                                    // Remove from group_members
                                    await supabase
                                      .from('group_members')
                                      .delete()
                                      .eq('group_id', group.id)
                                      .eq('user_id', member.id);
                                    // Add to banned_users array (assume group.banned_users exists)
                                    const bannedUsers = Array.isArray(group.banned_users) ? group.banned_users : [];
                                    if (!bannedUsers.includes(member.id)) {
                                      const newBanned = [...bannedUsers, member.id];
                                      await supabase
                                        .from('groups')
                                        .update({ banned_users: newBanned })
                                        .eq('id', group.id);
                                      setGroup({ ...group, banned_users: newBanned });
                                    }
                                    toast({
                                      title: 'Member Banned',
                                      description: `${member.name} has been banned from the group`,
                                      duration: 2000,
                                      style: {
                                        position: 'fixed',
                                        left: '50%',
                                        bottom: '32px',
                                        transform: 'translateX(-50%)',
                                        minWidth: 'min(90vw, 220px)',
                                        maxWidth: '95vw',
                                        padding: isMobile ? '8px 14px' : '12px 20px',
                                        fontSize: isMobile ? '0.92rem' : '1rem',
                                        borderRadius: '14px',
                                        background: 'rgba(30, 30, 40, 0.65)',
                                        color: '#fff',
                                        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
                                        backdropFilter: 'blur(12px)',
                                        border: '1.5px solid rgba(255,255,255,0.18)',
                                        zIndex: 9999,
                                      },
                                      className: 'glass-toast',
                                    });
                                    setMembers(members => members.filter(m => m.id !== member.id));
                                  }}
                                >Ban</Button>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                      ))}
                      {statusFilteredMembers.length > 10 && !showAll && (
                        <div className="text-right mt-2">
                          <Button variant="link" size="sm" onClick={() => setShowAll(true)}>See all</Button>
                        </div>
                      )}
                      {statusFilteredMembers.length === 0 && <div className="text-center text-muted-foreground py-8">No members found.</div>}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="details">
            <Card className={isMobile ? 'rounded-md border border-border w-full max-w-full overflow-x-auto' : 'border border-border'}>
              <CardHeader className={isMobile ? 'p-1 pb-0.5' : 'p-2 pb-1'}>
                <CardTitle className={`flex items-center space-x-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                  <Crown size={isMobile ? 12 : 22} className="text-yellow-500" />
                  <span>Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className={isMobile ? 'p-1 pt-0' : 'p-2 pt-0'}>
                <div className={`divide-y divide-border ${isMobile ? 'space-y-1' : ''}`}
                  style={isMobile ? { minWidth: 0, maxWidth: '100vw', overflowX: 'auto' } : {}}>
                  {settingsRows.map(row => {
                    const isExpandable = row.key === 'description' || row.key === 'rules';
                    const value = row.value || <span className="italic text-[9px]">Not set</span>;
                    return (
                      <div key={row.key} className={`flex flex-col sm:flex-row sm:items-center justify-between ${isMobile ? 'py-0.5 gap-0.5' : 'py-3 gap-2'}`}
                        style={isMobile ? { wordBreak: 'break-word', minWidth: 0, maxWidth: '100vw', flexDirection: 'row', alignItems: 'center' } : {}}>
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium text-foreground ${isMobile ? 'text-xs mb-0.5' : 'text-sm mb-1'}`}>{fieldLabels[row.key as keyof typeof fieldLabels]}</div>
                          {editField === row.key ? (
                            <div>{row.renderEdit()}</div>
                          ) : isExpandable ? (
                            <div className={`text-muted-foreground ${isMobile ? 'text-[10px]' : 'text-sm'} whitespace-pre-line break-words`} style={isMobile ? { maxHeight: 64, overflowY: 'auto', paddingRight: 2 } : {}}>
                              {value}
                            </div>
                          ) : (
                            <div className={`truncate text-muted-foreground ${isMobile ? 'text-[10px]' : 'text-sm'}`}>{value}</div>
                          )}
                        </div>
                        <div className={`flex items-center gap-1 mt-0.5 sm:mt-0 ${isMobile ? 'ml-auto' : ''}`} style={isMobile ? { marginLeft: 'auto' } : {}}>
                          {row.key === 'members_approval' ? (
                            <Switch
                              checked={group.members_approval}
                              onCheckedChange={async (v) => {
                                setEditField(null);
                                setEditValue(null);
                                setSaving(true);
                                const updateObj: any = { members_approval: v };
                                const { error } = await supabase
                                  .from('groups')
                                  .update(updateObj)
                                  .eq('id', group.id);
                                if (!error) {
                                  setGroup({ ...group, ...updateObj });
                                  toast({
                                    title: `Members Approval ${v ? 'enabled' : 'disabled'}`,
                                    duration: 2000,
                                    style: {
                                      background: 'rgba(30, 30, 30, 0.85)',
                                      color: '#fff',
                                      backdropFilter: 'blur(10px)',
                                      border: '1px solid rgba(255,255,255,0.18)',
                                      boxShadow: '0 4px 32px 0 rgba(31, 38, 135, 0.10)',
                                      fontWeight: 500,
                                      fontSize: isMobile ? 12 : 14,
                                      textShadow: '0 1px 2px rgba(0,0,0,0.15)',
                                    },
                                    className: 'glass-toast',
                                  });
                                } else {
                                  toast({
                                    title: 'Error updating approval setting.',
                                    duration: 2000,
                                    style: {
                                      background: 'rgba(255,0,0,0.15)',
                                      color: '#fff',
                                      backdropFilter: 'blur(12px)',
                                      border: '1px solid rgba(255,255,255,0.18)',
                                      fontWeight: 500,
                                      fontSize: isMobile ? 12 : 14,
                                    },
                                    className: 'glass-toast',
                                  });
                                }
                                setSaving(false);
                              }}
                              className={isMobile ? 'scale-75' : ''}
                            />
                          ) : editField === row.key ? (
                            <>
                              <Button size="icon" variant="ghost" onClick={handleSave} disabled={saving} className={isMobile ? 'text-green-600 h-6 w-6' : 'text-green-600'}>
                                <Check size={isMobile ? 12 : 18} />
                              </Button>
                              <Button size="icon" variant="ghost" onClick={handleCancel} className={isMobile ? 'text-destructive h-6 w-6' : 'text-destructive'}>
                                <X size={isMobile ? 12 : 18} />
                              </Button>
                            </>
                          ) : (
                            <Button size="icon" variant="ghost" onClick={() => handleEdit(row.key)} className={isMobile ? 'h-6 w-6' : ''}>
                              <Pencil size={isMobile ? 12 : 18} />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="adminmod">
            <Card className={isMobile ? 'rounded-md' : ''}>
              <CardHeader className={isMobile ? 'p-2 pb-1' : ''}>
                <CardTitle className={isMobile ? 'text-sm' : ''}>Admin & Mod</CardTitle>
              </CardHeader>
              <CardContent className={isMobile ? 'p-2 pt-0' : ''}>
                <div className="space-y-4">
                  {members.filter(m => m.role !== 'banned').filter(m => m.role === 'admin' || m.role === 'moderator').length === 0 ? (
                    <div className="text-muted-foreground text-center">No admins or moderators found.</div>
                  ) : (
                    members.filter(m => m.role !== 'banned').filter(m => m.role === 'admin' || m.role === 'moderator').map((member) => (
                      <div key={member.id} className="flex items-center gap-3 py-2 border-b border-border/20 last:border-b-0">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-foreground text-base truncate flex items-center gap-2">
                            {member.name}
                            {member.role === 'admin' && <Crown size={16} className="text-yellow-500" />}
                            {member.role === 'moderator' && <Shield size={16} className="text-blue-500" />}
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">{member.role}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default GroupAdminPanel; 