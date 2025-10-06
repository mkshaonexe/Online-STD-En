import React from 'react';
import Navbar from './Navbar';
import BottomNavigation from './BottomNavigation';
import MobileHeader from './MobileHeader';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();
  const location = useLocation();
  const { user } = useAuth();
  const isPomodoroPage = location.pathname.startsWith('/pomodoro');
  const isWelcomePage = location.pathname === '/welcome';
  const isLoggedIn = !!user;
  const showMobileHeader = isMobile && !isPomodoroPage && !(isWelcomePage && !isLoggedIn);
  const showBottomNav = isMobile && !isPomodoroPage && !(isWelcomePage && !isLoggedIn);

  // Ensure sidebar and its trigger/provider context always work and fill the screen
  return (
    <SidebarProvider>
      <div className={`min-h-screen w-full flex theme-transition hardware-accelerated hide-scrollbar ${isPomodoroPage ? 'bg-black' : 'bg-background'}`}>
        {/* Sidebar always rendered, slide-over on mobile, always present on desktop */}
        {!((isWelcomePage && !isLoggedIn) || isPomodoroPage) && <AppSidebar />}

        <div className={`flex-1 flex flex-col theme-transition hide-scrollbar ${isPomodoroPage ? 'bg-black' : 'bg-background'}`}>
          {/* Show mobile header on mobile, navbar on desktop */}
          {showMobileHeader && !isPomodoroPage && <MobileHeader />}
          {!isMobile && !((isWelcomePage && !isLoggedIn) || isPomodoroPage) && <Navbar />}
          
          <main className={`flex-1 mx-auto w-full theme-transition will-change-scroll hide-scrollbar ${
            isMobile 
              ? 'px-1 py-2 pb-16 pt-16' // More compact padding for mobile
              : 'max-w-7xl px-4 sm:px-6 lg:px-8 py-6 xl:py-8'
          } ${isPomodoroPage ? 'bg-black' : ''}`}>
            {children}
          </main>

          {/* Bottom navigation will now only appear on mobile devices */}
          {showBottomNav && !isPomodoroPage && <BottomNavigation />}
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
