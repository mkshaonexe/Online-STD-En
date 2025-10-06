import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface TruncatedTextProps {
  text: string;
  linesToShow?: number;
}

const TruncatedText: React.FC<TruncatedTextProps> = ({ text, linesToShow = 3 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const lineClampStyle: React.CSSProperties = {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: linesToShow,
    overflow: 'hidden',
  };

  if (!text) {
    return null;
  }

  // A rough estimation to check if the text needs truncation.
  // We check if the number of lines is greater than linesToShow.
  const needsTruncation = text.split('\n').length > linesToShow || text.length > linesToShow * 50; // 50 is an arbitrary avg line length

  return (
    <div>
      <p
        className="text-muted-foreground whitespace-pre-wrap"
        style={isExpanded ? {} : lineClampStyle}
      >
        {text}
      </p>
      {needsTruncation && (
        <Button variant="link" onClick={toggleExpanded} className="p-0 h-auto text-sm">
          {isExpanded ? 'See less' : '...see more'}
        </Button>
      )}
    </div>
  );
};

export default TruncatedText; 