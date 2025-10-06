import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTimerSettings } from '@/contexts/TimerContext';
import { timerThemes } from '@/components/Pomodoro/TimerThemes';
import PomodoroTimer from '@/components/Pomodoro/PomodoroTimer';
import { Timer, Minus, Plus, Check, Edit } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

const TimerSection = () => {
  const { timerSettings, updateTimerSettings } = useTimerSettings();
  const [localSettings, setLocalSettings] = useState(timerSettings);
  const [previewTheme, setPreviewTheme] = useState(timerSettings.timerTheme);
  const [saved, setSaved] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setLocalSettings(timerSettings);
    setPreviewTheme(timerSettings.timerTheme);
  }, [timerSettings]);

  const handleFocusTimeChange = (newMinutes: number) => {
    const clampedMinutes = Math.max(1, Math.min(180, newMinutes)); // 1-180 minutes
    setLocalSettings(prev => ({ ...prev, defaultDuration: clampedMinutes * 60 }));
  };

  const handleSave = () => {
    const settingsToUpdate = {
      ...localSettings,
      timerTheme: previewTheme,
    };
    updateTimerSettings(settingsToUpdate);
    setLocalSettings(settingsToUpdate);
    setSaved(true);
    if (isMobile) setIsSheetOpen(false);
    else setIsPopoverOpen(false);
    setTimeout(() => setSaved(false), 1500);
  };

  const currentMinutes = Math.floor(localSettings.defaultDuration / 60);

  const ThemeSelectorContent = () => (
    <div className="grid gap-4">
      <div className="space-y-2">
        <h4 className="font-medium leading-none">Timer Theme</h4>
        <p className="text-sm text-muted-foreground">
          Select a theme for your timer.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {timerThemes.map((theme) => (
          <div
            key={theme.id}
            className={cn(
              "rounded-md border-2 p-2 cursor-pointer transition-all",
              previewTheme === theme.id
                ? "border-primary"
                : "border-transparent hover:border-muted-foreground"
            )}
            onClick={() => setPreviewTheme(theme.id)}
          >
            <div className="text-center text-sm font-medium">{theme.name}</div>
          </div>
        ))}
      </div>
      <Button onClick={handleSave}>Save Theme</Button>
    </div>
  );

  const MobileThemeSelector = () => (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Edit size={16} />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-lg">
        <SheetHeader>
          <SheetTitle>Choose Theme</SheetTitle>
          <SheetDescription>
            Tap a theme to preview it.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4">
          <ThemeSelectorContent />
        </div>
      </SheetContent>
    </Sheet>
  );

  const DesktopThemeSelector = () => (
     <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Edit size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <ThemeSelectorContent />
      </PopoverContent>
    </Popover>
  );


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Timer size={20} />
          <span>Timer Settings</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Timer Preview with Edit Icon */}
        <div className="bg-muted/20 rounded-lg p-6 relative">
           <div className="absolute top-2 right-2 z-10">
            {isMobile ? <MobileThemeSelector /> : <DesktopThemeSelector />}
          </div>

          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">Live Preview</h3>
          <div className="flex justify-center">
            <div className="scale-75 transform-gpu">
              <PomodoroTimer
                onStart={() => {}}
                onStop={() => {}}
                initialSeconds={currentMinutes * 60}
                autoStart={false}
                subjectName="Preview"
                forceTheme={previewTheme}
              />
            </div>
          </div>
        </div>

        {/* Focus Time Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Focus Time</h3>
          <div className="flex items-center justify-center space-x-2 sm:space-x-4">
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => handleFocusTimeChange(currentMinutes - 1)} 
              disabled={currentMinutes <= 1}
            >
              <Minus size={20} />
            </Button>
            
            <div className="text-center">
               <Input
                type="number"
                className="w-24 h-auto p-0 text-center text-3xl font-bold bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                value={currentMinutes}
                onChange={(e) => handleFocusTimeChange(parseInt(e.target.value, 10) || 1)}
                min="1"
                max="180"
              />
              <div className="text-sm text-muted-foreground">minutes</div>
            </div>
            
            <Button 
              variant="outline" 
              size="lg" 
              onClick={() => handleFocusTimeChange(currentMinutes + 1)} 
              disabled={currentMinutes >= 180}
            >
              <Plus size={20} />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Range: 1-180 minutes
          </p>
        </div>

        {/* Save Button */}
        <Button
          className="mt-6 w-full"
          onClick={handleSave}
        >
          {saved ? <><Check className="inline-block mr-1" /> Saved!</> : 'Save'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default TimerSection;
