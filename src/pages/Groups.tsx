import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus, Users, Search, Globe, Lock } from 'lucide-react';
import GroupDetail from '@/components/Groups/GroupDetail';
import CreateGroupModal from '@/components/Groups/CreateGroupModal';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

// Utility to generate a unique, URL-friendly username from group name
function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^a-z0-9\-]/g, '')    // Remove all non-alphanumeric except -
    .replace(/-+/g, '-')             // Replace multiple - with single -
    .replace(/^-+|-+$/g, '');        // Trim - from start/end
}

const Groups = () => {
  const { groupName } = useParams();
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [groups, setGroups] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  const fetchGroups = useCallback(async () => {
    setLoadingGroups(true);
    if (!user) {
      setLoadingGroups(false);
      return;
    }

    // Fetch all groups with member count
    const { data: groupsData, error: groupsError } = await supabase
      .from('groups')
      .select('*, group_members(count)')
      .order('created_at', { ascending: false });

    if (groupsError) {
      setLoadingGroups(false);
      return;
    }

    // Then fetch user's memberships
    const { data: membershipsData, error: membershipsError } = await supabase
      .from('group_members')
      .select('group_id, role')
      .eq('user_id', user.id);

    if (!membershipsError && groupsData) {
      // Create a map of user's memberships
      const userMemberships = new Map();
      if (membershipsData) {
        membershipsData.forEach(membership => {
          userMemberships.set(membership.group_id, membership.role);
        });
      }

      // Combine groups with membership info and member count
      const groupsWithMembership = groupsData.map(group => ({
        ...group,
        member_count: group.group_members?.[0]?.count ?? 0,
        is_member: userMemberships.has(group.id),
        user_role: userMemberships.get(group.id) || null
      }));

      setGroups(groupsWithMembership);
    }
    setLoadingGroups(false);
  }, [user]);

  useEffect(() => {
    let subscription: any;
    fetchGroups();
    // Real-time updates for groups
    subscription = supabase
      .channel('public:groups')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'groups' }, fetchGroups)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members' }, fetchGroups)
      .subscribe();
    return () => {
      if (subscription) supabase.removeChannel(subscription);
    };
  }, [fetchGroups]);

  // Check if we have a group name in the URL and find the corresponding group
  useEffect(() => {
    if (groupName) {
      const group = groups.find(g => g.username === groupName);
      if (group) {
        setSelectedGroup(group.id);
      }
    }
  }, [groupName, groups]);

  const handleCreateGroup = async (groupData: any) => {
    if (!user) return;
    const trimmedName = groupData.name.trim();
    if (!trimmedName) return;
    const baseSlug = slugify(trimmedName);
    let username = baseSlug;
    let suffix = 1;
    while (groups.some(g => g.username === username)) {
      username = `${baseSlug}-${suffix++}`;
    }
    const { data, error } = await supabase
      .from('groups')
      .insert([
        {
          name: trimmedName,
          description: groupData.description,
          cover_photo_url: groupData.cover_photo_url,
          is_public: groupData.is_public,
          created_by: user.id,
          username,
        }
      ])
      .select()
      .single();
    if (!error && data) {
      await supabase.from('group_members').insert([
        { group_id: data.id, user_id: user.id, role: 'admin' }
      ]);
      // Fetch groups immediately for instant UI update
      fetchGroups();
    } else if (error) {
      alert('Failed to create group: ' + (error.message || 'Unknown error'));
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    if (!user) return;
    
    try {
      // Add user to group_members table
      const { error } = await supabase
        .from('group_members')
        .insert([
          { 
            group_id: groupId, 
            user_id: user.id, 
            role: 'member' 
          }
        ]);
      
      if (error) {
        if (error.code === '23505') { // Unique constraint violation (already a member)
          console.log('User is already a member of this group');
        } else {
          alert('Failed to join group: ' + error.message);
        }
      } else {
        // Successfully joined - fetch updated groups to refresh UI
        fetchGroups();
        toast({
          title: "Group Joined",
          description: "You have successfully joined the group!",
        });
      }
    } catch (error) {
      console.error('Error joining group:', error);
      alert('Failed to join group. Please try again.');
    }
  };

  const handleGroupClick = (group: any) => {
    navigate(`/groups/${group.username}`);
  };

  const handleBackToGroups = () => {
    setSelectedGroup(null);
    navigate('/groups');
  };

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (group.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Show group detail skeleton if loading and groupName is present
  if (groupName && loadingGroups) {
    return (
      <div className="min-h-screen bg-background">
        <div className="relative">
          {/* Cover Skeleton */}
          <div className="bg-muted w-full h-24 sm:h-40 animate-pulse" />
        </div>
        <div className="bg-background border-b border-border p-3 sm:p-4">
          <Skeleton className="h-7 w-1/2 mb-2" />
          <div className="flex items-center space-x-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
        <div className="border-b border-border bg-card sticky top-0 z-10 shadow-sm px-1 sm:px-6">
          <div className="flex">
            {['members', 'about', 'leaderboard'].map(tab => (
              <div key={tab} className="flex-1 flex flex-col items-center py-3 px-3">
                <Skeleton className="h-4 w-4 mb-1 rounded-full" />
                <Skeleton className="h-3 w-10" />
              </div>
            ))}
          </div>
        </div>
        <div className="px-3 py-3 sm:px-6 sm:py-6">
          {/* Members section skeleton */}
          <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-12" />
          </div>
          <div className="grid gap-2 grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="rounded-lg bg-card p-1.5">
                <Skeleton className="w-7 h-7 mb-1" />
                <Skeleton className="h-3 w-10 mb-0.5" />
                <Skeleton className="h-2 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (selectedGroup) {
    const groupObj = groups.find(g => g.id === selectedGroup);
    return (
      <GroupDetail 
        groupId={selectedGroup} 
        onBack={handleBackToGroups}
        group={groupObj}
      />
    );
  }

  return (
    <div className={`${isMobile ? 'space-y-4 px-4 py-4' : 'space-y-8'}`}>
      <div className={`flex justify-between items-center ${isMobile ? 'mb-4' : ''}`}>
        <h1 className={`font-bold text-foreground ${isMobile ? 'text-2xl' : 'text-3xl'}`}>Study Groups</h1>
        <Button 
          onClick={() => setShowCreateModal(true)}
          size={isMobile ? "xs" : "sm"}
          className={isMobile ? 'px-1 py-1 min-w-0 w-7 h-7' : 'px-3 py-2'}
        >
          <Plus size={isMobile ? 16 : 18} />
          {!isMobile && <span className="text-sm ml-2">Create Group</span>}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className={isMobile ? 'p-3' : 'p-6'}>
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground ${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
            <Input
              placeholder="Search groups by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`pl-10 ${isMobile ? 'h-9 text-sm' : ''}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Groups Grid */}
      <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
        {loadingGroups
          ? Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx} className="overflow-hidden">
                {/* Skeleton Cover Photo */}
                <Skeleton className={`w-full ${isMobile ? 'h-20' : 'h-24'} bg-muted`} />
                <div className={`${isMobile ? 'p-3' : 'p-4'}`}>
                  {/* Skeleton Title */}
                  <Skeleton className={`h-5 ${isMobile ? 'w-2/3' : 'w-1/2'} mb-2`} />
                  <div className={`flex items-center justify-between ${isMobile ? 'text-xs' : 'text-sm'}`}>
                    {/* Skeleton Member Count */}
                    <div className="flex items-center space-x-1">
                      <Skeleton className={isMobile ? 'h-3 w-3 rounded-full' : 'h-4 w-4 rounded-full'} />
                      <Skeleton className={isMobile ? 'h-3 w-10' : 'h-4 w-16'} />
                    </div>
                    {/* Skeleton Button */}
                    <Skeleton className={isMobile ? 'h-6 w-12 rounded-md' : 'h-7 w-16 rounded-md'} />
                  </div>
                </div>
              </Card>
            ))
          : filteredGroups.map((group) => (
          <Card 
            key={group.id} 
            className="hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden"
            onClick={() => {
              // Allow viewing if user is a member OR if the group is public
              if (group.is_member || group.is_public) {
                handleGroupClick(group);
              }
              // If not a member and group is private, do nothing on card click
            }}
          >
            {/* Cover Photo */}
            <div 
              className={`bg-cover bg-center bg-muted relative ${isMobile ? 'h-20' : 'h-24'}`}
              style={{ 
                backgroundImage: group.cover_photo_url ? `url(${group.cover_photo_url})` : 'none'
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            </div>

            {/* Group Info Below Cover */}
            <div className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <h3 className={`font-semibold text-foreground mb-2 ${isMobile ? 'text-sm leading-tight' : 'text-base'}`}>
                {group.name}
              </h3>
              <div className={`flex items-center justify-between ${isMobile ? 'text-xs' : 'text-sm'}`}>
                <div className="flex items-center space-x-1 text-muted-foreground">
                  <Users size={isMobile ? 12 : 14} />
                  <span>{group.member_count} members</span>
                </div>
                <Button 
                  size="sm"
                  variant={group.is_member ? "outline" : "default"}
                  className={`${isMobile ? 'h-6 px-2 text-xs' : 'h-7 px-3 text-sm'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (group.is_member) {
                      handleGroupClick(group);
                    } else {
                      handleJoinGroup(group.id);
                    }
                  }}
                >
                  {group.is_member ? 'View' : 'Join'}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredGroups.length === 0 && searchQuery && (
        <Card>
          <CardContent className={`text-center ${isMobile ? 'p-6' : 'p-8'}`}>
            <div className="text-muted-foreground">
              <Search size={isMobile ? 32 : 48} className="mx-auto mb-4 opacity-50" />
              <h3 className={`font-medium mb-2 ${isMobile ? 'text-base' : 'text-lg'}`}>No groups found</h3>
              <p className={isMobile ? 'text-sm' : ''}>Try adjusting your search terms or create a new group.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Group Modal */}
      <CreateGroupModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
};

export default Groups;