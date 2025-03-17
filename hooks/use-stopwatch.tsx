import { useState, useEffect, useRef } from 'react';

interface StopwatchOptions {
  shortLabels?: boolean;      // Controls brevity of labels (min/sec vs minutes/seconds)
  precision?: number;         // Controls decimal places for seconds
  showLeadingZeros?: boolean; // Whether to pad seconds with leading zeros when showing minutes
  digitalFormat?: boolean;    // Display as "MM:SS" format instead of text
}

interface StopwatchHook {
  time: string | null;
}

// Define a type for the interval ID that is compatible with Node.js and browser environments
type IntervalId = number | NodeJS.Timeout | null;

const useStopwatch = (
  isActive: boolean = false, 
  options: StopwatchOptions = {}
): StopwatchHook => {
  const { 
    shortLabels = false, 
    precision = 2,
    showLeadingZeros = false,
    digitalFormat = false
  } = options;
  
  const [elapsedTime, setElapsedTime] = useState(0);
  const intervalRef = useRef<IntervalId>(null);

  // Auto reset on inactive
  useEffect(() => {
    if (isActive) {
      const startTime = Date.now() - elapsedTime;
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 33); // ~30fps update rate
    } else {
      setElapsedTime(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive]);

  const formattedTime = (): string | null => {
    if (!isActive) return null;

    // Calculate minutes and seconds correctly
    const totalSeconds = elapsedTime / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    // Format seconds with the specified precision
    const formattedSeconds = seconds.toFixed(precision);
    
    if (digitalFormat) {
      // Digital clock format (MM:SS)
      const minutesStr = minutes.toString().padStart(2, '0');
      
      // For seconds, we need to handle the decimal part if precision > 0
      let secondsStr = '';
      if (precision > 0) {
        const [whole, decimal] = formattedSeconds.split('.');
        secondsStr = whole.padStart(2, '0') + '.' + decimal;
      } else {
        secondsStr = Math.floor(seconds).toString().padStart(2, '0');
      }
      
      return `${minutesStr}:${secondsStr}`;
    }
    
    // Text format (original format)
    const minLabel = shortLabels ? 'min' : 'minutes';
    const secLabel = shortLabels ? 'sec' : 'seconds';
    
    if (minutes > 0) {
      // When showing minutes and seconds
      const secondsDisplay = showLeadingZeros && seconds < 10 
        ? `0${formattedSeconds}` 
        : formattedSeconds;
        
      return `${minutes} ${minLabel} ${secondsDisplay} ${secLabel}`;
    } else {
      // When showing only seconds
      return `${formattedSeconds} ${secLabel}`;
    }
  };

  return {
    time: formattedTime(),
  };
};

export default useStopwatch;