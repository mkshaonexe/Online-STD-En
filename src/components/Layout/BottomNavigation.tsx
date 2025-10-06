import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, CheckSquare, Home, Users, Menu, Trophy, Settings } from 'lucide-react';
import MobileMenu from './MobileMenu';
import { useIsMobile } from '@/hooks/use-mobile';

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const isMobile = useIsMobile();

  // Use only the specified navigation items and order for mobile
  const bottomNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Home', href: '/', icon: Home },
    { name: 'Groups', href: '/groups', icon: Users },
  ];

  const isActive = (path: string) => location.pathname === path;

  // This component will only render its contents on mobile.
  if (!isMobile) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40">
        <div className="flex items-center justify-around py-1 px-2">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-lg transition-colors ${
                  active
                    ? 'bg-green-100 text-green-700'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon size={20} />
                {/* No text label for mobile */}
              </Link>
            );
          })}
          {/* Menu button for mobile */}
          <button
            onClick={() => setShowMenu(true)}
            className="flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
          >
            <Menu size={20} />
            {/* No text label for mobile */}
          </button>
        </div>
      </div>

      {/* Mobile Menu (for mobile only) */}
      <MobileMenu isOpen={showMenu} onClose={() => setShowMenu(false)} />
    </>
  );
};

export default BottomNavigation;
