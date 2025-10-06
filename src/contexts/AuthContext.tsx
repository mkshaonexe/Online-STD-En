import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface UserProfile {
  id: string;
  full_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  avatar_url?: string;
  bio?: string;
  isPrivate?: boolean;
  socialLinks?: any;
  created_at?: string;
  cover_photo?: string;
  username?: string;
  country?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile?: (data: any) => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, get the real user and their profile
  useEffect(() => {
    const getUser = async () => {
      setLoading(true);
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single();
        setUser({ ...authData.user, ...profile, name: profile?.full_name });
      } else {
        setUser(null);
      }
      setLoading(false);
    };
    getUser();
    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data: profile }) => {
            setUser({ ...session.user, ...profile, name: profile?.full_name });
            setLoading(false);
          });
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) {
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();
      setUser({ ...data.user, ...profile, name: profile?.full_name });
    }
  };

  const register = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.user) {
      await supabase.from('users').insert([{ id: data.user.id, full_name: name, email }]);
      
      // Create default subjects for the new user
      const defaultSubjects = [
        { name: 'Math', color: '#3b82f6' },      // Blue
        { name: 'English', color: '#ef4444' },   // Red
        { name: 'Creative', color: '#10b981' }   // Green
      ];

      // Insert default subjects
      const subjectsToInsert = defaultSubjects.map(subject => ({
        ...subject,
        user_id: data.user.id
      }));

      try {
        const { error: subjectsError } = await supabase.from('subjects').insert(subjectsToInsert);
        if (subjectsError) {
          console.error('Error creating default subjects:', subjectsError);
          // Don't fail registration if subjects creation fails
        } else {
          console.log('Default subjects created successfully for user:', data.user.id);
        }
      } catch (error) {
        console.error('Error creating default subjects:', error);
        // Don't fail registration if subjects creation fails
      }
      
      setUser({ ...data.user, full_name: name, name, email });
    }
  };

  const updateProfile = async (data: any) => {
    let avatar_url = data.avatar_url;
    if (data.avatar_file) {
      const file = data.avatar_file;
      const fileExt = file.name.split('.').pop();
      const filePath = `avatars/${user?.id}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        avatar_url = publicUrlData.publicUrl;
      }
    }
    const updates: any = {
      full_name: data.name,
      avatar_url,
      bio: data.bio,
      isPrivate: data.isPrivate,
      socialLinks: data.socialLinks,
      username: data.username,
      country: data.country,
    };
    if (data.cover_photo) {
      updates.cover_photo = data.cover_photo;
    }
    if (typeof data.pageType !== 'undefined') updates.page_type = data.pageType;
    if (typeof data.location !== 'undefined') updates.location = data.location;
    if (typeof data.availability !== 'undefined') updates.availability = data.availability;
    const { error } = await supabase.from('users').update(updates).eq('id', user?.id);
    if (error) {
      alert('Failed to update profile: ' + error.message);
      return;
    }
    // Re-fetch the updated profile
    const { data: profile } = await supabase.from('users').select('*').eq('id', user?.id).single();
    setUser(prev => prev ? { ...prev, ...profile, name: profile?.full_name } : null);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      updateProfile,
      isAuthenticated: !!user,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
