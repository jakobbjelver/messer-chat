import React from 'react';

interface CallStackFormatterProps {
  callStack: string;
}

export const CallStackFormatter: React.FC<CallStackFormatterProps> = ({ callStack }) => {
  // Split the call stack string into an array of lines
  const lines = callStack.split('\n');

  return (
    <div>
      <pre className='break-words whitespace-break-spaces leading-loose bg-card rounded-md'>
        {lines.map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </pre>
    </div>
  );
};