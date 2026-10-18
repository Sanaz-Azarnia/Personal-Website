/*'use client';

import { useState, useCallback } from 'react';
import LiveCodeCanvas from './LiveCodeCanvas';
import BigBang from './BigBangExpansion';

type Phase = 'code' | 'bigbang';

export default function HeroSection() {
  const [phase, setPhase] = useState<Phase>('code');

  const handleTypingComplete = useCallback(() => {
    setTimeout(() => {
      setPhase('bigbang');
    }, 500);
  }, []);

  const handleBigBangComplete = useCallback(() => {
  
    setPhase('code');
  }, []);

  return (
    <section className="w-full flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-[2000px] mx-auto">
        {phase === 'code' ? (
          <LiveCodeCanvas onTypingComplete={handleTypingComplete} />
        ) : (
          <BigBang onComplete={handleBigBangComplete} />
        )}
      </div>
    </section>
  );
}*/






'use client';

import { useState, useCallback } from 'react';
import LiveCodeCanvas from './LiveCodeCanvas';
import TechNetwork from './TechNetwork';
import DenseParticleWeb from './DenseParticleWeb';
import SoundWave from './SoundWave';
import NeuralPulseWeb from './NeuralPulseWeb';
import BigBangExpansion from './BigBangExpansion';

 
type VisualMode = 'tech' | 'particles' | 'neural' | 'wave' | 'bigbang';

const CURRENT_MODE: VisualMode = 'particles';  

export default function HeroSection() {
  const [showCode, setShowCode] = useState(true);
  const [showVisual, setShowVisual] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  const handleTypingComplete = useCallback(() => {
    setShowCode(false);
    setTimeout(() => {
      setShowVisual(true);
    }, 400);
  }, []);

  const handleCycleComplete = useCallback(() => {
    setShowVisual(false);
    setCycleKey(prev => prev + 1);
    setTimeout(() => {
      setShowCode(true);
    }, 300);
  }, []);

  return (
    <div className="relative w-full min-h-[400px]">
   
      <div 
        className={`transition-all duration-500 ${
          showCode ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none absolute inset-0'
        }`}
      >
        <LiveCodeCanvas 
          key={`code-${cycleKey}`}
          onTypingComplete={handleTypingComplete} 
        />
      </div>

       
      <div className="absolute inset-0">
        {CURRENT_MODE === 'tech' && (
          <TechNetwork 
            key={`tech-${cycleKey}`}
            visible={showVisual} 
            onCycleComplete={handleCycleComplete}
          />
        )}
        {CURRENT_MODE === 'particles' && (
          <DenseParticleWeb 
            key={`particles-${cycleKey}`}
            visible={showVisual} 
            onCycleComplete={handleCycleComplete}
          />
        )}
        {CURRENT_MODE === 'wave' && (
          <SoundWave 
            key={`wave-${cycleKey}`}
            visible={showVisual} 
            onCycleComplete={handleCycleComplete}
          />
        )}
        {CURRENT_MODE === 'neural' && (
          <NeuralPulseWeb
          key={`neural-${cycleKey}`}
          visible={showVisual}
          onCycleComplete={handleCycleComplete}
          />
        )}
        {CURRENT_MODE === 'bigbang' && (
          <BigBangExpansion 
            key={`bigbang-${cycleKey}`}
            visible={showVisual} 
            onCycleComplete={handleCycleComplete}
          />
        )}
      </div>
    </div>
  );
}
