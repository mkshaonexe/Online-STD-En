import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { Pencil, ChevronDown, ChevronRight, Lock, Globe } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const ProfileSection = () => {
  const { user, updateProfile } = useAuth();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    dob: user?.dob || '',
    email: user?.email || '',
    phone: user?.phone || '',
    isPrivate: user?.isPrivate || false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPersonal, setShowPersonal] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleEdit = (field: string) => setEditingField(field);
  const handleCancel = () => setEditingField(null);
  const handleChange = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleSave = async (field: string) => {
    setIsLoading(true);
    try {
      await updateProfile?.({ [field]: formData[field] });
      setEditingField(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Personal Details Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 cursor-pointer select-none" onClick={() => setShowPersonal(v => !v)}>
            {showPersonal ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            <span>Personal Details</span>
          </CardTitle>
        </CardHeader>
        {showPersonal && (
          <CardContent className="space-y-4">
            {/* Name */}
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Name</Label>
                {editingField === 'name' ? (
                  <div className="flex items-center gap-2">
                    <Input value={formData.name} onChange={e => handleChange('name', e.target.value)} />
                    <Button size="sm" onClick={() => handleSave('name')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground">{formData.name}</span>
                )}
              </div>
              {editingField !== 'name' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('name')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
            {/* Username */}
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Username</Label>
                {editingField === 'username' ? (
                  <div className="flex items-center gap-2">
                    <Input value={formData.username} onChange={e => handleChange('username', e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))} />
                    <Button size="sm" onClick={() => handleSave('username')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground">{formData.username}</span>
                )}
              </div>
              {editingField !== 'username' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('username')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
            {/* Date of Birth */}
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Date of Birth</Label>
                {editingField === 'dob' ? (
                  <div className="flex items-center gap-2">
                    <Input type="date" value={formData.dob} onChange={e => handleChange('dob', e.target.value)} />
                    <Button size="sm" onClick={() => handleSave('dob')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground">{formData.dob || 'Not set'}</span>
                )}
              </div>
              {editingField !== 'dob' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('dob')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
            {/* Email */}
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Email</Label>
                {editingField === 'email' ? (
                  <div className="flex items-center gap-2">
                    <Input value={formData.email} onChange={e => handleChange('email', e.target.value)} />
                    <Button size="sm" onClick={() => handleSave('email')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground">{formData.email}</span>
                )}
              </div>
              {editingField !== 'email' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('email')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
            {/* Phone */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Phone</Label>
                {editingField === 'phone' ? (
                  <div className="flex items-center gap-2">
                    <Input value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
                    <Button size="sm" onClick={() => handleSave('phone')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground">{formData.phone || 'Not set'}</span>
                )}
              </div>
              {editingField !== 'phone' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('phone')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Privacy Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 cursor-pointer select-none" onClick={() => setShowPrivacy(v => !v)}>
            {showPrivacy ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            <span>Privacy</span>
          </CardTitle>
        </CardHeader>
        {showPrivacy && (
          <CardContent className="space-y-4">
            {/* Profile Privacy */}
            <div className="flex items-center justify-between">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Profile Privacy</Label>
                {editingField === 'isPrivate' ? (
                  <div className="flex items-center gap-2">
                    <Switch checked={formData.isPrivate} onCheckedChange={v => handleChange('isPrivate', v)} />
                    <span>{formData.isPrivate ? 'Private' : 'Public'}</span>
                    <Button size="sm" onClick={() => handleSave('isPrivate')} disabled={isLoading}>Save</Button>
                    <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
                  </div>
                ) : (
                  <span className="text-base text-foreground flex items-center gap-2">
                    {formData.isPrivate ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                    {formData.isPrivate ? 'Private' : 'Public'}
                  </span>
                )}
              </div>
              {editingField !== 'isPrivate' && (
                <Button variant="ghost" size="icon" onClick={() => handleEdit('isPrivate')}><Pencil className="w-4 h-4" /></Button>
              )}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default ProfileSection;
