import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar } from '@/components/ui/sidebar';
import { BookOpen, FileText, CheckSquare, Clock, Star, Info, Book, Video, Play, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubjects } from '@/contexts/SubjectsContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const studyingItems = [{
  title: 'Books & Papers',
  url: '/books-papers',
  icon: Book
}, {
  title: 'Assessments',
  url: '/assessments',
  icon: FileText
}, {
  title: 'Modules',
  url: '/modules',
  icon: BookOpen
}, {
  title: 'Tasks',
  url: '/tasks',
  icon: CheckSquare
}];

const revisionItems = [{
  title: 'Practice Questions',
  url: '/practice-questions',
  icon: CheckSquare
}, {
  title: 'Revision Timetable',
  url: '/revision-timetable',
  icon: Clock
}, {
  title: 'Study Skills',
  url: '/study-skills',
  icon: Star
}];

const infoItems = [{
  title: 'Notion Guide',
  url: '/notion-guide',
  icon: Info
}, {
  title: 'Food for Thought',
  url: '/food-for-thought',
  icon: Book
}];

export function AppSidebar() {
  const { state, setOpenMobile, isMobile } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { subjects } = useSubjects();
  const { theme } = useTheme();
  const { user } = useAuth();
  const currentPath = location.pathname;
  const collapsed = state === 'collapsed';
  const [avatarCacheBust, setAvatarCacheBust] = useState(0);
  const [showDevModal, setShowDevModal] = useState(false);

  useEffect(() => {
    setAvatarCacheBust(Date.now());
  }, [user?.avatar_url]);

  const sidebarAvatarUrl = user?.avatar_url ? `${user.avatar_url}?cb=${avatarCacheBust}` : undefined;

  const isActive = (path: string) => currentPath === path;
  
  const getNavCls = (isActiveRoute: boolean) => {
    const baseClasses = "flex items-center w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 theme-transition";
    
    if (isActiveRoute) {
      return `${baseClasses} bg-primary text-primary-foreground shadow-sm`;
    }
    
    return `${baseClasses} text-muted-foreground hover:bg-accent hover:text-accent-foreground`;
  };

  const getThemeColors = () => {
    switch (theme) {
      case 'green':
        return {
          studyingColor: 'text-green-600',
          studyingBorder: 'border-green-200',
          revisionColor: 'text-green-700',
          revisionBorder: 'border-green-300',
          infoColor: 'text-green-500',
          infoBorder: 'border-green-200',
          subjectsColor: 'text-green-600',
          subjectsBorder: 'border-green-200'
        };
      case 'blue':
        return {
          studyingColor: 'text-blue-600',
          studyingBorder: 'border-blue-200',
          revisionColor: 'text-blue-700',
          revisionBorder: 'border-blue-300',
          infoColor: 'text-blue-500',
          infoBorder: 'border-blue-200',
          subjectsColor: 'text-blue-600',
          subjectsBorder: 'border-blue-200'
        };
      case 'orange':
        return {
          studyingColor: 'text-orange-600',
          studyingBorder: 'border-orange-200',
          revisionColor: 'text-orange-700',
          revisionBorder: 'border-orange-300',
          infoColor: 'text-orange-500',
          infoBorder: 'border-orange-200',
          subjectsColor: 'text-orange-600',
          subjectsBorder: 'border-orange-200'
        };
      default:
        return {
          studyingColor: 'text-green-600',
          studyingBorder: 'border-green-200',
          revisionColor: 'text-orange-600',
          revisionBorder: 'border-orange-200',
          infoColor: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
          infoBorder: theme === 'dark' ? 'border-gray-800' : 'border-gray-200',
          subjectsColor: 'text-green-600',
          subjectsBorder: 'border-green-200'
        };
    }
  };

  const handleStartSession = (subjectName: string) => {
    navigate(`/pomodoro?subject=${encodeURIComponent(subjectName)}&autoStart=true`);
  };

  // List of under development routes
  const underDevRoutes = [
    '/assessments',
    '/modules',
    '/practice-questions',
    '/revision-timetable',
    '/study-skills',
    '/notion-guide',
    '/food-for-thought',
  ];

  // Intercept navigation for under development items
  const handleNavAndClose = (url: string) => {
    if (underDevRoutes.includes(url)) {
      setShowDevModal(true);
      return;
    }
    navigate(url);
    if (isMobile) setOpenMobile(false);
  };

  const handleViewProfile = () => {
    navigate('/profile');
  };

  const themeColors = getThemeColors();

  return (
    <>
      <Sidebar 
        collapsible="offcanvas" 
        className={`bg-background shadow-xl border-r border-border theme-transition hardware-accelerated ${
          isMobile ? 'rounded-tr-[20px]' : ''
        }`}
      >
        <SidebarHeader className="bg-background border-b border-border p-4 theme-transition">
          {!collapsed && (
            <div className="flex items-center gap-3 cursor-pointer theme-transition hover:bg-accent/50 rounded-lg p-2 -m-2" onClick={handleViewProfile}>
              <Avatar className="w-10 h-10">
                <AvatarImage src={sidebarAvatarUrl} alt={user?.name || user?.full_name || 'Guest'} />
                <AvatarFallback>
                  {(user?.name || user?.full_name || 'G').split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-lg font-semibold text-foreground">{user?.name || user?.full_name || 'Guest'}</h2>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mx-auto cursor-pointer theme-transition hover:scale-105 transition-transform" onClick={handleViewProfile}>
              <User className="h-4 w-4 text-primary-foreground" />
            </div>
          )}
        </SidebarHeader>

        <SidebarContent className="bg-background px-3 py-4 theme-transition">
          {/* STUDYING Section */}
          <SidebarGroup className="mb-8">
            <SidebarGroupLabel className={`font-bold uppercase text-sm tracking-wide mb-3 px-3 ${themeColors.studyingColor} border-b ${themeColors.studyingBorder} pb-2 theme-transition`}>
              Studying
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {studyingItems.map(item => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.url} 
                        className={getNavCls(isActive(item.url))}
                        onClick={() => handleNavAndClose(item.url)}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        {!collapsed && <span className="ml-3 truncate">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* REVISION Section */}
          <SidebarGroup className="mb-8">
            <SidebarGroupLabel className={`font-bold uppercase text-sm tracking-wide mb-3 px-3 ${themeColors.revisionColor} border-b ${themeColors.revisionBorder} pb-2 theme-transition`}>
              Revision
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {revisionItems.map(item => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={getNavCls(isActive(item.url))}
                        onClick={() => handleNavAndClose(item.url)}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        {!collapsed && <span className="ml-3 truncate">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* INFO Section */}
          <SidebarGroup className="mb-8">
            <SidebarGroupLabel className={`font-bold uppercase text-sm tracking-wide mb-3 px-3 ${themeColors.infoColor} border-b ${themeColors.infoBorder} pb-2 theme-transition`}>
              Info
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {infoItems.map(item => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.url} 
                        className={getNavCls(isActive(item.url))}
                        onClick={() => handleNavAndClose(item.url)}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        {!collapsed && <span className="ml-3 truncate">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* SUBJECTS Section */}
          <SidebarGroup>
            <SidebarGroupLabel className={`font-bold uppercase text-sm tracking-wide mb-3 px-3 ${themeColors.subjectsColor} border-b ${themeColors.subjectsBorder} pb-2 theme-transition`}>
              Subjects
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {subjects.length > 0 ? subjects.map(subject => (
                  <SidebarMenuItem key={subject.id}>
                    <div className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors theme-transition">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0 theme-transition" 
                          style={{ backgroundColor: subject.color }}
                        />
                        {!collapsed && (
                          <span className="text-sm truncate text-muted-foreground">
                            {subject.name}
                          </span>
                        )}
                      </div>
                      {!collapsed && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 hover:bg-primary hover:text-primary-foreground theme-transition"
                          onClick={() => { handleStartSession(subject.name); if (isMobile) setOpenMobile(false); }}
                        >
                          <Play className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </SidebarMenuItem>
                )) : (
                  <div className="px-3 py-2 text-sm">
                    {!collapsed && (
                      <span className="text-muted-foreground">No subjects yet</span>
                    )}
                  </div>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <Dialog open={showDevModal} onOpenChange={setShowDevModal}>
        <DialogContent className="backdrop-blur-md bg-white/60 dark:bg-gray-900/60 border-0 shadow-2xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <span role="img" aria-label="construction">🚧</span> Under Development
            </DialogTitle>
            <DialogDescription className="text-center text-base mt-2 mb-4">
              This is under development
            </DialogDescription>
          </DialogHeader>
          <Button
            className="w-full mt-2 text-base font-semibold rounded-xl bg-primary/80 hover:bg-primary"
            onClick={() => { setShowDevModal(false); navigate('/'); }}
          >
            Go to Home
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
