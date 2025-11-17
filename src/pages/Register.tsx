import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { supabase, getAppUrl } from '@/lib/supabaseClient';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';

const genders = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
];

// Utility to generate a unique, URL-friendly username from name
async function generateUniqueUsername(baseName) {
  let base = baseName
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '');
  let username = base;
  let suffix = 1;
  // Check for uniqueness
  while (true) {
    const { data } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .maybeSingle();
    if (!data) break;
    username = `${base}${suffix++}`;
  }
  return username;
}

export default function Register() {
  const form = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      gender: '',
      password: '',
    },
  });
  const navigate = useNavigate();
  const { theme } = useTheme();

  // Match /welcome page background
  const THEME_BG = {
    dark: '#18181b',
    modern: '#f3f4f6',
    green: '#e9f5ef',
    blue: '#eaf1fb',
    orange: '#fff7ed',
    ash: '#23272f',
  };
  const backgroundColor = THEME_BG[theme] || THEME_BG['modern'];

  const onSubmit = async (data: any) => {
    const { email, password, fullName, phone, gender } = data;
    // Generate unique username
    const username = await generateUniqueUsername(fullName);
    const { error, data: signUpData } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${getAppUrl()}/`,
        data: {
          full_name: fullName,
          phone,
          gender,
          username, // Store in auth user metadata as well
        },
      },
    });
    if (!error && signUpData?.user) {
      // Insert into users table
      await supabase.from('users').insert([{
        id: signUpData.user.id,
        full_name: fullName,
        email,
        phone,
        gender,
        username
      }]);

      // Create default subjects for the new user
      const defaultSubjects = [
        { name: 'Math', color: '#3b82f6' },      // Blue
        { name: 'English', color: '#ef4444' },   // Red
        { name: 'Creative', color: '#10b981' }   // Green
      ];

      // Insert default subjects
      const subjectsToInsert = defaultSubjects.map(subject => ({
        ...subject,
        user_id: signUpData.user.id
      }));

      try {
        const { error: subjectsError } = await supabase.from('subjects').insert(subjectsToInsert);
        if (subjectsError) {
          console.error('Error creating default subjects:', subjectsError);
          // Don't fail registration if subjects creation fails
        } else {
          console.log('Default subjects created successfully for user:', signUpData.user.id);
        }
      } catch (error) {
        console.error('Error creating default subjects:', error);
        // Don't fail registration if subjects creation fails
      }

      navigate('/login');
    } else if (error) {
      alert(error.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen" style={{ background: backgroundColor }}>
      <div className="w-full max-w-md p-8 rounded-xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md" style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)' }}>
        <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField name="fullName" control={form.control} rules={{ required: 'Full name is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Full Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField name="email" control={form.control} rules={{ required: 'Email is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField name="phone" control={form.control} rules={{ required: 'Phone number is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Phone Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField name="gender" control={form.control} rules={{ required: 'Gender is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <FormControl>
                    <select {...field} className="w-full border rounded px-3 py-2">
                      <option value="">Select Gender</option>
                      {genders.map((g) => (
                        <option key={g.value} value={g.value}>{g.label}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField name="password" control={form.control} rules={{ required: 'Password is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">Register</Button>
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/login')}>
              Login
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
} 