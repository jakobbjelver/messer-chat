// components/VoiceInput.tsx
'use client';

import React, { useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Button } from './ui/button';
import { MicIcon, XIcon } from 'lucide-react';
import { StopIcon } from './icons';
import { BetterTooltip } from './ui/tooltip';
import { cn } from '@/lib/utils';
import useStopwatch from '@/hooks/use-stopwatch';
import { ChatRequestOptions } from 'ai';
import { toast } from 'sonner';
import { useWindowSize } from 'usehooks-ts';
import useSWR from 'swr';
import { UISettings } from '@/types';
import { getSettings } from '@/app/(chat)/actions';
import { DEFAULT_LANGUAGE } from './settings/instructions';

interface VoiceInputProps {
    onFinish: (chatRequestOptions?: ChatRequestOptions) => void;
    setInput: (value: string) => void;
    disabled: boolean;
    setListening: (isListening: boolean) => void;
}

const VoiceInput = ({ onFinish, setInput, disabled, setListening }: VoiceInputProps) => {

    const {
        data: settings,
    } = useSWR<UISettings | null>(`/settings`, getSettings, {
        revalidateOnFocus: false,
    });

    const stopListening = async () => {
        setListening(false);
        await SpeechRecognition.stopListening();
        onFinish({ headers: { isVoiceMessage: 'true' } });
    }

    const cancelListening = async () => {
        setListening(false);
        await SpeechRecognition.stopListening();
    }

    const commands = [
        {
            command: 'Clear message',
            callback: ({ resetTranscript }: { resetTranscript: () => void }) => resetTranscript()
        },
        {
            command: 'Send message',
            callback: () => stopListening()
        },
        {
            command: 'Cancel message',
            callback: () => cancelListening()
        }
    ]


    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
        isMicrophoneAvailable
    } = useSpeechRecognition({ commands });

    const { width: windowWidth } = useWindowSize();

    const isMobile = windowWidth < 768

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
        await SpeechRecognition.startListening({ continuous: true, language: settings?.instructions?.voiceInput?.language || DEFAULT_LANGUAGE });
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
        <>
            <BetterTooltip content={listening ? 'Send message' : 'Start listen'}>
                <Button
                    className={cn("rounded-full transition-transform p-2 bg-background/10 h-fit m-0.5 hover:bg-background/25 border border-zinc-600",
                        listening && !isMobile && 'pl-3'
                    )}
                    variant="outline"
                    onClick={(event) => {
                        event.preventDefault();
                        listening ? stopListening() : startListening()
                    }}
                    disabled={disabled}
                >
                    {listening && !isMobile && <span className="size-3 rounded-full bg-red-500 animate-pulse" />}
                    {listening && !isMobile && <p className='text-xs font-mono'>{time}</p>}
                    {listening ? <StopIcon size={14} /> : <MicIcon size={24} className='scale-110' />}
                </Button>
            </BetterTooltip>
            {listening &&
                <BetterTooltip content='Cancel message'>
                    <Button
                        className="rounded-full transition-transform p-2 bg-background/50 h-fit m-0.5 hover:bg-background/25 border border-zinc-500"
                        variant="outline"
                        onClick={(event) => {
                            event.preventDefault();
                            cancelListening()
                        }}
                    >
                        <XIcon size={14} />
                    </Button>
                </BetterTooltip >}
            {listening && isMobile &&
                <div className='max-h-14 absolute flex flex-row gap-2 items-center -translate-y-1/2 top-1/2 left-14 z-[100]'>
                    <span className="size-3 rounded-full bg-red-500 animate-pulse" />
                    <p className='text-lg font-mono text-muted-foreground'>{time}</p>
                </div>
            }
        </>
    );
};

export default VoiceInput;