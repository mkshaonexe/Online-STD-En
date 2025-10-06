import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { FaFacebook, FaYoutube } from 'react-icons/fa';
import { MoreHorizontal, Pencil, Upload } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabaseClient';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSubjects } from '@/contexts/SubjectsContext';
import PomodoroTimer from '@/components/Pomodoro/PomodoroTimer';
import SubjectPieChart from '@/components/Dashboard/SubjectPieChart';
import { getAllSubjectsStudyTimeToday } from '@/lib/pomodoroService';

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

const Profile: React.FC = () => {
  const { user, loading, updateProfile } = useAuth();
  const { theme } = useTheme();
  const bgColor = themeBg[theme] || '#f7faf9';
  const cardColor = cardBg[theme] || '#fff';
  const isDark = theme === 'dark' || theme === 'ash';
  const isMobile = useIsMobile();
  const { subjects } = useSubjects();
  const [subjectStudyTimes, setSubjectStudyTimes] = useState<{ [subjectId: string]: number }>({});

  // Always check loading and user before any hooks!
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
        <div className="text-lg">No user found.</div>
      </div>
    );
  }

  const [editing, setEditing] = useState(false);
  const [introValue, setIntroValue] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [showAvatarSaved, setShowAvatarSaved] = useState(false);

  const [pageType, setPageType] = useState('Page · Personal blog · Video creator · Blogger');
  const [location, setLocation] = useState('Dhaka, Bangladesh');
  const [availability, setAvailability] = useState('Always open');

  const [currentStreak, setCurrentStreak] = useState<number | null>(null);
  const [highestStreak, setHighestStreak] = useState<number | null>(null);

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [avatarCacheBust, setAvatarCacheBust] = useState(0);

  useEffect(() => {
    setPageType((user as any).page_type ?? 'Page · Personal blog · Video creator · Blogger');
    setLocation((user as any).location ?? 'Dhaka, Bangladesh');
    setAvailability((user as any).availability ?? 'Always open');
  }, [user]);

  useEffect(() => {
    async function fetchStreak() {
      if (!user?.id) return;
      const { data, error } = await supabase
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
    fetchStreak();
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    getAllSubjectsStudyTimeToday(user.id).then((data) => {
      const map: { [subjectId: string]: number } = {};
      data.forEach(item => { map[item.subject_id] = item.total_duration; });
      setSubjectStudyTimes(map);
    });
  }, [user?.id]);

  // Set full-page background for light theme
  useEffect(() => {
    if (theme === 'modern') {
      document.body.style.background = '#f7faf9';
    } else {
      document.body.style.background = '';
    }
    return () => {
      document.body.style.background = '';
    };
  }, [theme]);

  const coverUrl = user.cover_photo || 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80';
  const avatarUrl = user.avatar_url ? `${user.avatar_url}?cb=${avatarCacheBust}` : '';
  const name = user.name || user.full_name || user.username || 'Anonymous';
  const bio = user.bio || 'No bio provided yet.';

  // Placeholder badge, pronouns, flag, etc. (customize as needed)
  const badge = (
    <span className="inline-flex items-center bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-md ml-2">
      <svg width="16" height="16" fill="currentColor" className="mr-1"><circle cx="8" cy="8" r="8" /></svg>3
    </span>
  );
  const pronouns = 'he/him';
  const flag = (
    <span className="ml-2 inline-block align-middle"><img src="https://flagcdn.com/bd.svg" alt="Bangladesh" className="w-6 h-4 rounded-sm inline-block" /></span>
  );
  const online = true;
  const age = 20;
  const study = 'studying Computer Science';

  // Helper to upload image to Supabase Storage
  const uploadImage = async (file: File, pathPrefix: string) => {
    const fileExt = file.name.split('.').pop();
    const filePath = `${pathPrefix}/${user.id}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
    if (uploadError) throw uploadError;
    const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  };

  // Avatar upload handler
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const url = await uploadImage(file, 'avatars');
      await updateProfile({ avatar_url: url });
      setAvatarCacheBust(Date.now());
      setShowAvatarSaved(true);
      setTimeout(() => setShowAvatarSaved(false), 2000);
    } catch (err) {
      alert('Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  // Cover photo upload handler
  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    try {
      const url = await uploadImage(file, 'covers');
      await updateProfile({ cover_photo: url });
      window.location.reload();
    } catch (err) {
      alert('Failed to upload cover photo');
    } finally {
      setCoverUploading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center pt-0 sm:pt-0 pb-24 sm:pb-32"
      style={{ background: bgColor }}
    >
      <div className="yoh-section w-full flex justify-center" aria-label="yoh section">
        <div
          className={`relative w-full max-w-5xl xl:max-w-7xl p-0 flex flex-col items-stretch rounded-2xl shadow-sm ${isDark ? '' : 'border border-gray-200'}`}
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
            {/* Cover photo upload button */}
            <label className="absolute top-2 right-2 bg-white/80 hover:bg-white/100 rounded-full p-2 cursor-pointer shadow border border-gray-200 z-10">
              <Upload className="w-5 h-5 text-gray-700" />
              <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} disabled={coverUploading} />
            </label>
            {coverUploading && <div className="absolute top-2 right-14 text-xs bg-white/80 px-2 py-1 rounded">Uploading...</div>}
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-2 sm:gap-8 px-2 sm:px-8 -mt-10 sm:-mt-20 relative z-10">
            <div className="flex-shrink-0 mb-2 sm:mb-0 relative">
              {/* Avatar upload with edit icon overlay */}
              <div className="relative group">
                <Avatar className="w-20 h-20 sm:w-36 sm:h-36 border-4 border-white bg-white">
                  <AvatarImage src={avatarUrl} alt={name} />
                  <AvatarFallback className="text-xl sm:text-4xl">{name[0]}</AvatarFallback>
                </Avatar>
                {/* Edit icon overlay */}
                <label className="absolute bottom-1 right-1 bg-white/90 hover:bg-white rounded-full p-1 cursor-pointer shadow border border-gray-200 z-10 flex items-center justify-center group-hover:scale-110 transition-transform" title="Change profile picture">
                  <Pencil className="w-5 h-5 text-gray-700" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={avatarUploading} />
                </label>
                {avatarUploading && <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs bg-white/80 px-2 py-1 rounded shadow">Uploading...</div>}
              </div>
            </div>
            <div className="flex flex-col flex-1 w-full sm:w-auto items-center sm:items-start">
              <span className={`font-bold text-lg sm:text-3xl ${isDark ? 'text-white' : 'text-neutral-900'} mt-2 sm:mt-0`}>{name}</span>
              <div className={`flex flex-row items-center gap-4 sm:gap-6 mt-1 text-sm sm:text-base ${isDark ? 'text-gray-200' : 'text-gray-600'} font-medium`}>
                <span>0 Followers</span>
                <span>42 Stars</span>
                <span>{currentStreak !== null ? `${currentStreak} Streak` : 'Streak --'}</span>
              </div>
              <div className="flex flex-row gap-2 sm:hidden mt-2">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded px-3 py-1 text-sm">Watch Now</Button>
                <Button variant="outline" className="bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded px-3 py-1 text-sm border">Message</Button>
              </div>
            </div>
            <div className="hidden sm:flex flex-row gap-2 sm:gap-3 items-center">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded px-4 py-2 text-base">Watch Now</Button>
              <Button variant="outline" className="bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded px-4 py-2 text-base border">Message</Button>
            </div>
          </div>
          <div className="w-full flex justify-center mt-4">
            <div
              className={`w-full max-w-5xl xl:max-w-7xl rounded-2xl shadow-sm px-2 sm:px-8 py-5 relative ${isDark ? '' : 'border border-gray-200'}`}
              style={{ background: isDark ? (theme === 'ash' ? '#23272f' : '#23293a') : cardColor, boxShadow: isDark ? '0 2px 16px 0 rgba(0,0,0,0.18)' : undefined }}
            >
              <div className="flex items-center gap-2 mb-2">
                <svg xmlns='http://www.w3.org/2000/svg' className={`h-5 w-5 ${isDark ? 'text-gray-300' : 'text-gray-500'}`} fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z' /></svg>
                <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'} text-lg`}>Intro</span>
                {user && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="ml-auto absolute right-4 top-4 rounded-full p-1 w-8 h-8"
                    onClick={() => { setEditing(true); setIntroValue(user.bio || ''); }}
                    aria-label="Edit Intro"
                  >
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </Button>
                )}
              </div>
              {editing ? (
                <form
                  onSubmit={async e => {
                    e.preventDefault();
                    setSaving(true);
                    await updateProfile({
                      bio: introValue,
                      pageType,
                      location,
                      availability,
                    });
                    setSaving(false);
                    setEditing(false);
                    setShowSaved(true);
                    setTimeout(() => setShowSaved(false), 3000);
                  }}
                  className="mb-2"
                >
                  <div className="flex items-start gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 mt-0.5 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8v4l3 3' /></svg>
                    <textarea
                      className="w-full border rounded p-2 text-gray-800 mb-2"
                      rows={2}
                      value={introValue}
                      onChange={e => setIntroValue(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M3 7v4a1 1 0 001 1h3m10-5v4a1 1 0 01-1 1h-3m-4 4h6' /></svg>
                    <input
                      className="w-full border rounded p-2 text-gray-800 mb-2"
                      value={pageType}
                      onChange={e => setPageType(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M17.657 16.657L13.414 12.414a4 4 0 10-1.414 1.414l4.243 4.243a1 1 0 001.414-1.414z' /></svg>
                    <input
                      className="w-full border rounded p-2 text-gray-800 mb-2"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M8 17v-1a4 4 0 018 0v1' /></svg>
                    <input
                      className="w-full border rounded p-2 text-gray-800"
                      value={availability}
                      onChange={e => setAvailability(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" className="bg-blue-600 text-white" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Intro section - show all fields on mobile, just like desktop */}
                  <div className="flex items-start gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 mt-0.5 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8v4l3 3' /></svg>
                    <span className={isDark ? 'text-gray-200' : 'text-gray-700'} style={{whiteSpace: 'pre-line', wordBreak: 'break-word'}}>{user.bio || 'জীবনটা বেনজিন চক্রে আবদ্ধ, পলিমারের মতো বৃহৎ, ক্যালকুলাসের ন্যায় জটিল'}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M3 7v4a1 1 0 001 1h3m10-5v4a1 1 0 01-1 1h-3m-4 4h6' /></svg>
                    <span className={isDark ? 'text-gray-200' : 'text-gray-700'} style={{whiteSpace: 'pre-line', wordBreak: 'break-word'}}>{(user as any).page_type || 'Page · Personal blog · Video creator · Blogger'}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M17.657 16.657L13.414 12.414a4 4 0 10-1.414 1.414l4.243 4.243a1 1 0 001.414-1.414z' /></svg>
                    <span className={isDark ? 'text-gray-200' : 'text-gray-700'} style={{whiteSpace: 'pre-line', wordBreak: 'break-word'}}>{(user as any).location || 'Dhaka, Bangladesh'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-4 w-4 text-gray-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M8 17v-1a4 4 0 018 0v1' /></svg>
                    <span className={isDark ? 'text-gray-200' : 'text-gray-700'} style={{whiteSpace: 'pre-line', wordBreak: 'break-word'}}>{(user as any).availability || 'Always open'}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {showSaved && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-lg backdrop-blur-md bg-white/60 dark:bg-gray-900/60 border border-white/30 dark:border-gray-200/30 flex items-center gap-2 animate-fade-in-out">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          <span className="text-base font-medium text-gray-800 dark:text-gray-100">Intro updated successfully!</span>
        </div>
      )}
      {showAvatarSaved && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-lg backdrop-blur-md bg-white/60 dark:bg-gray-900/60 border border-white/30 dark:border-gray-200/30 flex items-center gap-2 animate-fade-in-out">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          <span className="text-base font-medium text-gray-800 dark:text-gray-100">Profile picture updated successfully!</span>
        </div>
      )}
    </div>
  );
};

export default Profile; 