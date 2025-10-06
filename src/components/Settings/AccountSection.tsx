import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabaseClient';

const AccountSection = () => {
  const isMobile = useIsMobile();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setLoading(true);
    // Supabase does not require current password for update, but you may want to re-authenticate
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setMessage('Password updated successfully!');
      setShowChangePassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader className={isMobile ? 'p-4 pb-2' : ''}>
        <CardTitle className={`flex items-center space-x-2 ${isMobile ? 'text-lg' : ''}`}>
          <Shield size={isMobile ? 18 : 20} />
          <span>Account Security</span>
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-4 ${isMobile ? 'p-4 pt-2' : ''}`}>
        {/* Change Password Row */}
        <div className={`flex justify-between items-center border-b pb-4`}> 
          <div>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>Change Password</div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>Update your account password</div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''} onClick={() => setShowChangePassword(v => !v)}>
            {showChangePassword ? 'Cancel' : 'Change'}
          </Button>
        </div>
        {showChangePassword && (
          <form className="space-y-3" onSubmit={handleChangePassword}>
            {/* <Input type="password" placeholder="Current Password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required /> */}
            <Input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
            <Input type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} />
            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
              <Button type="button" variant="outline" onClick={() => setShowChangePassword(false)} disabled={loading}>Cancel</Button>
            </div>
            {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
            {message && <div className="text-green-600 text-sm mt-1">{message}</div>}
          </form>
        )}

        <div className={`flex justify-between ${isMobile ? 'flex-col space-y-3' : 'items-center'}`}>
          <div className={isMobile ? 'space-y-1' : ''}>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>
              Two-Factor Authentication
            </div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Add an extra layer of security
            </div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''}>
            Enable
          </Button>
        </div>
        
        <div className={`flex justify-between ${isMobile ? 'flex-col space-y-3' : 'items-center'}`}>
          <div className={isMobile ? 'space-y-1' : ''}>
            <div className={`font-medium text-foreground ${isMobile ? 'text-sm' : ''}`}>
              Privacy Settings
            </div>
            <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Control who can see your activity
            </div>
          </div>
          <Button variant="outline" size={isMobile ? 'sm' : 'sm'} className={isMobile ? 'w-full' : ''}>
            Manage
          </Button>
        </div>
        
        <div className={`pt-4 border-t border-border ${isMobile ? 'pt-3' : ''}`}>
          <Button 
            variant="destructive" 
            className={isMobile ? 'w-full text-sm' : ''}
            size={isMobile ? 'sm' : 'default'}
          >
            Delete Account
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountSection;
