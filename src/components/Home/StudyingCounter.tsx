import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTheme } from '@/contexts/ThemeContext';

const StudyingCounter = () => {
  const isMobile = useIsMobile();
  const { theme } = useTheme();
  const [totalCount, setTotalCount] = useState(0);
  const [currentCount, setCurrentCount] = useState(0);
  
  const targetTotal = 590085;
  const targetCurrent = 12584;

  // Animate the numbers on mount
  useEffect(() => {
    const duration = 2000; // 2 seconds
    const steps = 60; // 60 fps
    const increment = duration / steps;
    
    let currentStep = 0;
    
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      
      // Ease out animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      setTotalCount(Math.floor(targetTotal * easeOut));
      setCurrentCount(Math.floor(targetCurrent * easeOut));
      
      if (currentStep >= steps) {
        setTotalCount(targetTotal);
        setCurrentCount(targetCurrent);
        clearInterval(timer);
      }
    }, increment);

    return () => clearInterval(timer);
  }, []);

  // Add subtle animation to the current count
  useEffect(() => {
    const interval = setInterval(() => {
      const variation = Math.floor(Math.random() * 100) - 50; // ±50 variation
      const newCount = Math.max(0, targetCurrent + variation);
      setCurrentCount(newCount);
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <Card className="animate-fade-in border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 dark:border-green-800">
      <CardContent className={`text-center ${isMobile ? 'p-4' : 'p-6'}`}>
        <div className="flex items-center justify-center mb-3">
          <div className="relative">
            <Users className={`text-green-600 dark:text-green-400 ${isMobile ? 'h-6 w-6' : 'h-8 w-8'}`} />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        </div>
        
        <div
          className={`font-bold mb-2 ${isMobile ? 'text-2xl' : 'text-3xl'} ${theme === 'ash' ? 'text-gray-900 dark:text-gray-100' : 'text-foreground'}`}
        >
          {formatNumber(totalCount)}
        </div>
        
        <p
          className={`mb-2 ${isMobile ? 'text-sm' : ''} ${theme === 'ash' ? 'text-gray-900 dark:text-gray-100' : 'text-muted-foreground'}`}
        >
          people here today. <span className="font-semibold text-green-600 dark:text-green-400">{formatNumber(currentCount)} right now</span>.
        </p>
        
        <div className="flex justify-center">
          <div className="flex space-x-1">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                style={{ animationDelay: `${i * 0.3}s` }}
              ></div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudyingCounter;
