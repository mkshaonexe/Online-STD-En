import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Edit, Trash2, Plus } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  color: string;
}

const Tasks = () => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editText, setEditText] = useState('');
  const [editColor, setEditColor] = useState('');

  const colors = ['#ec4899', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16'];

  // Fetch tasks from Supabase
  const fetchTasks = async () => {
    if (!user?.id) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });
    if (!error && data) {
      setTasks(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, [user?.id]);

  // Add task to Supabase
  const handleAddTask = async () => {
    if (newTaskText.trim() && user?.id) {
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ user_id: user.id, text: newTaskText, completed: false, color: randomColor }])
        .select();
      if (!error && data && data[0]) {
        setTasks(prev => [...prev, data[0]]);
        setNewTaskText('');
      }
    }
  };

  // Toggle task completion in Supabase
  const handleToggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const { data, error } = await supabase
      .from('tasks')
      .update({ completed: !task.completed })
      .eq('id', id)
      .select();
    if (!error && data && data[0]) {
      setTasks(prev => prev.map(t => t.id === id ? data[0] : t));
    }
  };

  // Delete task from Supabase
  const handleDeleteTask = async (id: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    if (!error) {
      setTasks(prev => prev.filter(task => task.id !== id));
    }
  };

  // Edit task in Supabase
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setEditText(task.text);
    setEditColor(task.color);
  };

  const handleSaveEdit = async () => {
    if (editingTask && editText.trim()) {
      const { data, error } = await supabase
        .from('tasks')
        .update({ text: editText, color: editColor })
        .eq('id', editingTask.id)
        .select();
      if (!error && data && data[0]) {
        setTasks(prev => prev.map(task => task.id === editingTask.id ? data[0] : task));
        setEditingTask(null);
        setEditText('');
        setEditColor('');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setEditText('');
    setEditColor('');
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round(completedTasks / totalTasks * 100) : 0;

  const barData = [
    { name: 'Total', value: totalTasks, fill: '#10b981' },
    { name: 'Completed', value: completedTasks, fill: '#22c55e' }
  ];

  const pieData = tasks.reduce((acc, task) => {
    const existing = acc.find(item => item.name === task.text);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({
        name: task.text,
        value: 1,
        fill: task.color
      });
    }
    return acc;
  }, [] as { name: string; value: number; fill: string; }[]);

  const chartConfig = {
    total: { label: "Total Tasks", color: "#10b981" },
    completed: { label: "Completed Tasks", color: "#22c55e" }
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto relative pb-16">
      {/* Header */}
      <div className={`${isMobile ? 'mb-2' : 'mb-6'}`}>
        <h1 className={`font-bold text-foreground ${isMobile ? 'text-lg' : 'text-4xl'}`}>
          To-Do List
        </h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-xs mt-0.5' : 'text-lg mt-2'}`}>
          Manage your tasks and track your progress
        </p>
      </div>

      {/* Add Task Section */}
      <div className={`bg-card/60 backdrop-blur-sm rounded-xl border border-border/40 shadow-sm ${isMobile ? 'p-2' : 'p-6'}`}>
        <div className="flex gap-2">
          <Input
            placeholder="Add a new task..."
            value={newTaskText}
            onChange={e => setNewTaskText(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleAddTask()}
            className={`flex-1 bg-background/70 border-border/50 focus:border-primary/60 rounded-lg ${
              isMobile ? 'h-8 text-sm' : 'h-12 text-base'
            }`}
          />
          <Button
            onClick={handleAddTask}
            className={`bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-medium shadow-sm hover:shadow-md transition-all duration-200 ${
              isMobile ? 'h-8 w-8 p-0' : 'h-12 px-8'
            }`}
          >
            <Plus className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} />
            {!isMobile && <span className="ml-2">Add Task</span>}
          </Button>
        </div>
      </div>

      {/* Main Content - Stack vertically on mobile, grid on desktop */}
      <div className={`${isMobile ? 'space-y-3' : 'grid lg:grid-cols-3 gap-4'}`}>
        
        {/* Task List */}
        <div className={`${isMobile ? '' : 'lg:col-span-2'}`}>
          <div className={`bg-card/60 backdrop-blur-sm rounded-xl border border-border/40 shadow-sm ${isMobile ? 'p-2' : 'p-6'}`}>
            <div className={`flex items-center justify-between ${isMobile ? 'mb-2' : 'mb-6'}`}>
              <h2 className={`font-semibold text-foreground ${isMobile ? 'text-sm' : 'text-2xl'}`}>
                Your Tasks
              </h2>
              <div className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-base'}`}>
                {completedTasks}/{totalTasks} completed
              </div>
            </div>
            
            <div className={`space-y-1 ${isMobile ? '' : 'space-y-3'}`}>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className={`flex items-center gap-2 ${isMobile ? 'p-2' : 'p-4'} bg-muted/40 rounded-lg`}>
                    <Skeleton className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded border`} />
                    <Skeleton className={`${isMobile ? 'h-4 w-24' : 'h-5 w-48'} rounded`} />
                    <div className="flex-1" />
                    <Skeleton className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} rounded-full`} />
                    <Skeleton className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} rounded-full`} />
                  </div>
                ))
              ) : (
                tasks.map(task => (
                  <div
                    key={task.id}
                    className={`flex items-center gap-2 bg-background/50 rounded-lg border border-border/20 hover:bg-background/70 transition-all duration-200 ${
                      isMobile ? 'p-1.5' : 'p-4'
                    }`}
                  >
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => handleToggleTask(task.id)}
                      className={`${isMobile ? 'h-3 w-3' : 'h-5 w-5'}`}
                    />
                    <span className={`flex-1 ${isMobile ? 'text-xs' : 'text-base'} ${
                      task.completed ? 'line-through text-muted-foreground' : 'text-foreground'
                    }`}>
                      {task.text}
                    </span>
                    <div className={`flex items-center ${isMobile ? 'gap-1' : 'gap-2'}`}>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-md ${
                              isMobile ? 'p-0.5 h-5 w-5' : 'p-2'
                            }`}
                            onClick={() => handleEditTask(task)}
                          >
                            <Edit className={`${isMobile ? 'h-2.5 w-2.5' : 'h-4 w-4'}`} />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle>Edit Task</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium mb-2 block">Task Name</label>
                              <Input
                                value={editText}
                                onChange={e => setEditText(e.target.value)}
                                placeholder="Enter task name"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium mb-2 block">Color</label>
                              <div className="flex gap-2 flex-wrap">
                                {colors.map(color => (
                                  <button
                                    key={color}
                                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                                      editColor === color ? 'border-foreground scale-110' : 'border-gray-300'
                                    }`}
                                    style={{ backgroundColor: color }}
                                    onClick={() => setEditColor(color)}
                                  />
                                ))}
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end pt-4">
                              <Button variant="outline" onClick={handleCancelEdit}>
                                Cancel
                              </Button>
                              <Button onClick={handleSaveEdit} className="bg-green-500 hover:bg-green-600">
                                Save Changes
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <div
                        className={`rounded-full border border-white shadow-sm ${
                          isMobile ? 'w-3 h-3' : 'w-6 h-6'
                        }`}
                        style={{ backgroundColor: task.color }}
                      />
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md ${
                          isMobile ? 'p-0.5 h-5 w-5' : 'p-2'
                        }`}
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <Trash2 className={`${isMobile ? 'h-2.5 w-2.5' : 'h-4 w-4'}`} />
                      </Button>
                    </div>
                  </div>
                ))
              )}
              
              {tasks.length === 0 && (
                <div className={`text-center text-muted-foreground ${isMobile ? 'py-6' : 'py-16'}`}>
                  <div className="mb-3">
                    <div className={`bg-muted rounded-full flex items-center justify-center mx-auto mb-3 ${
                      isMobile ? 'w-10 h-10' : 'w-16 h-16'
                    }`}>
                      <Plus className={`${isMobile ? 'w-5 h-5' : 'w-8 h-8'}`} />
                    </div>
                  </div>
                  <p className={`font-medium ${isMobile ? 'text-sm' : 'text-lg'}`}>
                    No tasks yet
                  </p>
                  <p className={`text-muted-foreground/70 mt-1 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                    Add your first task above to get started!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Section - Compact on mobile, full on desktop */}
        <div className={`${isMobile ? 'space-y-2' : 'space-y-6'}`}>
          {/* Task Overview Chart */}
          <div className={`bg-card/60 backdrop-blur-sm rounded-xl border border-border/40 shadow-sm ${isMobile ? 'p-2' : 'p-6'} w-full`}
            style={isMobile ? { overflowX: 'auto', WebkitOverflowScrolling: 'touch' } : {}}>
            <h3 className={`font-semibold mb-3 text-foreground text-center ${isMobile ? 'text-sm' : 'text-lg'}`}>
              Task Overview
            </h3>
            <div className={isMobile ? 'w-[90vw] min-w-[320px] max-w-full overflow-x-auto' : ''}>
              <ChartContainer config={chartConfig} className={`${isMobile ? 'h-32' : 'h-48'} w-full`}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <XAxis 
                      dataKey="name" 
                      className="text-muted-foreground"
                      tick={{ fontSize: isMobile ? 10 : 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      className="text-muted-foreground"
                      tick={{ fontSize: isMobile ? 10 : 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar 
                      dataKey="value" 
                      fill="#10b981" 
                      radius={[4, 4, 0, 0]} 
                      className="drop-shadow-sm"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </div>

          {/* Task Distribution Pie Chart */}
          {tasks.length > 0 && (
            <div className={`bg-card/60 backdrop-blur-sm rounded-xl border border-border/40 shadow-sm ${isMobile ? 'p-2' : 'p-6'} w-full`}
              style={isMobile ? { overflowX: 'auto', WebkitOverflowScrolling: 'touch' } : {}}>
              <h3 className={`font-semibold mb-3 text-foreground text-center ${isMobile ? 'text-sm' : 'text-lg'}`}>
                Task Distribution
              </h3>
              <div className={isMobile ? 'w-[90vw] min-w-[320px] max-w-full overflow-x-auto' : ''}>
                <ChartContainer config={chartConfig} className={`${isMobile ? 'h-32' : 'h-48'} w-full`}>
                  {(
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          outerRadius={isMobile ? 45 : 65}
                          dataKey="value"
                          className="drop-shadow-sm"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </ChartContainer>
              </div>
              {isMobile && (
                <div className="text-center mt-2">
                  <div className="text-xs text-muted-foreground">
                    {tasks.length} tasks in {pieData.length} categories
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fixed Progress Completion at bottom */}
      {!isMobile && (
        <div className="fixed bottom-0 left-0 w-full z-50 flex justify-center pointer-events-none">
          <div className="pointer-events-auto bg-background/80 backdrop-blur-md border border-border/40 shadow-lg rounded-t-xl px-6 py-3 mb-2 flex items-center gap-3 max-w-md w-full mx-auto justify-center">
            <span className="font-semibold text-muted-foreground text-sm">Progress Completion:</span>
            <span className="font-bold text-green-600 text-lg">80%</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
