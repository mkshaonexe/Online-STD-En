import React, { useState } from 'react';
import { Menu, Trophy, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import Leaderboard from '@/pages/Leaderboard';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';

const MobileHeader = () => {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const { user } = useAuth();
  const [currentStreak, setCurrentStreak] = useState<number | null>(null);

  React.useEffect(() => {
    async function fetchStreak() {
      if (!user?.id) return;
      const { data, error } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) {
        setCurrentStreak(data.current_streak || 0);
      } else {
        setCurrentStreak(0);
      }
    }
    fetchStreak();
  }, [user?.id]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-1.5 bg-background/95 dark:bg-background/95 backdrop-blur-md border-b border-border/20">
      <SidebarTrigger>
        <Button variant="ghost" size="sm" className="hover:bg-accent/50 h-7 w-7 p-0">
          <Menu className="h-3.5 w-3.5" />
        </Button>
      </SidebarTrigger>
      
      <div className="flex items-center">
        <span className="text-xs font-semibold text-foreground mr-1">{currentStreak !== null ? currentStreak : '--'}</span>
        <Flame className="h-4 w-4 text-orange-500" />
        <Button
          variant="ghost"
          size="sm"
          className="ml-2 hover:bg-accent/50 h-7 w-7 p-0 sm:hidden"
          onClick={() => setShowLeaderboard(true)}
        >
          <Trophy className="h-4 w-4 text-yellow-500" />
        </Button>
        <Sheet open={showLeaderboard} onOpenChange={setShowLeaderboard}>
          <SheetContent side="right" className="p-0 w-full max-w-md sm:hidden">
            <SheetHeader>
              <SheetTitle>Leaderboard</SheetTitle>
            </SheetHeader>
            <div className="overflow-y-auto h-[90vh]">
              <Leaderboard onUserClick={() => setShowLeaderboard(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
};

export default MobileHeader;
