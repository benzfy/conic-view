import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ConicScene } from './components/ConicScene';
import { ControlPanel } from './components/ControlPanel';
import { ConicState, ConicType, CONE_SLOPE_DEG } from './types';
import { fetchConicExplanation } from './services/geminiService';

// Helper: Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const App: React.FC = () => {
  const [conicState, setConicState] = useState<ConicState>({
    angle: 0,
    offset: 1,
    horizontalOffset: 0,
    type: ConicType.CIRCLE,
  });

  const [aiData, setAiData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const animationRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  // Logic to determine type based on angle (shared logic)
  const getConicType = (angle: number): ConicType => {
    const epsilon = 1.0; 
    if (Math.abs(angle) < epsilon) return ConicType.CIRCLE;
    if (Math.abs(angle - CONE_SLOPE_DEG) < epsilon) return ConicType.PARABOLA;
    if (angle > CONE_SLOPE_DEG) return ConicType.HYPERBOLA;
    return ConicType.ELLIPSE;
  };

  // Animation Loop
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        timeRef.current += 0.2; // Speed of animation
        
        // Sweep angle from 0 to 90 and back
        const t = (Math.sin(timeRef.current * 0.05) + 1) / 2; 
        const newAngle = t * 90;
        
        let newOffset = 1;
        let newHOffset = 0;

        // Animation logic:
        // 0-60 deg: Circle -> Ellipse. Keep center.
        // 60-70 deg: Parabola transition.
        // 70-90 deg: Hyperbola. Increase Z-offset to show clear hyperbola separation.
        
        if (newAngle > 70) {
             // Smoothly transition Z offset from 0 to 1.5 as we approach 90 degrees
             const hRatio = (newAngle - 70) / 20;
             newHOffset = hRatio * 1.5;
             
             // Move Y offset down slightly to keep intersection visible
             newOffset = 1 - hRatio * 0.5;
        }

        const newType = getConicType(newAngle);
        
        setConicState({
          angle: newAngle,
          offset: newOffset,
          horizontalOffset: newHOffset,
          type: newType
        });

        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(animationRef.current);
    }

    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying]);

  // Debounce type for API calls
  const debouncedType = useDebounce(conicState.type, 1500);

  // Fetch AI data
  useEffect(() => {
    let isMounted = true;

    const getExplanation = async () => {
      setLoading(true);
      try {
        const data = await fetchConicExplanation(debouncedType);
        if (isMounted) {
          setAiData(data);
        }
      } catch (err) {
        console.error("Failed to fetch AI data", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    getExplanation();

    return () => {
      isMounted = false;
    };
  }, [debouncedType]);

  const handleStateChange = useCallback((newState: ConicState) => {
    if (isPlaying) setIsPlaying(false); 
    setConicState(newState);
  }, [isPlaying]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <main className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-slate-950 font-sans">
      {/* 3D Visualization Area */}
      <div className="flex-1 relative h-[60vh] md:h-full order-2 md:order-1">
        <ConicScene conicState={conicState} />
      </div>

      {/* Sidebar / Control Panel */}
      <div className="w-full md:w-[420px] h-[40vh] md:h-full order-1 md:order-2 z-10 relative shadow-2xl">
        <ControlPanel 
          state={conicState} 
          onStateChange={handleStateChange} 
          aiData={aiData}
          loading={loading}
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
        />
      </div>
    </main>
  );
};

export default App;