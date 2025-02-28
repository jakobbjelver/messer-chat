'use client';

import type {
  Attachment,
  ChatRequestOptions,
  CreateMessage,
  Message,
} from 'ai';
import cx from 'classnames';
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
import { ArrowUp, BoltIcon, ChevronLeft, ChevronRight, CoinsIcon, GlobeIcon, LightbulbIcon, Paperclip, WrenchIcon, ZapIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { models } from '@/lib/ai/models';
import { BetterTooltip } from './ui/tooltip';
import { Hotkeys } from '@/lib/config/hotkeys-config';
import useHotkeys from '@/hooks/use-hotkeys';
import { Toggle } from './ui/toggle';
import { ChatTool, ChatToolTypes } from '@/types';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';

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
  setMessages,
  append,
  handleSubmit,
  className,
  selectedModelId,
  selectedChatTools,
}: {
  chatId: string;
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  stop: () => void;
  attachments: Array<Attachment>;
  setAttachments: Dispatch<SetStateAction<Array<Attachment>>>;
  messages: Array<Message>;
  setMessages: Dispatch<SetStateAction<Array<Message>>>;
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
  selectedChatTools: ChatTool[]
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { width } = useWindowSize();

  useEffect(() => {
    if (textareaRef.current) {
      adjustHeight();
    }
  }, [isLoading]);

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
      adjustHeight();
    }
    // Only run once after hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLocalStorageInput(input);
  }, [input, setLocalStorageInput]);

  const handleInput = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.target.value);
    adjustHeight();
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadQueue, setUploadQueue] = useState<Array<string>>([]);

  const allowedFileTypes = useMemo(() => {

    const fileTypeConfig: { [key: string]: string[] } = {
      image: ['image/png', 'image/jpeg', 'image/jpg'],
      pdf: ['application/pdf'],
    };

    const selectedModel = models.find(model => model.id === selectedModelId)
    console.log("selected model: ", selectedModel)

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

  const submitForm = useCallback(() => {

    // This is now done in chat in order to prevent 404
    // window.history.replaceState({}, '', `/chat/${chatId}`);

    handleSubmit(undefined, {
      experimental_attachments: attachments,
    });

    setAttachments([]);
    setLocalStorageInput('');

    if (width && width > 768) {
      textareaRef.current?.focus();
    }
  }, [
    attachments,
    handleSubmit,
    setAttachments,
    setLocalStorageInput,
    width,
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
      console.log("Error uploading file: ", error)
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

  console.log("allowedFileTypes", allowedFileTypes)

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

      <Textarea
        {...getRootProps()}
        ref={textareaRef}
        placeholder={!isDragActive || allowedFileTypes.config.length === 0 ? "Send a message..." : `Drop ${allowedFileTypes.description} here`}
        value={input}
        onChange={handleInput}
        className={cx(
          'px-4 pt-4 pb-12 min-h-[110px] max-h-[calc(75dvh)] overflow-y-auto resize-none rounded-xl text-base bg-muted',
          `rounded-xl ring-1 ring-zinc-600 ${isDragActive && allowedFileTypes.config.length !== 0 ? 'bg-muted/60 border-ring border-dashed border-2' : ''}`,
          className,
        )}
        rows={1}
        autoFocus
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

      {isLoading ? (
        <Button
          className="rounded-full bg-foreground hover:bg-foreground/75 active:bg-foreground/75 text-muted p-2 h-fit absolute bottom-2 right-2 m-0.5 border border-zinc-400"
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
          className="rounded-full bg-foreground hover:bg-foreground/75 active:bg-foreground/75 text-muted p-2 h-fit absolute bottom-2 right-2 m-0.5 border border-zinc-400"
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

      {allowedFileTypes.config.length !== 0 &&
        <BetterTooltip content={`Attach ${allowedFileTypes.description}`}>
          <Button
            className="rounded-full p-2 bg-background/50 h-fit absolute bottom-2 right-12 m-0.5 hover:bg-background/25 border border-zinc-700"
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
      <ChatToolbar selectedChatTools={selectedChatTools} selectedModelId={selectedModelId} />
    </div>
  );
}

export function ChatToolbar({
  selectedChatTools,
  selectedModelId,
}: {
  selectedChatTools: ChatTool[],
  selectedModelId: string
}) {

  const [isExpanded, setExpanded] = useState(false)
  const [chatTools, setChatTools] = useLocalStorage<ChatTool[]>('chat-tools', []); // Use useLocalStorage

  const [canUseSearch, canUseTurbo, canUsePrice, canUseEffort] = useMemo(() => {
    const selectedModel = models.find(model => model.id === selectedModelId)

    const canUseSearch = selectedModel?.capabilities.other.includes(ChatToolTypes.WEB_SEARCH)
    const canUseTurbo = selectedModel?.stats.isOpenRouter
    const canUsePrice = selectedModel?.stats.isOpenRouter
    const canUseEffort = selectedModel?.capabilities.other.includes(ChatToolTypes.EFFORT)

    return [canUseSearch, canUseTurbo, canUsePrice, canUseEffort]
  }, [selectedModelId])

  const handleActiveChatToolChange = (isActive: boolean, tool: ChatTool) => {
    setChatTools((prev) => {
      const updatedTools = isActive
        ? [...prev, tool]
        : prev.filter((t) => t !== tool);

      return updatedTools;
    });
  };

  const handleValueChatToolChange = (tool: ChatTool) => {
    setChatTools((prev) => {
      // 1. Get the *type* of the incoming tool.  We assume the tool
      //    is an object with a *single* key (e.g., { [ChatToolTypes.EFFORT]: 'high' }).
      const toolType = Object.keys(tool)[0] as ChatToolTypes;

      // 2. Check if a tool of the same type already exists.
      const existingToolIndex = prev.findIndex(
        (existingTool) =>
          typeof existingTool === 'object' &&
          Object.keys(existingTool)[0] === toolType
      );

      // 3. Create a copy of the previous tools array.  We *must* create a new
      //    array for React to detect the state change.
      const updatedTools = [...prev];

      // 4. If the tool exists, replace it.  Otherwise, add it.
      if (existingToolIndex !== -1) {
        // Replace the existing tool at the found index.
        updatedTools[existingToolIndex] = tool;
      } else {
        // Add the new tool to the end of the array.
        updatedTools.push(tool);
      }

      return updatedTools;
    });
  };

  const { width: windowWidth } = useWindowSize();

  const isMobile = windowWidth < 768

  const effortValue = chatTools.find(
    tool => typeof tool === 'object' && tool[ChatToolTypes.EFFORT]
  ) as Record<ChatToolTypes, string> | undefined;

  if (!canUsePrice && !canUseSearch && !canUseTurbo && !canUseEffort) return null

  return (
    <div className='absolute left-2 bottom-2 grid grid-flow-col gap-1.5 overflow-auto'>
      <div className='bg-gradient-to-r from-muted via-muted z-[10] '>
        <Toggle
          size={'sm'}
          className='min-w-0 m-0.5 size-8 rounded-full !bg-muted-foreground/20 ring-1 ring-muted-foreground/50'
          pressed={isExpanded}
          onPressedChange={(pressed) => setExpanded(pressed)}>
          {!isExpanded ? <ChevronRight size={18} className='scale-110' /> : <ChevronLeft size={18} className='scale-110' />}
        </Toggle>
      </div>
      {canUseSearch &&
        <Toggle
          variant="outline"
          className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
            chatTools.includes(ChatToolTypes.WEB_SEARCH) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
            isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
            isMobile && 'w-8')}
          pressed={chatTools.includes(ChatToolTypes.WEB_SEARCH)}
          onPressedChange={(pressed) => {
            handleActiveChatToolChange(pressed, ChatToolTypes.WEB_SEARCH)
          }}>
          <GlobeIcon size={18} />
          {!isMobile && 'Search'}
        </Toggle>
      }
      <ToggleGroup
        type="single"
        onValueChange={(values) => {
          handleActiveChatToolChange(values.includes(ChatToolTypes.PRICE), ChatToolTypes.PRICE)
          handleActiveChatToolChange(values.includes(ChatToolTypes.TURBO), ChatToolTypes.TURBO)
        }}>
        {canUseTurbo &&
          <ToggleGroupItem
            variant="outline"
            className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
              chatTools.includes(ChatToolTypes.TURBO) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
              isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
              isMobile && 'w-8')}
            value={ChatToolTypes.TURBO}
          >
            <ZapIcon size={18} />
            {!isMobile && 'Turbo'}
          </ToggleGroupItem>
        }
        {canUsePrice &&
          <ToggleGroupItem
            variant="outline"
            className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
              chatTools.includes(ChatToolTypes.PRICE) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
              isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
              isMobile && 'w-8')}
            value={ChatToolTypes.PRICE}
          >
            <CoinsIcon size={18} />
            {!isMobile && 'Price'}
          </ToggleGroupItem>
        }
      </ToggleGroup>
      {canUseEffort &&

        <DropdownMenu >
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn('p-2.5 h-8 min-w-0 gap-1.5 m-0.5 rounded-full bg-transparent ring-1 ring-foreground/50 text-foreground/75 hover:ring-foreground/75 transition-all duration-200',
                (effortValue?.[ChatToolTypes.EFFORT] !== 'mid' && !!effortValue?.[ChatToolTypes.EFFORT]) && 'ring-1 ring-foreground hover:ring-foreground !text-foreground hover:text-foreground brightness-110 hover:brightness-125',
                isExpanded ? 'translate-x-0' : '-translate-x-[450px] static',
                isMobile && 'w-8')}
            >
              <LightbulbIcon size={18} />
              {!isMobile && 'Effort'}
              {!isMobile && <span className="text-[0.65rem] font-mono font-bold  bg-card/70 rounded-lg px-1.5 py-0">
                {(effortValue?.[ChatToolTypes.EFFORT] || 'mid').toUpperCase()}
              </span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-fit">
            <DropdownMenuRadioGroup
              value={effortValue?.[ChatToolTypes.EFFORT] || 'mid'}
              onValueChange={(value) => {
                handleValueChatToolChange({ [ChatToolTypes.EFFORT]: value });
              }}>
              <DropdownMenuRadioItem value="high">High</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="mid">Mid</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="low">Low</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    </div>
  );
}

