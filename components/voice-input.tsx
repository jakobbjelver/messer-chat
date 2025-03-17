// components/VoiceInput.tsx
'use client';

import React, { useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Button } from './ui/button';
import { MicIcon } from 'lucide-react';
import { toast } from 'sonner';
import { StopIcon } from './icons';
import { BetterTooltip } from './ui/tooltip';
import { cn } from '@/lib/utils';
import useStopwatch from '@/hooks/use-stopwatch';
import { ChatRequestOptions } from 'ai';

interface VoiceInputProps {
    onFinish: (chatRequestOptions?: ChatRequestOptions) => void;
    setInput: (value: string) => void;
    disabled: boolean;
    setListening: (isListening: boolean) => void;
}

const VoiceInput = ({ onFinish, setInput, disabled, setListening }: VoiceInputProps) => {
    // Promise resolution reference
    const promiseResolveRef = useRef<((value: unknown) => void) | null>(null);

    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable
    } = useSpeechRecognition();

    const { time } = useStopwatch(listening, { digitalFormat: true, precision: 0 });

    const startListening = async () => {
        if (!browserSupportsSpeechRecognition) {
            toast.error("Your browser doesn't support speech recognition.");
            return;
        }
        if (!isMicrophoneAvailable) {
            toast.error("Permission is needed to use the microphone.");
            return;
        }

        resetTranscript();
        setListening(true);

        // Create a new promise for the toast
        const recordingPromise = new Promise((resolve) => {
            // Store the resolve function to call it when stopping recording
            promiseResolveRef.current = resolve;
        });

        // Use toast.promise to show the listening state
        toast.promise(recordingPromise, {
            position: 'top-center',
            loading: 'Listening to your voice...',
            success: 'Recording completed',
            error: 'Failed to record audio'
        });

        await SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
    }

    const stopListening = async () => {
        await SpeechRecognition.stopListening();

        // Resolve the promise to update the toast
        if (promiseResolveRef.current) {
            promiseResolveRef.current(true);
            promiseResolveRef.current = null;
        }

        setListening(false);
        onFinish({ headers: { isVoiceMessage: 'true' } });
    }

    useEffect(() => {
        if (listening) {
            setInput(transcript.substring(0, 1).toUpperCase() + transcript.substring(1)); // Capitalize first letter
        }
    }, [transcript, listening, setInput]);


    if (!browserSupportsSpeechRecognition) {
        return null; // Or render a fallback UI
    }

    return (
        <BetterTooltip content={listening ? 'Stop listen' : 'Start listen'}>
            <Button
                className={cn("rounded-full transition-transform p-2 bg-background/10 h-fit absolute bottom-2 right-[5.5rem] m-0.5 hover:bg-background/25 border border-zinc-600",
                    listening && 'pl-4'
                )}
                variant="outline"
                onClick={(event) => {
                    event.preventDefault();
                    listening ? stopListening() : startListening()
                }}
                onTouchStart={(event) => {
                    startListening()
                }}
                onTouchEnd={(event) => {
                    stopListening()
                }}
                disabled={disabled}
            >
                {listening && <p className='text-xs font-mono'>{time}</p>}
                {listening ? <StopIcon size={14} /> : <MicIcon size={24} className='scale-110' />}
            </Button>
        </BetterTooltip>
    );
};

export default VoiceInput;