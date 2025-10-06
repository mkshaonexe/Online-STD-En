import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, Info, MessageCircle, Trophy, Star, Crown, Share2, MoreVertical } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import GroupMembers from './GroupMembers';
import GroupAbout from './GroupAbout';
import GroupDiscussion from './GroupDiscussion';
import GroupLeaderboard from './GroupLeaderboard';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from '@/components/ui/dropdown-menu';

interface GroupDetailProps {
  groupId: string;
  onBack: () => void;
  group?: any; // Add group prop for real-time data
}

const GroupDetail: React.FC<GroupDetailProps> = ({ groupId, onBack, group }) => {
  const [activeTab, setActiveTab] = useState('members');
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [joining, setJoining] = useState(false);
  const [membersRefreshKey, setMembersRefreshKey] = useState(0);
  const [, forceRerender] = useState(0); // for local rerender
  const navigate = useNavigate();
  const [pendingRequest, setPendingRequest] = useState(false);

  if (!group) {
    return <div className="p-8 text-center text-muted-foreground">Loading group...</div>;
  }

  const isAdmin = group.user_role === 'admin';
  const isMember = group.user_role === 'admin' || group.user_role === 'member';
  const canViewPublicGroup = group.is_public || isMember;
  const isBanned = group.banned_users && user && group.banned_users.includes(user.id);

  const handleJoinGroup = async () => {
    if (!user) return;
    if (isBanned) {
      toast({
        title: 'Banned',
        description: 'You have been banned from this group and cannot join.',
        variant: 'destructive',
      });
      return;
    }
    setJoining(true);
    try {
      if (group.members_approval) {
        // Check if already requested
        const { data: existing, error: checkError } = await supabase
          .from('group_members')
          .select('status')
          .eq('group_id', groupId)
          .eq('user_id', user.id)
          .single();
        if (existing && existing.status === 'pending') {
          toast({ title: 'Already Requested', description: 'Your join request is already pending.' });
          setJoining(false);
          return;
        }
        if (existing && existing.status === 'approved') {
          toast({ title: 'Already a member', description: 'You are already a member of this group.' });
          setJoining(false);
          return;
        }
        // Insert join request as pending
        const { error } = await supabase
          .from('group_members')
          .upsert([
            { group_id: groupId, user_id: user.id, role: 'member', status: 'pending' }
          ]);
        if (error) {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } else {
          toast({ title: 'Join request pending', description: 'An admin must approve your request before you join.' });
        }
        setJoining(false);
        return;
      }
      // Normal join (no approval required)
      const { error } = await supabase
        .from('group_members')
        .insert([
          { group_id: groupId, user_id: user.id, role: 'member', status: 'approved' }
        ]);
      if (error) {
        if (error.code === '23505') {
          toast({ title: 'Already a member', description: 'You are already a member of this group.' });
        } else {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        }
      } else {
        toast({ title: 'Group Joined', description: 'You have successfully joined the group!' });
        // Immediately update group prop locally and force rerender
        if (group) {
          group.user_role = 'member';
          group.is_member = true;
          forceRerender(x => x + 1);
          setMembersRefreshKey(k => k + 1); // force GroupMembers to re-mount
        }
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Failed to join group.', variant: 'destructive' });
    }
    setJoining(false);
  };

  useEffect(() => {
    if (!user || !group?.members_approval) {
      setPendingRequest(false);
      return;
    }
    let cancelled = false;
    supabase
      .from('group_members')
      .select('status')
      .eq('group_id', groupId)
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (!cancelled) setPendingRequest(data?.status === 'pending');
      });
    return () => { cancelled = true; };
  }, [user, group?.members_approval, groupId, joining]);

  const tabs = [
    { id: 'members', label: 'Members', icon: Users },
    { id: 'about', label: 'About', icon: Info },
    ...(group.discussion_enabled && isMember ? [{ id: 'discussion', label: 'Discussion', icon: MessageCircle }] : []),
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy }
  ];

  const handleAdminPanel = () => {
    const groupName = group.username || group.id;
    navigate(`/groups/${groupName}/admin-panel`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section with Cover */}
      <div className="relative">
        {/* Cover Photo */}
        <div 
          className={`bg-cover bg-center relative ${isMobile ? 'h-24' : 'h-40'}`}
          style={{ 
            backgroundImage: group.cover_photo_url ? `url(${group.cover_photo_url})` : 'none',
            backgroundColor: !group.cover_photo_url ? 'hsl(var(--primary))' : undefined
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/60" />
          
          {/* Header Content */}
          <div className={`absolute inset-0 flex flex-col justify-between ${isMobile ? 'p-3' : 'p-4'}`}>
            {/* Top Row */}
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onBack} 
                className={`text-white hover:bg-white/20 backdrop-blur-sm bg-black/20 ${isMobile ? 'h-7 px-2 text-xs' : ''}`}
              >
                <ArrowLeft size={isMobile ? 14 : 16} className={isMobile ? 'mr-1' : 'mr-2'} />
                Back
              </Button>
              {isAdmin && (
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`text-white hover:bg-white/20 backdrop-blur-sm bg-black/20 p-0 ${isMobile ? 'w-6 h-6' : 'w-8 h-8'}`}
                    title="Group Admin"
                    onClick={handleAdminPanel}
                  >
                    <Crown size={isMobile ? 14 : 16} />
                  </Button>
                </div>
              )}
              {/* Member 3-dot menu: only for members, not admins */}
              {!isAdmin && isMember && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={`text-white hover:bg-white/20 backdrop-blur-sm bg-black/20 rounded-full flex items-center justify-center focus:outline-none ${isMobile ? 'w-7 h-7' : 'w-9 h-9'}`}
                      title="More"
                    >
                      <MoreVertical className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={async () => {
                        if (!window.confirm('Are you sure you want to leave this group?')) return;
                        // Remove self from group_members
                        await supabase
                          .from('group_members')
                          .delete()
                          .eq('group_id', groupId)
                          .eq('user_id', user.id);
                        toast({
                          title: 'Left Group',
                          description: 'You have left the group',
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
                        // Immediately redirect to groups list
                        navigate('/groups');
                      }}
                    >
                      Leave Group
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
        
        {/* Group Info Below Cover */}
        <div className={`bg-background border-b border-border ${isMobile ? 'p-3' : 'p-4'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`font-bold mb-1 ${isMobile ? 'text-lg' : 'text-2xl'}`}>{group.name}</h1>
              <div className={`flex items-center space-x-3 text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}> 
                <span>{group.is_public ? "Public group" : "Private group"}</span>
                <span>•</span>
                <span>{group.member_count} members</span>
              </div>
            </div>
            {/* Share button right side of group info */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast({
                  title: 'Link Copied',
                  description: 'Group link copied to clipboard',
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
              }}
              className={`ml-2 flex items-center justify-center rounded-full hover:bg-accent/60 transition-colors focus:outline-none ${isMobile ? 'w-7 h-7 p-0' : 'w-9 h-9 p-0'}`}
              title="Share group link"
            >
              <Share2 className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
            </button>
            {!isMember && (
              isBanned ? (
                <div className="text-destructive font-semibold text-sm ml-2">You have been banned from this group.</div>
              ) : (
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleJoinGroup}
                  disabled={joining || pendingRequest}
                  className="bg-primary text-white hover:bg-primary/90"
                >
                  {pendingRequest ? 'Pending Approval' : (joining ? 'Joining...' : 'Join Group')}
                </Button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-border bg-card sticky top-0 z-10 shadow-sm">
        <div className={isMobile ? 'px-1' : 'px-6'}>
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center border-b-2 transition-colors ${
                    isMobile 
                      ? 'py-3 px-3 flex-1 flex-col space-y-1' 
                      : 'py-4 px-6 space-x-2'
                  } ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon size={isMobile ? 16 : 16} />
                  {!isMobile && (
                    <span className="font-medium text-sm">
                      {tab.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className={`bg-background ${isMobile ? 'px-3 py-3' : 'px-6 py-6'}`}>
        {activeTab === 'members' && (
          <GroupMembers key={membersRefreshKey} groupId={groupId} userRole={group.user_role} />
        )}
        
        {activeTab === 'about' && (
          <GroupAbout group={group} />
        )}
        
        {activeTab === 'discussion' && group.discussion_enabled && isMember && (
          <GroupDiscussion groupId={groupId} userRole={group.user_role} />
        )}
        
        {activeTab === 'discussion' && group.discussion_enabled && !isMember && (
          <Card>
            <CardContent className="text-center p-8">
              <MessageCircle size={48} className="mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">Join to Participate</h3>
              <p className="text-muted-foreground mb-4">
                You need to join this group to access the discussion and interact with other members.
              </p>
              <Button onClick={handleJoinGroup} disabled={joining}>
                {joining ? 'Joining...' : 'Join Group'}
              </Button>
            </CardContent>
          </Card>
        )}
        
        {activeTab === 'leaderboard' && (
          <GroupLeaderboard groupId={groupId} />
        )}
      </div>
    </div>
  );
};

export default GroupDetail;
