import React from 'react';

export interface TimerTheme {
  id: string;
  name: string;
  component: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }>;
}

// Default Classic Circle Theme
const ClassicCircle: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalTime = 25 * 60; // Assuming 25 minute timer
  const progress = 1 - (timeLeft / totalTime);

  return (
    <div className="relative w-48 h-48 mx-auto">
      {/* Progress Circle */}
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          className="text-muted-foreground/20"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeDasharray={`${2 * Math.PI * 45}`}
          strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress)}`}
          className="text-green-500"
          strokeLinecap="round"
        />
      </svg>
      
      {/* Time Display */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="text-4xl font-mono font-bold"
          style={theme === 'modern' ? { color: '#fff' } : {}}
        >
          {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>
      </div>
    </div>
  );
};

// Flip Clock Theme
const FlipClock: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="flex items-center justify-center gap-4">
      <div className="relative">
        <div className="w-20 h-24 bg-gray-900 rounded-lg flex items-center justify-center text-white text-2xl font-mono font-bold shadow-lg">
          {minutes.toString().padStart(2, '0')[0]}
        </div>
        <div className="absolute inset-0 border-t border-gray-600 top-1/2"></div>
      </div>
      <div className="relative">
        <div className="w-20 h-24 bg-gray-900 rounded-lg flex items-center justify-center text-white text-2xl font-mono font-bold shadow-lg">
          {minutes.toString().padStart(2, '0')[1]}
        </div>
        <div className="absolute inset-0 border-t border-gray-600 top-1/2"></div>
      </div>
      <div className="text-2xl font-bold" style={theme === 'modern' ? { color: '#fff' } : {}}>:</div>
      <div className="relative">
        <div className="w-20 h-24 bg-gray-900 rounded-lg flex items-center justify-center text-white text-2xl font-mono font-bold shadow-lg">
          {seconds.toString().padStart(2, '0')[0]}
        </div>
        <div className="absolute inset-0 border-t border-gray-600 top-1/2"></div>
      </div>
      <div className="relative">
        <div className="w-20 h-24 bg-gray-900 rounded-lg flex items-center justify-center text-white text-2xl font-mono font-bold shadow-lg">
          {seconds.toString().padStart(2, '0')[1]}
        </div>
        <div className="absolute inset-0 border-t border-gray-600 top-1/2"></div>
      </div>
    </div>
  );
};

// Flip Flock v2 - Enhanced Animated Flip Clock Theme
const FlipFlockV2: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  // Track previous values for each individual digit
  const [prevDigits, setPrevDigits] = React.useState({
    minutes1: Math.floor(minutes / 10),
    minutes2: minutes % 10,
    seconds1: Math.floor(seconds / 10),
    seconds2: seconds % 10
  });
  
  // Track which digits should flip
  const [flipStates, setFlipStates] = React.useState({
    minutes1: false,
    minutes2: false,
    seconds1: false,
    seconds2: false
  });

  // Current digit values
  const currentDigits = {
    minutes1: Math.floor(minutes / 10),
    minutes2: minutes % 10,
    seconds1: Math.floor(seconds / 10),
    seconds2: seconds % 10
  };

  React.useEffect(() => {
    const newFlipStates = {
      minutes1: currentDigits.minutes1 !== prevDigits.minutes1,
      minutes2: currentDigits.minutes2 !== prevDigits.minutes2,
      seconds1: currentDigits.seconds1 !== prevDigits.seconds1,
      seconds2: currentDigits.seconds2 !== prevDigits.seconds2
    };

    // Only update if there are actual changes
    if (Object.values(newFlipStates).some(Boolean)) {
      setFlipStates(newFlipStates);
      setPrevDigits(currentDigits);
      
      // Reset flip states after animation
      setTimeout(() => {
        setFlipStates({
          minutes1: false,
          minutes2: false,
          seconds1: false,
          seconds2: false
        });
      }, 600); // Match animation duration
    }
  }, [currentDigits.minutes1, currentDigits.minutes2, currentDigits.seconds1, currentDigits.seconds2]);

  const FlipDigit = ({ 
    digit, 
    position, 
    shouldFlip 
  }: { 
    digit: string; 
    position: 'minutes1' | 'minutes2' | 'seconds1' | 'seconds2';
    shouldFlip: boolean;
  }) => {
    const isSeconds = position.startsWith('seconds');

    return (
      <div className="relative w-16 h-20 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg shadow-lg overflow-hidden">
        {/* Top half - current digit */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-gray-700 to-gray-800 flex items-center justify-center text-white text-2xl font-mono font-bold border-b border-gray-600">
          {digit}
        </div>
        
        {/* Bottom half - current digit */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-b from-gray-800 to-gray-900 flex items-center justify-center text-white text-2xl font-mono font-bold">
          {digit}
        </div>
        
        {/* Flip animation - only when shouldFlip is true */}
        {shouldFlip && (
          <>
            {/* Top flip card */}
            <div 
              key={`top-${position}-${Date.now()}`}
              className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-gray-700 to-gray-800 flex items-center justify-center text-white text-2xl font-mono font-bold border-b border-gray-600"
              style={{
                animation: 'flipTop 0.6s ease-in-out forwards',
                transformOrigin: 'bottom'
              }}
            >
              {digit}
            </div>
            
            {/* Bottom flip card */}
            <div 
              key={`bottom-${position}-${Date.now()}`}
              className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-b from-gray-800 to-gray-900 flex items-center justify-center text-white text-2xl font-mono font-bold"
              style={{
                animation: 'flipBottom 0.6s ease-in-out forwards',
                transformOrigin: 'top'
              }}
            >
              {digit}
            </div>
          </>
        )}
        
        {/* Center line */}
        <div className="absolute inset-0 border-t border-gray-600 top-1/2 z-10"></div>
        
        {/* Glow effect when running */}
        {isRunning && isSeconds && (
          <div className="absolute inset-0 rounded-lg shadow-lg shadow-blue-500/30 animate-pulse"></div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center">
      <style>{`
        @keyframes flipTop {
          0% { transform: rotateX(0deg); }
          100% { transform: rotateX(-90deg); }
        }
        @keyframes flipBottom {
          0% { transform: rotateX(90deg); }
          100% { transform: rotateX(0deg); }
        }
      `}</style>
      
      <div className="flex items-center justify-center gap-3 mb-4" style={theme === 'modern' ? { color: '#fff' } : {}}>
        <FlipDigit 
          digit={currentDigits.minutes1.toString()} 
          position="minutes1" 
          shouldFlip={flipStates.minutes1}
        />
        <FlipDigit 
          digit={currentDigits.minutes2.toString()} 
          position="minutes2" 
          shouldFlip={flipStates.minutes2}
        />
        <div className="text-3xl font-bold text-foreground animate-pulse">:</div>
        <FlipDigit 
          digit={currentDigits.seconds1.toString()} 
          position="seconds1" 
          shouldFlip={flipStates.seconds1}
        />
        <FlipDigit 
          digit={currentDigits.seconds2.toString()} 
          position="seconds2" 
          shouldFlip={flipStates.seconds2}
        />
      </div>
      
      {/* Status indicator */}
      <div className="text-sm text-muted-foreground font-medium">
        {isRunning ? '⏱️ Time Flowing...' : '⏸️ Paused'}
      </div>
      
      {/* Progress dots */}
      <div className="flex gap-1 mt-2">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i < Math.floor((timeLeft / (25 * 60)) * 10) 
                ? 'bg-blue-500' 
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

// Enhanced Sand Timer Theme with real-time falling animation
const SandTimer: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalTime = 25 * 60; // Assuming 25 minute timer
  const progress = 1 - (timeLeft / totalTime);
  const topSandHeight = (1 - progress) * 60; // Height of sand in top chamber
  const bottomSandHeight = progress * 60; // Height of sand in bottom chamber

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-60 mb-4">
        <svg viewBox="0 0 120 180" className="w-full h-full">
          {/* Hourglass outline */}
          <path
            d="M25 15 L95 15 L95 50 L60 90 L95 130 L95 165 L25 165 L25 130 L60 90 L25 50 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="text-amber-600"
          />
          
          {/* Top chamber sand */}
          <defs>
            <clipPath id="topChamber">
              <path d="M25 15 L95 15 L95 50 L60 90 L25 50 Z" />
            </clipPath>
          </defs>
          <rect
            x="25"
            y={15 + (60 - topSandHeight)}
            width="70"
            height={topSandHeight}
            fill="#F59E0B"
            clipPath="url(#topChamber)"
            className="transition-all duration-1000"
          />
          
          {/* Bottom chamber sand */}
          <defs>
            <clipPath id="bottomChamber">
              <path d="M25 165 L95 165 L95 130 L60 90 L25 130 Z" />
            </clipPath>
          </defs>
          <rect
            x="25"
            y={165 - bottomSandHeight}
            width="70"
            height={bottomSandHeight}
            fill="#F59E0B"
            clipPath="url(#bottomChamber)"
            className="transition-all duration-1000"
          />
          
          {/* Falling sand particles */}
          {isRunning && timeLeft > 0 && (
            <g>
              {/* Multiple sand particles falling */}
              <circle r="1" fill="#F59E0B" cx="58" cy="88">
                <animateMotion dur="0.8s" repeatCount="indefinite">
                  <path d="M0,0 L0,15" />
                </animateMotion>
                <animate attributeName="opacity" values="1;0;1" dur="0.8s" repeatCount="indefinite" />
              </circle>
              <circle r="0.8" fill="#F59E0B" cx="61" cy="89">
                <animateMotion dur="1s" repeatCount="indefinite" begin="0.2s">
                  <path d="M0,0 L0,12" />
                </animateMotion>
                <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" begin="0.2s" />
              </circle>
              <circle r="1.2" fill="#F59E0B" cx="59" cy="87">
                <animateMotion dur="0.6s" repeatCount="indefinite" begin="0.4s">
                  <path d="M0,0 L0,18" />
                </animateMotion>
                <animate attributeName="opacity" values="1;0;1" dur="0.6s" repeatCount="indefinite" begin="0.4s" />
              </circle>
            </g>
          )}
          
          {/* Hourglass frame details */}
          <rect x="20" y="10" width="80" height="8" rx="4" fill="currentColor" className="text-amber-800" />
          <rect x="20" y="162" width="80" height="8" rx="4" fill="currentColor" className="text-amber-800" />
          
          {/* Center constraint */}
          <circle cx="60" cy="90" r="3" fill="currentColor" className="text-amber-800" />
        </svg>
      </div>
      <div className="text-2xl font-bold bg-amber-50 px-4 py-2 rounded-lg border-2 border-amber-400" style={theme === 'modern' ? { color: '#fff' } : {}}>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </div>
      <div className="text-sm text-amber-600 mt-2">
        {isRunning ? 'Sand Flowing...' : 'Time Stands Still'}
      </div>
    </div>
  );
};

// Cyberpunk Theme
const CyberpunkTimer: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="relative">
      <div className="bg-black border-2 border-cyan-400 rounded-lg p-8 shadow-lg shadow-cyan-400/50">
        <div className="text-center">
          <div className="text-6xl font-mono font-bold mb-2 tracking-wider" style={theme === 'modern' ? { color: '#fff' } : {}}>
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </div>
          <div className="text-sm text-cyan-300 uppercase tracking-widest">
            {isRunning ? 'RUNNING' : 'STANDBY'}
          </div>
        </div>
        {/* Glitch effect */}
        {isRunning && (
          <div className="absolute inset-0 border-2 border-pink-500 rounded-lg animate-pulse opacity-30"></div>
        )}
      </div>
    </div>
  );
};

// Enhanced Realistic Boga Bilai Theme (was Pikachu)
const BogaBilaiTimer: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalTime = 25 * 60;
  const progress = 1 - (timeLeft / totalTime);
  const tirednessLevel = Math.floor(progress * 3); // 0-2 levels of tiredness

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        {/* Main head */}
        <div className="w-40 h-40 bg-gradient-to-b from-yellow-300 to-yellow-400 rounded-full relative shadow-lg">
          {/* Ears */}
          <div className="absolute -top-6 left-6 w-8 h-12 bg-gradient-to-b from-yellow-300 to-yellow-400 transform rotate-12 rounded-t-full border-2 border-yellow-600 shadow-md">
            <div className="absolute top-1 left-1 w-4 h-6 bg-black rounded-t-full"></div>
          </div>
          <div className="absolute -top-6 right-6 w-8 h-12 bg-gradient-to-b from-yellow-300 to-yellow-400 transform -rotate-12 rounded-t-full border-2 border-yellow-600 shadow-md">
            <div className="absolute top-1 right-1 w-4 h-6 bg-black rounded-t-full"></div>
          </div>
          {/* Eyes - change based on tiredness and running state */}
          {tirednessLevel === 0 ? (
            <>
              <div className="absolute top-10 left-8 w-6 h-6 bg-black rounded-full">
                <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="absolute top-10 right-8 w-6 h-6 bg-black rounded-full">
                <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
              </div>
            </>
          ) : tirednessLevel === 1 ? (
            <>
              <div className="absolute top-12 left-8 w-6 h-4 bg-black rounded-full"></div>
              <div className="absolute top-12 right-8 w-6 h-4 bg-black rounded-full"></div>
            </>
          ) : (
            <>
              <div className="absolute top-13 left-8 w-6 h-2 bg-black rounded-full"></div>
              <div className="absolute top-13 right-8 w-6 h-2 bg-black rounded-full"></div>
            </>
          )}
          {/* Cheeks - get redder when running or tired */}
          <div className={`absolute top-14 left-1 w-8 h-8 rounded-full opacity-70 transition-all duration-500 ${
            isRunning || tirednessLevel > 0 ? 'bg-red-500' : 'bg-red-400'
          }`}></div>
          <div className={`absolute top-14 right-1 w-8 h-8 rounded-full opacity-70 transition-all duration-500 ${
            isRunning || tirednessLevel > 0 ? 'bg-red-500' : 'bg-red-400'
          }`}></div>
          {/* Nose */}
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-black rounded-full"></div>
          {/* Mouth - changes based on state */}
          {tirednessLevel === 0 ? (
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-4 h-3 border-2 border-black border-t-0 rounded-b-full"></div>
          ) : tirednessLevel === 1 ? (
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-3 h-2 bg-black rounded-full"></div>
          ) : (
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-4 h-2 border-2 border-black border-b-0 rounded-t-full"></div>
          )}
          {/* Running animation effects */}
          {isRunning && (
            <>
              <div className="absolute inset-0 animate-pulse">
                {/* Sweat drops when running */}
                <div className="absolute top-8 right-4 w-2 h-3 bg-blue-300 rounded-full opacity-60 animate-bounce"></div>
                <div className="absolute top-6 left-12 w-1.5 h-2.5 bg-blue-300 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '0.5s' }}></div>
              </div>
              {/* Electrical sparks */}
              <div className="absolute -top-2 -left-2 text-yellow-300 animate-ping text-lg">⚡</div>
              <div className="absolute -top-2 -right-2 text-yellow-300 animate-ping text-lg" style={{ animationDelay: '0.3s' }}>⚡</div>
              <div className="absolute bottom-2 -left-2 text-yellow-300 animate-ping text-lg" style={{ animationDelay: '0.6s' }}>⚡</div>
              <div className="absolute bottom-2 -right-2 text-yellow-300 animate-ping text-lg" style={{ animationDelay: '0.9s' }}>⚡</div>
            </>
          )}
          {/* Tired effects */}
          {tirednessLevel > 1 && !isRunning && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-gray-400 text-xs animate-pulse">
              💤 💤 💤
            </div>
          )}
        </div>
        {/* Tail */}
        <div className="absolute -bottom-2 -right-8 w-6 h-16 bg-gradient-to-b from-yellow-400 to-yellow-500 transform rotate-45 rounded-t-full">
          <div className="absolute bottom-0 left-0 w-6 h-4 bg-yellow-600 rounded-b-full"></div>
        </div>
      </div>
      <div className="text-2xl font-bold bg-gradient-to-r from-yellow-100 to-yellow-200 px-6 py-3 rounded-lg border-2 border-yellow-400 shadow-md" style={theme === 'modern' ? { color: '#fff' } : {}}>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </div>
      <div className="text-sm text-yellow-600 mt-2 font-medium">
        {isRunning ? 'Boga Bilai is focusing!' : 
         tirednessLevel > 1 ? 'Boga Bilai needs rest...' : 
         tirednessLevel > 0 ? 'Getting tired...' : 'Ready to go!'}
      </div>
      {/* Energy bar */}
      <div className="w-32 h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${
            tirednessLevel === 0 ? 'bg-green-400' : 
            tirednessLevel === 1 ? 'bg-yellow-400' : 'bg-red-400'
          }`}
          style={{ width: `${100 - (tirednessLevel * 33)}%` }}
        />
      </div>
    </div>
  );
};

