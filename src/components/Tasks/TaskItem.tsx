
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Task } from '@/types';
import { format } from 'date-fns';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle }) => {
  const priorityColors = {
    low: 'bg-green-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500'
  };

  return (
    <div className="flex items-center space-x-3 p-4 bg-card rounded-lg border border-border hover:shadow-md transition-shadow">
      <Checkbox
        checked={task.is_completed}
        onCheckedChange={() => onToggle(task.id)}
      />
      
      <div className="flex-1 min-w-0">
        <h3 className={`text-sm font-medium truncate ${
          task.is_completed ? 'line-through text-muted-foreground' : 'text-foreground'
        }`}>
          {task.title}
        </h3>
        {task.description && (
          <p className="text-sm text-muted-foreground mt-1 truncate">
            {task.description}
          </p>
        )}
      </div>
      
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${priorityColors[task.priority]}`} />
        {task.due_date && (
          <Badge variant="outline" className="text-xs">
            {format(new Date(task.due_date), 'MMM dd')}
          </Badge>
        )}
      </div>
    </div>
  );
};

export default TaskItem;
