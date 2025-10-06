
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, Heart, Reply } from 'lucide-react';

interface GroupDiscussionProps {
  groupId: string;
  userRole: string | null;
}

const GroupDiscussion: React.FC<GroupDiscussionProps> = ({ groupId, userRole }) => {
  const [newMessage, setNewMessage] = useState('');

  // Mock data - this would come from API
  const messages = [
    {
      id: '1',
      user: {
        name: 'Sarah Chen',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face'
      },
      content: 'Hey everyone! Just finished a great study session on algorithms. Anyone want to discuss dynamic programming approaches?',
      timestamp: '2024-06-05T10:30:00Z',
      likes: 5,
      replies: 2
    },
    {
      id: '2',
      user: {
        name: 'Alex Rodriguez',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
      },
      content: 'I found this great resource for linear algebra: https://example.com/linear-algebra-course',
      timestamp: '2024-06-05T09:15:00Z',
      likes: 3,
      replies: 1
    },
    {
      id: '3',
      user: {
        name: 'Emma Johnson',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
      },
      content: 'Good morning everyone! Starting my study session now. Let\'s crush today\'s goals! 💪',
      timestamp: '2024-06-05T08:00:00Z',
      likes: 8,
      replies: 0
    }
  ];

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      // Handle sending message
      console.log('Sending message:', newMessage);
      setNewMessage('');
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return `${Math.floor(diffInHours * 60)} minutes ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Group Discussion</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Messages */}
          <div className="space-y-6 mb-6 max-h-96 overflow-y-auto">
            {messages.map((message) => (
              <div key={message.id} className="flex space-x-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarImage src={message.user.avatar} alt={message.user.name} />
                  <AvatarFallback>
                    {message.user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-foreground text-sm">{message.user.name}</span>
                    <span className="text-xs text-muted-foreground">{formatTimestamp(message.timestamp)}</span>
                  </div>
                  
                  <p className="text-sm text-foreground mt-1 break-words">{message.content}</p>
                  
                  <div className="flex items-center space-x-4 mt-2">
                    <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                      <Heart size={12} className="mr-1" />
                      {message.likes}
                    </Button>
                    {message.replies > 0 && (
                      <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                        <Reply size={12} className="mr-1" />
                        {message.replies} {message.replies === 1 ? 'reply' : 'replies'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          {userRole && (
            <div className="flex space-x-2 pt-4 border-t">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                <Send size={16} />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GroupDiscussion;
