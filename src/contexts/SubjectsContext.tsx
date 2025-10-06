import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Subject {
  id: string;
  name: string;
  color: string;
}

interface SubjectsContextType {
  subjects: Subject[];
  setSubjects: (subjects: Subject[]) => void;
  addSubject: (subject: Omit<Subject, 'id'>) => Promise<void>;
  updateSubject: (id: string, updates: Partial<Subject>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  fetchSubjects: () => Promise<void>;
  createDefaultSubjects: () => Promise<void>;
}

const SubjectsContext = createContext<SubjectsContextType | undefined>(undefined);

export const SubjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [subjects, setSubjectsState] = useState<Subject[]>([]);
  const { toast } = useToast();

  // Function to create default subjects
  const createDefaultSubjects = async () => {
    if (!user?.id) return;
    
    const defaultSubjects = [
      { name: 'Math', color: '#3b82f6' },      // Blue
      { name: 'English', color: '#ef4444' },   // Red
      { name: 'Creative', color: '#10b981' }   // Green
    ];

    const subjectsToInsert = defaultSubjects.map(subject => ({
      ...subject,
      user_id: user.id
    }));

    try {
      const { data, error } = await supabase
        .from('subjects')
        .insert(subjectsToInsert)
        .select();
      
      if (error) {
        console.error('Error creating default subjects:', error);
        return;
      }
      
      if (data) {
        setSubjectsState(data);
        console.log('Default subjects created successfully for user:', user.id);
        toast({
          title: "Default Subjects Created",
          description: "Your default subjects have been created successfully.",
        });
      }
    } catch (error) {
      console.error('Error creating default subjects:', error);
    }
  };

  // Fetch subjects from Supabase on mount or when user changes
  const fetchSubjects = async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });
    if (!error && data) {
      setSubjectsState(data);
      // If user has no subjects, create default ones
      if (data.length === 0) {
        await createDefaultSubjects();
      }
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, [user?.id]);

  const setSubjects = (newSubjects: Subject[]) => {
    setSubjectsState(newSubjects);
  };

  const addSubject = async (subject: Omit<Subject, 'id'>) => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from('subjects')
      .insert([{ ...subject, user_id: user.id }])
      .select();
    if (!error && data && data[0]) {
      setSubjectsState(prev => [...prev, data[0]]);
    }
  };

  const updateSubject = async (id: string, updates: Partial<Subject>) => {
    const { data, error } = await supabase
      .from('subjects')
      .update(updates)
      .eq('id', id)
      .select();
    if (!error && data && data[0]) {
      setSubjectsState(prev => prev.map(subject => subject.id === id ? { ...subject, ...updates } : subject));
    }
  };

  const deleteSubject = async (id: string) => {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id);
    if (!error) {
      setSubjectsState(prev => prev.filter(subject => subject.id !== id));
    }
  };

  return (
    <SubjectsContext.Provider value={{
      subjects,
      setSubjects,
      addSubject,
      updateSubject,
      deleteSubject,
      fetchSubjects,
      createDefaultSubjects
    }}>
      {children}
    </SubjectsContext.Provider>
  );
};

export const useSubjects = () => {
  const context = useContext(SubjectsContext);
  if (context === undefined) {
    throw new Error('useSubjects must be used within a SubjectsProvider');
  }
  return context;
};
