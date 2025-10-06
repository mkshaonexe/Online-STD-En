
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const NotificationSection = () => {
  const isMobile = useIsMobile();

  return (
    <Card className="animate-fade-in">
      <CardHeader className={isMobile ? 'p-4 pb-2' : ''}>
        <CardTitle className={`flex items-center space-x-2 ${isMobile ? 'text-lg' : ''}`}>
          <Bell size={isMobile ? 18 : 20} />
          <span>Notifications</span>
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-4 ${isMobile ? 'p-4 pt-2' : ''}`}>
        <div className={`flex justify-between ${isMobile ? 'flex-col space-y-3' : 'items-center'}`}>
          <div className={isMobile ? 'space-y-1' : ''}>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>
              Study Reminders
            </div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Get notified when it's time to study
            </div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''}>
            Configure
          </Button>
        </div>
        
        <div className={`flex justify-between ${isMobile ? 'flex-col space-y-3' : 'items-center'}`}>
          <div className={isMobile ? 'space-y-1' : ''}>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>
              Group Activity
            </div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Notifications from your study groups
            </div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''}>
            Configure
          </Button>
        </div>
        
        <div className={`flex justify-between ${isMobile ? 'flex-col space-y-3' : 'items-center'}`}>
          <div className={isMobile ? 'space-y-1' : ''}>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>
              Achievement Updates
            </div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Celebrate your study milestones
            </div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''}>
            Configure
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationSection;
