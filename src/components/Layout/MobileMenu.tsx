import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Trophy, Settings, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const menuItems = [
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Settings', href: '/settings', icon: Settings },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  const isActive = (path: string) => location.pathname === path;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
      />
      
      {/* Menu */}
      <div className="fixed left-0 top-0 bottom-0 w-80 bg-background border-r border-border z-50 transform transition-transform">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.avatar_url} alt={user?.name} />
                <AvatarFallback className="text-sm">
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X size={20} />
            </Button>
          </div>

          {/* Menu Items */}
          <div className="flex-1 py-4">
            <nav className="space-y-2 px-4">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={onClose}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-green-100 text-green-700'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Theme Switcher */}
          <div className="px-4 pb-2">
            <div className="mb-2 text-xs font-semibold text-muted-foreground">Theme</div>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Light', value: 'modern' },
                { name: 'Dark', value: 'dark' },
                { name: 'Green', value: 'green' },
                { name: 'Blue', value: 'blue' },
                { name: 'Orange', value: 'orange' },
                { name: 'Ash', value: 'ash' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value as any)}
                  className={`px-2 py-1 rounded text-xs font-medium border transition-colors duration-150 ${
                    theme === opt.value
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted text-foreground border-border hover:bg-accent'
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          {/* Logout Button */}
          <div className="p-4 border-t border-border">
            <Button 
              variant="outline" 
              onClick={() => {
                logout();
                onClose();
              }}
              className="w-full"
            >
              Log out
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
