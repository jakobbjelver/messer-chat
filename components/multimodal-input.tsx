'use client';

import type {
  Attachment,
  ChatRequestOptions,
  CreateMessage,
  JSONValue,
  Message,
} from 'ai';
import { motion } from 'framer-motion';
import type React from 'react';
import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type Dispatch,
  type SetStateAction,
  type ChangeEvent,
  useMemo,
  useOptimistic,
  startTransition,
} from 'react';
import { toast } from 'sonner';
import { useLocalStorage, useWindowSize } from 'usehooks-ts';

import { cn } from '@/lib/utils';

import { ArrowUpIcon, PaperclipIcon, StopIcon } from './icons';
import { PreviewAttachment } from './preview-attachment';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { ArrowUp, BoltIcon, ChevronLeft, ChevronRight, CoinsIcon, GlobeIcon, LightbulbIcon, MicIcon, Paperclip, WrenchIcon, ZapIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { models } from '@/lib/ai/models';
import { BetterTooltip } from './ui/tooltip';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';
import { Toggle } from './ui/toggle';
import { ChatTool, ChatToolTypes } from '@/types';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { ChatToolbar } from './chat-toolbar';
import VoiceInput from './voice-input';
import { BackgroundGradient } from './ui/background-gradient';

const suggestedActions = [
  {
    title: 'Search for and brief me',
    label: 'about the latest news',
    action: 'Search and summarize the latest news',
  },
  {
    title: 'Read and summarize',
    label: 'the provided documents',
    action: 'Read and summarize the provided documents',
  },
];

export function MultimodalInput({
  chatId,
  input,
  setInput,
  isLoading,
  stop,
  attachments,
  setAttachments,
  messages,
  setData,
  append,
  handleSubmit,
  className,
  selectedModelId,
}: {
  chatId: string;
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  stop: () => void;
  attachments: Array<Attachment>;
  setAttachments: Dispatch<SetStateAction<Array<Attachment>>>;
  messages: Array<Message>;
  setData: (data: JSONValue[] | undefined | ((data: JSONValue[] | undefined) => JSONValue[] | undefined)) => void;
  append: (
    message: Message | CreateMessage,
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  handleSubmit: (
    event?: {
      preventDefault?: () => void;
    },
    chatRequestOptions?: ChatRequestOptions,
  ) => void;
  className?: string;
  selectedModelId: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { width } = useWindowSize();

  useEffect(() => {
    adjustHeight();
  }, [isLoading, textareaRef.current]);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight + 2}px`;
    }
  };

  const [localStorageInput, setLocalStorageInput] = useLocalStorage(
    'input',
    '',
  );

  useEffect(() => {
    if (textareaRef.current) {
      const domValue = textareaRef.current.value;
      // Prefer DOM value over localStorage to handle hydration
      const finalValue = domValue || localStorageInput || '';
      setInput(finalValue);
    }

    adjustHeight();

    // Only run once after hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLocalStorageInput(input);
  }, [input, setLocalStorageInput]);

  const handleInput = (value: string) => {
    setInput(value);
    adjustHeight();
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadQueue, setUploadQueue] = useState<Array<string>>([]);
  const [isListening, setListening] = useState<boolean>(false);

  const allowedFileTypes = useMemo(() => {

    const fileTypeConfig: { [key: string]: string[] } = {
      image: ['image/png', 'image/jpeg', 'image/jpg'],
      pdf: ['application/pdf'],
    };

    const selectedModel = models.find(model => model.id === selectedModelId)

    let config: string[] = []
    let types = []

    if (selectedModel?.capabilities.imageInput) {
      const key = 'image'
      config = config.concat(fileTypeConfig[key])
      types.push(key + 's')
    }

    if (selectedModel?.capabilities.other.includes('PDF upload')) {
      const key = 'pdf'
      config = config.concat(fileTypeConfig[key])
      types.push(key.toUpperCase() + ':s')
    }

    const description = types.join(' and ')

    return { config, description }
  }, [selectedModelId])

  const submitForm = useCallback((chatRequestOptions?: ChatRequestOptions) => {

    // This is now done in chat in order to prevent 404
    // window.history.replaceState({}, '', `/chat/${chatId}`);

    handleSubmit(undefined, {
      experimental_attachments: attachments,
      ...chatRequestOptions
    });

    setAttachments([]);
    setLocalStorageInput('');

  }, [
    attachments,
    handleSubmit,
    setAttachments,
    setLocalStorageInput,
  ]);

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        const { url, pathname, contentType } = data;

        return {
          url,
          name: pathname,
          contentType: contentType,
        };
      }
      const { error } = await response.json();
      toast.error(error);
    } catch (error) {
      console.error("Error uploading file: ", error)
      toast.error('Failed to upload file, please try again!');
    }
  };

  const deleteFile = async (attachment: Attachment) => {
    try {
      const response = await fetch(`/api/files/upload?url=${attachment.url}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setAttachments((currentAttachments) =>
          currentAttachments.filter((a) => a.name !== attachment.name)
        );

      } else {
        const { error } = await response.json();
        toast.error(error);
      }
    } catch (error) {
      console.error(error)
      toast.error('Failed to delete file, please try again!');
    }
  };

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);

      const validFiles: File[] = files.filter(file => allowedFileTypes.config.includes(file.type));

      if (validFiles.length !== files.length) {
        toast.error('Some files were not uploaded due to unsupported file types.');
      }

      setUploadQueue(files.map((file) => file.name));

      try {
        const uploadPromises = files.map((file) => uploadFile(file));
        const uploadedAttachments = await Promise.all(uploadPromises);
        const successfullyUploadedAttachments = uploadedAttachments.filter(
          (attachment) => attachment !== undefined,
        );

        setAttachments((currentAttachments) => [
          ...currentAttachments,
          ...successfullyUploadedAttachments,
        ]);
      } catch (error) {
        console.error('Error uploading files!', error);
      } finally {
        setUploadQueue([]);
      }
    },
    [setAttachments, allowedFileTypes.config],
  );


  const onDrop = async (acceptedFiles: File[]) => {
    setUploadQueue(acceptedFiles.map((file) => file.name));

    try {
      const uploadPromises = acceptedFiles.map((file) => uploadFile(file));
      const uploadedAttachments = await Promise.all(uploadPromises);
      const successfullyUploadedAttachments = uploadedAttachments.filter(
        (attachment) => attachment !== undefined,
      );

      setAttachments((currentAttachments) => [
        ...currentAttachments,
        ...successfullyUploadedAttachments,
      ]);
    } catch (error) {
      console.error('Error uploading files!', error);
    } finally {
      setUploadQueue([]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: allowedFileTypes.config.length === 0,
    multiple: true,
    accept: allowedFileTypes.config.reduce((acc: { [key: string]: string[] }, type: string) => {
      acc[type] = []; // You might need to adjust this based on your file extensions
      return acc;
    }, {}),
  });

  const hotkeys = {
    [Hotkeys.ATTACH_FILES]: () => {
      if (allowedFileTypes.config.length === 0) return
      fileInputRef.current?.click()
      toast.info(`Attach ${allowedFileTypes.description} to the chat`)
    },
  };

  useHotkeys(hotkeys);

  // Paste files into textarea
  const handlePaste = useCallback(async (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(event.clipboardData.items);
    const files: File[] = [];

    for (const item of items) {
        if (item.kind === 'file' && allowedFileTypes.config.includes(item.type)) {
            const file = item.getAsFile();
            if (file) {
                files.push(file);
            }
        }
    }

    if (files.length > 0) {
        event.preventDefault(); // Prevent default paste behavior
        await onDrop(files);    // Reuse onDrop for consistent handling
    }
  }, [onDrop, allowedFileTypes.config]);

  const placeholder = (!isDragActive || allowedFileTypes.config.length === 0) && !isListening ? "Send a message..." : isListening ? 'Start speaking...' : `Drop ${allowedFileTypes.description} here`

  return (
    <div className="relative w-full flex flex-col">
      {messages.length === 0 &&
        attachments.length === 0 &&
        uploadQueue.length === 0 && (
          <div className="grid sm:grid-cols-2 gap-2 w-full mb-4">
            {suggestedActions.map((suggestedAction, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.05 * index }}
                key={`suggested-action-${suggestedAction.title}-${index}`}
                className={index > 1 ? 'hidden sm:block' : 'block'}
              >
                <Button
                  variant="ghost"
                  onClick={async () => {
                    window.history.replaceState({}, '', `/chat/${chatId}`);

                    append({
                      role: 'user',
                      content: suggestedAction.action,
                    });
                  }}
                  className="text-left border rounded-xl px-4 py-3.5 text-sm flex-1 gap-1 sm:flex-col w-full h-auto justify-start items-start"
                >
                  <span className="font-medium">{suggestedAction.title}</span>
                  <span className="text-muted-foreground">
                    {suggestedAction.label}
                  </span>
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      <input
        type="file"
        className="fixed -top-4 -left-4 size-0.5 opacity-0 pointer-events-none"
        ref={fileInputRef}
        disabled={allowedFileTypes.config.length === 0}
        accept={allowedFileTypes.config.join(', ')}
        multiple
        onChange={handleFileChange}
        tabIndex={-1} />

      {(attachments.length > 0 || uploadQueue.length > 0) && (
        <div className="flex flex-row overflow-x-scroll gap-3 items-end absolute w-full -top-[85px] z-[-1] bg-gradient-to-t via-background/75 from-background">
          {attachments.map((attachment, index) => (
            <PreviewAttachment
              key={index}
              attachment={attachment}
              onDelete={() => deleteFile(attachment)} // Pass the delete function
            />
          ))}

          {uploadQueue.map((filename, index) => (
            <PreviewAttachment
              key={index}
              attachment={{
                url: '',
                name: filename,
                contentType: '',
              }}
              isUploading={true}
            />
          ))}
        </div>
      )}
      <BackgroundGradient containerClassName="p-0" enabled={isListening}>
        <Textarea
          {...getRootProps()}
          placeholder={placeholder}
          ref={textareaRef}
          value={input}
          readOnly={isListening}
          onChange={(event) => handleInput(event.target.value)}
          className={cn(
            'px-4 pt-4 pb-12 min-h-[110px] max-h-[calc(75dvh)] overflow-y-auto resize-none rounded-xl text-base bg-muted',
            `rounded-xl ring-1 ring-zinc-600 ${isDragActive && allowedFileTypes.config.length !== 0 ? 'bg-muted/60 border-ring border-dashed border-2' : ''}`,
            className
          )}
          rows={1}
          autoFocus
          onPaste={handlePaste}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();

              if (isLoading) {
                toast.error('Please wait for the model to finish its response!');
              } else {
                submitForm();
              }
            }
          }}
        />
        <input {...getInputProps()} disabled={allowedFileTypes.config.length === 0} accept={allowedFileTypes.config.join(', ')} type='hidden' />
        <div className={cn('absolute bottom-2 right-2 flex flex-row-reverse gap-1', isListening && 'md:w-auto w-screen')}>
          <BetterTooltip content={isLoading ? 'Stop' : 'Send'}>
            {isLoading ? (
              <Button
                className="rounded-full bg-foreground hover:bg-foreground/75 active:bg-foreground/75 text-muted p-2 h-fit m-0.5 border border-zinc-400"
                variant="secondary"
                onClick={(event) => {
                  event.preventDefault();
                  stop();
                }}
              >
                <StopIcon size={14} />
              </Button>
            ) : (
              <Button
                className="rounded-full bg-foreground hover:bg-foreground/75 active:bg-foreground/75 text-muted p-2 h-fit m-0.5 border border-zinc-400"
                variant="secondary"
                onClick={(event) => {
                  event.preventDefault();
                  submitForm();
                }}
                disabled={input.length === 0 || uploadQueue.length > 0}
              >
                <ArrowUp size={14} className='scale-125' />
              </Button>
            )}
          </BetterTooltip>
          {allowedFileTypes.config.length !== 0 &&
            <BetterTooltip content={`Attach ${allowedFileTypes.description}`}>
              <Button
                className="rounded-full p-2 bg-background/50 h-fit m-0.5 hover:bg-background/25 border border-zinc-700"
                onClick={(event) => {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }}
                variant="outline"
                disabled={isLoading}
              >
                <PaperclipIcon size={10} />
              </Button>
            </BetterTooltip>}
          <VoiceInput
            disabled={isLoading}
            onFinish={(options) => {
              submitForm(options)
              setData((prevData) => {
                // This flags the last message (user message) as voice input in streamingData

                if (!prevData) return

                const thisData = prevData.pop()

                const newData = { isVoiceMessage: { value: true } }

                // Eg. first message
                if (!thisData || typeof thisData !== 'object') return [newData]

                return [...prevData, { ...thisData, ...newData }]

              })
            }}
            setInput={handleInput}
            setListening={setListening}
          />
        </div>

        {!isListening && <ChatToolbar selectedModelId={selectedModelId} />}
      </BackgroundGradient>
    </div>
  );
}