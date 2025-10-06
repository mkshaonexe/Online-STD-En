
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTheme } from '@/contexts/ThemeContext';
import { Palette, Check } from 'lucide-react';

const ThemeSection = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    { 
      name: 'Light', 
      value: 'modern' as const, 
      colors: ['#f8f9fa', '#e9ecef', '#6c757d'], 
      description: 'Clean and minimal light theme'
    },
    { 
      name: 'Dark', 
      value: 'dark' as const, 
      colors: ['#1a1a1a', '#333333', '#666666'], 
      description: 'Classic dark mode for focused study sessions'
    },
    { 
      name: 'Green', 
      value: 'green' as const, 
      colors: ['#10b981', '#059669', '#047857'], 
      description: 'Nature-inspired green theme for calm focus'
    },
    { 
      name: 'Blue', 
      value: 'blue' as const, 
      colors: ['#3b82f6', '#2563eb', '#1d4ed8'], 
      description: 'Professional blue theme for productivity'
    },
    { 
      name: 'Orange', 
      value: 'orange' as const, 
      colors: ['#f97316', '#ea580c', '#dc2626'], 
      description: 'Energetic orange theme for motivation'
    },
    { 
      name: 'Ash', 
      value: 'ash' as const, 
      colors: ['#1a1a1a', '#3b82f6', '#10b981'], 
      description: 'Modern portfolio aesthetic with deep charcoal and blue accents'
    }
  ];

  return (
    <Card className="animate-fade-in theme-transition">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-primary/10 theme-transition">
            <Palette size={20} className="text-primary" />
          </div>
          <div>
            <span className="text-xl font-semibold">Theme Preferences</span>
            <p className="text-sm text-muted-foreground font-normal mt-1">
              Choose from multiple color themes to personalize your experience
            </p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {themes.map((themeOption) => (
            <button
              key={themeOption.value}
              onClick={() => setTheme(themeOption.value)}
              className={`group relative p-4 rounded-xl border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg theme-transition hardware-accelerated ${
                theme === themeOption.value
                  ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/30 bg-card'
              }`}
            >
              {/* Selection indicator */}
              {theme === themeOption.value && (
                <div className="absolute top-3 right-3 w-6 h-6 bg-primary rounded-full flex items-center justify-center theme-transition">
                  <Check size={14} className="text-primary-foreground" />
                </div>
              )}
              
              {/* Color preview */}
              <div className="flex justify-center space-x-1.5 mb-3">
                {themeOption.colors.map((color, index) => (
                  <div
                    key={index}
                    className={`w-6 h-6 rounded-full border-2 border-background shadow-sm transition-transform duration-200 ${
                      index === 1 ? 'scale-110 z-10' : ''
                    } ${theme === themeOption.value ? 'scale-125' : 'group-hover:scale-105'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              
              {/* Theme info */}
              <div className="text-center space-y-1.5">
                <div className={`font-semibold text-foreground group-hover:text-primary transition-colors duration-200 ${
                  theme === themeOption.value ? 'text-primary' : ''
                }`}>
                  {themeOption.name}
                </div>
                <div className="text-xs text-muted-foreground leading-relaxed">
                  {themeOption.description}
                </div>
              </div>
              
              {/* Hover effect overlay */}
              <div className={`absolute inset-0 rounded-xl bg-gradient-to-br from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                theme === themeOption.value ? 'opacity-100' : ''
              }`} />
            </button>
          ))}
        </div>
        
        {/* Additional info */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-muted theme-transition">
          <p className="text-sm text-muted-foreground text-center">
            🎨 Theme changes are applied instantly across the entire application
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ThemeSection;