// Brain Charging Theme
const BrainCharging: React.FC<{ timeLeft: number; isRunning: boolean; theme?: string }> = ({ timeLeft, isRunning, theme }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - (timeLeft / (25 * 60));

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        <svg width="120" height="120" viewBox="0 0 120 120" className="text-purple-600">
          {/* Brain shape */}
          <path
            d="M60 20 C40 20, 25 35, 25 55 C25 70, 30 80, 40 85 C45 90, 55 95, 60 95 C65 95, 75 90, 80 85 C90 80, 95 70, 95 55 C95 35, 80 20, 60 20 Z"
            fill="currentColor"
            className={isRunning ? "animate-pulse" : ""}
          />
          {/* Brain details */}
          <path
            d="M35 45 Q50 40, 60 45 Q70 50, 85 45"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-purple-400"
          />
          <path
            d="M35 55 Q50 50, 60 55 Q70 60, 85 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-purple-400"
          />
          <path
            d="M40 65 Q55 60, 60 65 Q70 70, 80 65"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-purple-400"
          />
        </svg>
        {/* Charging indicator */}
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
          <div className="w-16 h-3 bg-gray-300 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-1000"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
        {/* Lightning bolts when running */}
        {isRunning && (
          <>
            <div className="absolute top-2 left-2 text-yellow-400 animate-ping">⚡</div>
            <div className="absolute top-4 right-4 text-yellow-400 animate-ping" style={{ animationDelay: '0.5s' }}>⚡</div>
            <div className="absolute bottom-4 left-6 text-yellow-400 animate-ping" style={{ animationDelay: '1s' }}>⚡</div>
          </>
        )}
      </div>
      <div className="text-2xl font-bold bg-purple-100 px-4 py-2 rounded-lg border-2 border-purple-400" style={theme === 'modern' ? { color: '#fff' } : {}}>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </div>
      <div className="text-sm text-purple-600 mt-2">
        {isRunning ? 'Brain Charging...' : 'Ready to Focus'}
      </div>
    </div>
  );
};

export const timerThemes: TimerTheme[] = [
  { id: 'default', name: 'Classic Circle', component: ClassicCircle },
  { id: 'flip', name: 'Flip Clock', component: FlipClock },
  { id: 'flipFlock', name: 'Flip Flock v2', component: FlipFlockV2 },
  { id: 'sand', name: 'Sand Timer', component: SandTimer },
  { id: 'cyberpunk', name: 'Cyberpunk', component: CyberpunkTimer },
  { id: 'bogabilai', name: 'Boga Bilai', component: BogaBilaiTimer },
  { id: 'brain', name: 'Brain Charging', component: BrainCharging },
];
