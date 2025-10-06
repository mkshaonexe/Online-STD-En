import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, BookOpen } from 'lucide-react';
import TruncatedText from '@/components/ui/TruncatedText';
import { useIsMobile } from '@/hooks/use-mobile';

interface GroupAboutProps {
  group: {
    name: string;
    description?: string;
    rules?: string;
  };
}

const GroupAbout: React.FC<GroupAboutProps> = ({ group }) => {
  const isMobile = useIsMobile();
  return (
    <div className={isMobile ? 'space-y-3' : 'space-y-6'}>
      <Card className={isMobile ? 'rounded-md' : ''}>
        <CardHeader className={isMobile ? 'p-2 pb-1' : ''}>
          <CardTitle className={`flex items-center space-x-2 ${isMobile ? 'text-sm' : ''}`}>
            <Info size={isMobile ? 16 : 20} />
            <span>About "{group.name}"</span>
          </CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? 'p-2 pt-0 text-xs' : ''}>
          {group.description ? (
            <TruncatedText text={group.description} />
          ) : (
            <p className="text-muted-foreground">No description provided.</p>
          )}
        </CardContent>
      </Card>

      <Card className={isMobile ? 'rounded-md' : ''}>
        <CardHeader className={isMobile ? 'p-2 pb-1' : ''}>
          <CardTitle className={`flex items-center space-x-2 ${isMobile ? 'text-sm' : ''}`}>
            <BookOpen size={isMobile ? 16 : 20} />
            <span>Group Rules</span>
          </CardTitle>
        </CardHeader>
        <CardContent className={isMobile ? 'p-2 pt-0 text-xs' : ''}>
          {group.rules ? (
            <TruncatedText text={group.rules} />
          ) : (
            <p className="text-muted-foreground">No rules have been set for this group yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GroupAbout;
