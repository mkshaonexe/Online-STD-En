import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { FaFacebook, FaYoutube } from 'react-icons/fa';
import { MoreHorizontal } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabaseClient';

const themeBg: Record<string, string> = {
  modern: '#f7faf9',
  dark: '#23293a',
  ash: '#18181b',
  green: '#e9f5ef',
  blue: '#eaf1fb',
  orange: '#fff7ed',
};

const cardBg: Record<string, string> = {
  modern: '#fff',
  dark: '#23293a',
  ash: '#23272f',
  green: '#e0f2e9',
  blue: '#eaf4fb',
  orange: '#fff3e0',
};

const PublicProfilePage: React.FC = () => {
  const { username } = useParams();
  const { theme } = useTheme();
  const bgColor = themeBg[theme] || '#f7faf9';
  const cardColor = cardBg[theme] || '#fff';
  const isDark = theme === 'dark' || theme === 'ash';

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentStreak, setCurrentStreak] = useState<number | null>(null);
  const [highestStreak, setHighestStreak] = useState<number | null>(null);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .maybeSingle();
      setUser(data);
      setLoading(false);
    }
    fetchUser();
  }, [username]);

  useEffect(() => {
    async function fetchStreak() {
      if (!user?.id) return;
      const { data } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) {
        setCurrentStreak(data.current_streak || 0);
        setHighestStreak(data.highest_streak || 0);
      } else {
        setCurrentStreak(0);
        setHighestStreak(0);
      }
    }
    if (user) fetchStreak();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: bgColor }}>
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">User not found.</div>
      </div>
    );
  }

  const coverUrl = user.cover_photo || 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80';
  const avatarUrl = user.avatar_url || '';
  const name = user.name || user.full_name || user.username || 'Anonymous';
  const bio = user.bio || 'No bio provided yet.';

  return (
    <div
      className="min-h-screen flex flex-col items-center pt-0 sm:pt-0 pb-24 sm:pb-32"
      style={{ background: bgColor }}
    >
      <div className="yoh-section w-full flex justify-center" aria-label="yoh section">
        <div
          className="relative w-full max-w-5xl xl:max-w-7xl p-0 flex flex-col items-stretch border border-gray-200 rounded-2xl shadow-sm"
          style={{ background: cardColor }}
        >
          <div
            className="relative w-full h-40 sm:h-72 xl:h-96 overflow-hidden rounded-2xl"
            style={{ background: cardColor }}
          >
            <img
              src={coverUrl}
              alt="Cover"
              className="w-full h-full object-cover object-center rounded-2xl"
              style={{ borderRadius: '1.5rem' }}
            />
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-2 sm:gap-8 px-2 sm:px-8 -mt-10 sm:-mt-20 relative z-10">
            <div className="flex-shrink-0 mb-2 sm:mb-0">
              <Avatar className="w-20 h-20 sm:w-36 sm:h-36 border-4 border-white bg-white">
                <AvatarImage src={avatarUrl} alt={name} />
                <AvatarFallback className="text-xl sm:text-4xl">{name[0]}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex flex-col flex-1 w-full sm:w-auto items-center sm:items-start">
              <span className={`font-bold text-lg sm:text-3xl mt-2 sm:mt-0 ${isDark ? 'text-white' : 'text-neutral-900'}`}>{name}</span>
              <div className={`flex flex-row items-center gap-4 sm:gap-6 mt-1 text-sm sm:text-base font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                <span>0 Followers</span>
                <span>42 Stars</span>
                <span>{currentStreak !== null ? `${currentStreak} Streak` : 'Streak --'}</span>
              </div>
            </div>
            <div className="hidden sm:flex flex-row gap-2 sm:gap-3 items-center">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded px-4 py-2 text-base">Watch Now</Button>
              <Button variant="outline" className="bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded px-4 py-2 text-base border">Message</Button>
            </div>
          </div>
          <div className="w-full flex justify-center mt-4">
            <div
              className="w-full max-w-5xl xl:max-w-7xl rounded-2xl border border-gray-200 shadow-sm px-2 sm:px-8 py-5 relative"
              style={{ background: cardColor }}
            >
              <div className="flex items-center gap-2 mb-2">
                <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z' /></svg>
                <span className={`font-semibold text-lg ${isDark ? 'text-white' : 'text-gray-800'}`}>Intro</span>
              </div>
              <div className="flex items-start gap-2 mb-1">
                <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 mt-0.5 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8v4l3 3' /></svg>
                <span className={isDark ? 'text-gray-200' : 'text-gray-700'}>{user.bio || 'No bio provided yet.'}</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M3 7v4a1 1 0 001 1h3m10-5v4a1 1 0 01-1 1h-3m-4 4h6' /></svg>
                <span className={isDark ? 'text-gray-200' : 'text-gray-700'}>{(user as any).page_type || 'Page · Personal blog · Video creator · Blogger'}</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M17.657 16.657L13.414 12.414a4 4 0 10-1.414 1.414l4.243 4.243a1 1 0 001.414-1.414z' /></svg>
                <span className={isDark ? 'text-gray-200' : 'text-gray-700'}>{(user as any).location || 'Dhaka, Bangladesh'}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M8 17v-1a4 4 0 018 0v1' /></svg>
                <span className={isDark ? 'text-gray-200' : 'text-gray-700'}>{(user as any).availability || 'Always open'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicProfilePage; 