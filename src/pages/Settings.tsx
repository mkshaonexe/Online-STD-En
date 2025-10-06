
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProfileSection from '@/components/Settings/ProfileSection';
import ThemeSection from '@/components/Settings/ThemeSection';
import NotificationSection from '@/components/Settings/NotificationSection';
import AccountSection from '@/components/Settings/AccountSection';
import TimerSection from '@/components/Settings/TimerSection';
import { useIsMobile } from '@/hooks/use-mobile';

const Settings = () => {
  const isMobile = useIsMobile();

  return (
    <div className={`space-y-3 ${isMobile ? 'space-y-2' : 'space-y-6 sm:space-y-8'}`}>
      <h1 className={`font-bold text-foreground ${
        isMobile ? 'text-lg px-1' : 'text-3xl'
      }`}>
        Settings
      </h1>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className={`grid w-full ${
          isMobile 
            ? 'grid-cols-3 h-auto gap-0.5 p-0.5' 
            : 'grid-cols-5'
        }`}>
          <TabsTrigger value="profile" className={isMobile ? 'text-xs py-1.5 px-1' : ''}>
            Profile
          </TabsTrigger>
          <TabsTrigger value="theme" className={isMobile ? 'text-xs py-1.5 px-1' : ''}>
            Theme
          </TabsTrigger>
          <TabsTrigger value="timer" className={isMobile ? 'text-xs py-1.5 px-1' : ''}>
            Timer
          </TabsTrigger>
          {isMobile && (
            <>
              <TabsTrigger value="notifications" className="text-xs py-1.5 px-1">
                Notifications
              </TabsTrigger>
              <TabsTrigger value="account" className="text-xs py-1.5 px-1">
                Account
              </TabsTrigger>
            </>
          )}
          {!isMobile && (
            <>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="account">Account</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="profile" className={`space-y-3 ${isMobile ? 'mt-2 px-1' : 'mt-6 space-y-6'}`}>
          <ProfileSection />
        </TabsContent>

        <TabsContent value="theme" className={`space-y-3 ${isMobile ? 'mt-2 px-1' : 'mt-6 space-y-6'}`}>
          <ThemeSection />
        </TabsContent>

        <TabsContent value="timer" className={`space-y-3 ${isMobile ? 'mt-2 px-1' : 'mt-6 space-y-6'}`}>
          <TimerSection />
        </TabsContent>

        <TabsContent value="notifications" className={`space-y-3 ${isMobile ? 'mt-2 px-1' : 'mt-6 space-y-6'}`}>
          <NotificationSection />
        </TabsContent>

        <TabsContent value="account" className={`space-y-3 ${isMobile ? 'mt-2 px-1' : 'mt-6 space-y-6'}`}>
          <AccountSection />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
