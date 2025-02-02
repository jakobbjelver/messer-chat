import { useState, useEffect, useRef } from 'react';
import { intervalToDuration, format, Duration, formatDuration } from 'date-fns';

interface StopwatchHook {
    time: string | null;
}

// Define a type for the interval ID that is compatible with Node.js and browser environments
type IntervalId = number | NodeJS.Timeout | null;

const useStopwatch = (isActive: boolean = false): StopwatchHook => {
    const [elapsedTime, setElapsedTime] = useState(0);
    const intervalRef = useRef<IntervalId>(null);

    // Auto reset on inactive
    useEffect(() => {
        if (isActive) {
            const startTime = Date.now() - elapsedTime;
            intervalRef.current = setInterval(() => {
                setElapsedTime(Date.now() - startTime);
            }, 100);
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

        if (elapsedTime < 1000) {
            return (elapsedTime / 1000).toFixed(2) + " seconds";
          }
        
          const totalSeconds = Math.floor(elapsedTime / 1000);
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = (elapsedTime % 60000) / 1000;
        
          if (minutes > 0) {
            return `${minutes} min ${seconds.toFixed(2)} seconds`;
          } else {
             return `${seconds.toFixed(2)} seconds`;
          }
    };


    return {
        time: formattedTime(),
    };
};

export default useStopwatch;