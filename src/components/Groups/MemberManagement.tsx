
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UserPlus, UserMinus, Crown, Shield, Search, Mail } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from '@/components/ui/use-toast';

interface MemberManagementProps {
  groupId: string;
}

const MemberManagement: React.FC<MemberManagementProps> = ({ groupId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const isMobile = useIsMobile();

  // Mock members data with roles
  const members = [
    {
      id: '1',
      name: 'Ayanokoji',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      role: 'admin',
      email: 'ayanokoji@example.com',
      joined_at: '2024-05-20',
      status: 'active'
    },
    {
      id: '2',
      name: 'MK Shaon',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      role: 'moderator',
      email: 'mkshaon@example.com',
      joined_at: '2024-05-21',
      status: 'active'
    },
    {
      id: '3',
      name: 'labony',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face',
      role: 'member',
      email: 'labony@example.com',
      joined_at: '2024-05-22',
      status: 'active'
    }
  ];

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter an email address to send invitation",
        variant: "destructive"
      });
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${inviteEmail}`,
      });
      
      setInviteEmail('');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation",
        variant: "destructive"
      });
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (window.confirm(`Are you sure you want to remove ${memberName} from the group?`)) {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        toast({
          title: "Member Removed",
          description: `${memberName} has been removed from the group`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to remove member",
          variant: "destructive"
        });
      }
    }
  };

  const handlePromoteMember = async (memberId: string, memberName: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Member Promoted",
        description: `${memberName} has been promoted to moderator`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to promote member",
        variant: "destructive"
      });
    }
  };

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size={isMobile ? "sm" : "default"}>
          <UserPlus size={isMobile ? 14 : 16} className={isMobile ? 'mr-1' : 'mr-2'} />
          Manage Members
        </Button>
      </DialogTrigger>
      <DialogContent className={`max-w-3xl max-h-[90vh] overflow-y-auto ${isMobile ? 'mx-2' : ''}`}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Member Management
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Invite New Member */}
          <Card>
            <CardHeader>
              <CardTitle className={isMobile ? 'text-lg' : ''}>Invite New Member</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter email address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  type="email"
                />
                <Button onClick={handleInviteMember}>
                  <Mail size={16} className="mr-2" />
                  Invite
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Member Search */}
          <Card>
            <CardHeader>
              <CardTitle className={isMobile ? 'text-lg' : ''}>Current Members</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search members by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Member List */}
              <div className="space-y-3">
                {filteredMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar className={isMobile ? 'w-8 h-8' : 'w-10 h-10'}>
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback>
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className={`font-medium ${isMobile ? 'text-sm' : ''}`}>
                            {member.name}
                          </span>
                          {member.role === 'admin' && (
                            <Crown size={isMobile ? 12 : 14} className="text-yellow-500" />
                          )}
                          {member.role === 'moderator' && (
                            <Shield size={isMobile ? 12 : 14} className="text-blue-500" />
                          )}
                        </div>
                        <p className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
                          {member.email}
                        </p>
                        <p className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
                          Joined {new Date(member.joined_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge variant={
                        member.role === 'admin' ? 'default' : 
                        member.role === 'moderator' ? 'secondary' : 'outline'
                      }>
                        {member.role}
                      </Badge>
                      
                      {member.role !== 'admin' && (
                        <div className="flex space-x-1">
                          {member.role === 'member' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePromoteMember(member.id, member.name)}
                            >
                              <Shield size={12} />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveMember(member.id, member.name)}
                          >
                            <UserMinus size={12} />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MemberManagement;
