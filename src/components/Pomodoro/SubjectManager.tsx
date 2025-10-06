import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Edit3, Plus, Play } from 'lucide-react';
import { useSubjects } from '@/contexts/SubjectsContext';
import SubjectPieChart from '../Dashboard/SubjectPieChart';
import { getAllSubjectsStudyTimeToday } from '@/lib/pomodoroService';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const SubjectManager: React.FC = () => {
  const navigate = useNavigate();
  const { subjects, addSubject, updateSubject, deleteSubject, fetchSubjects } = useSubjects();
  const { user } = useAuth();
  const { toast } = useToast();
  const [newSubject, setNewSubject] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#3b82f6'); // Default blue color
  const [editingSubject, setEditingSubject] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [subjectsStudyTime, setSubjectsStudyTime] = useState<{ [key: string]: number }>({});
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const colors = ['#3b82f6', '#ef4444', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#84cc16'];

  useEffect(() => {
    const loadStudyTimes = async () => {
      if (user?.id) {
        const times = await getAllSubjectsStudyTimeToday(user.id);
        const map: { [key: string]: number } = {};
        times.forEach(item => {
          map[item.subject_id] = item.total_duration;
        });
        setSubjectsStudyTime(map);
      }
    };
    loadStudyTimes();

    // Set up a refresh interval if you want real-time updates without manual refresh
    const interval = setInterval(loadStudyTimes, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [user?.id]);

  const handleAddSubject = async () => {
    if (newSubject.trim()) {
      const newSubjectObj = {
        name: newSubject.trim(),
        color: newSubjectColor
      };
      await addSubject(newSubjectObj);
      setNewSubject('');
      setNewSubjectColor('#3b82f6'); // Reset to default color
      setIsAddDialogOpen(false);
      
      toast({
        title: "Subject Added",
        description: `"${newSubjectObj.name}" has been added successfully.`,
      });
      
      // Refresh study times after adding a new subject
      if (user?.id) {
        const times = await getAllSubjectsStudyTimeToday(user.id);
        const map: { [key: string]: number } = {};
        times.forEach(item => {
          map[item.subject_id] = item.total_duration;
        });
        setSubjectsStudyTime(map);
      }
    }
  };

  const handleOpenAddDialog = () => {
    setIsAddDialogOpen(true);
  };

  const handleCancelAdd = () => {
    setNewSubject('');
    setNewSubjectColor('#3b82f6');
    setIsAddDialogOpen(false);
  };

  // Refreshes study times after a subject is deleted
  const handleDeleteSubject = (id: string) => {
    const subjectToDelete = subjects.find(s => s.id === id);
    deleteSubject(id);
    
    if (subjectToDelete) {
      toast({
        title: "Subject Deleted",
        description: `"${subjectToDelete.name}" has been deleted.`,
      });
    }
    
    // Refresh study times after deleting a subject
    if (user?.id) {
      getAllSubjectsStudyTimeToday(user.id).then(times => {
        const map: { [key: string]: number } = {};
        times.forEach(item => {
          map[item.subject_id] = item.total_duration;
        });
        setSubjectsStudyTime(map);
      });
    }
  };

  const handleStartSession = (subjectId: string, subjectName: string) => {
    navigate(`/pomodoro?subject=${encodeURIComponent(subjectName)}&subjectId=${encodeURIComponent(subjectId)}&autoStart=true`);
  };

  const handleEditSubject = (subject: any) => {
    setEditingSubject(subject);
    setEditName(subject.name);
    setEditColor(subject.color);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingSubject && editName.trim()) {
      updateSubject(editingSubject.id, {
        name: editName.trim(),
        color: editColor
      });
      setEditingSubject(null);
      setEditName('');
      setEditColor('');
      setIsEditDialogOpen(false);
      
      toast({
        title: "Subject Updated",
        description: `"${editName.trim()}" has been updated successfully.`,
      });
      
      // Refresh study times after editing a subject (name might not affect time, but good to be consistent)
      if (user?.id) {
        getAllSubjectsStudyTimeToday(user.id).then(times => {
          const map: { [key: string]: number } = {};
          times.forEach(item => {
            map[item.subject_id] = item.total_duration;
          });
          setSubjectsStudyTime(map);
        });
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingSubject(null);
    setEditName('');
    setEditColor('');
    setIsEditDialogOpen(false);
  };

  function formatSecondsToHHMMSS(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // Add total study time calculation
  const totalSeconds = Object.values(subjectsStudyTime).reduce((sum, sec) => sum + (sec || 0), 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Subject</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Subject List */}
          <div className="space-y-2">
            {subjects.map(subject => (
              <div key={subject.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-8 h-8 rounded-full p-0 flex items-center justify-center"
                    onClick={() => handleStartSession(subject.id, subject.name)}
                    style={{ backgroundColor: subject.color }}
                  >
                    <Play size={16} className="text-white" />
                  </Button>
                  <span className="font-medium">{subject.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {formatSecondsToHHMMSS(subjectsStudyTime[subject.id] || 0)}
                  </span>
                  <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm" onClick={() => handleEditSubject(subject)}>
                        <Edit3 size={16} />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Edit Subject</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Subject Name</label>
                          <Input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Enter subject name" />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Color</label>
                          <div className="flex gap-2 flex-wrap">
                            {colors.map(color => (
                              <button key={color} className={`w-8 h-8 rounded-full border-2 transition-all ${editColor === color ? 'border-foreground scale-110' : 'border-border'}`} style={{
                                backgroundColor: color
                              }} onClick={() => setEditColor(color)} />
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" onClick={handleCancelEdit}>
                            Cancel
                          </Button>
                          <Button onClick={handleSaveEdit}>
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteSubject(subject.id)}>
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Subject */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Input 
                placeholder="Type or select subject..." 
                value={''} // Always empty, just a trigger
                className="pr-12" 
                readOnly // Prevent typing in the input
                onClick={handleOpenAddDialog}
                style={{ cursor: 'pointer' }}
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                {/* Remove the color box and add the + button */}
                <Button size="sm" className="w-6 h-6 rounded-full p-0 bg-green-500 hover:bg-green-600" onClick={handleOpenAddDialog}>
                  <Plus size={12} />
                </Button>
              </div>
            </div>
          </div>

          {/* Add Subject Dialog */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Subject</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Subject Name</label>
                  <Input 
                    value={newSubject} 
                    onChange={e => setNewSubject(e.target.value)} 
                    placeholder="Enter subject name" 
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {colors.map(color => (
                      <button 
                        key={color} 
                        className={`w-8 h-8 rounded-full border-2 transition-all ${newSubjectColor === color ? 'border-foreground scale-110' : 'border-border'}`} 
                        style={{ backgroundColor: color }}
                        onClick={() => setNewSubjectColor(color)} 
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={handleCancelAdd}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddSubject} disabled={!newSubject.trim()}>
                    Add Subject
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Study Time by Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <SubjectPieChart data={subjects.map(s => ({ ...s, minutes: (subjectsStudyTime[s.id] || 0) / 60 }))} />
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {subjects.map(subject => (
              <div key={subject.id} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{
                  backgroundColor: subject.color
                }} />
                <span className="text-sm">{subject.name}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4">
            <Button variant="outline" size="sm" disabled>
              Total Study Time: {formatSecondsToHHMMSS(totalSeconds)}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubjectManager;
