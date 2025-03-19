import type { Attachment } from 'ai';

import { LoaderIcon } from './icons';
import { File, FileText, ImageIcon, X } from 'lucide-react';
import { Button } from './ui/button';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export const PreviewAttachment = ({
  attachment,
  isUploading = false,
  inMessage = false,
  onDelete,
}: {
  attachment: Attachment;
  isUploading?: boolean;
  inMessage?: boolean;
  onDelete?: () => Promise<void>
}) => {
  const { name, url, contentType } = attachment;

  return (
    <div className={cn("flex flex-col gap-1 relative pr-2", !inMessage && 'py-2')}>
      {!isUploading && !inMessage && <Button
        onClick={(event) => {
          event.preventDefault(); // Prevent form submission
          onDelete?.();
        }}
        className='absolute right-0 top-0 z-10 rounded-full size-8'
        variant={'outline'}
        size={'icon'}>
        <X />
      </Button>}
      <div className="w-20 aspect-video bg-muted rounded-md relative flex flex-col items-center justify-center">
        {contentType ? (
          contentType.startsWith('image') ? (
            url ? (
              <Image
                key={url}
                width={50}
                height={27}
                src={url}
                alt={name ?? 'An image attachment'}
                className="rounded-md size-full object-cover"
              />
            ) : <ImageIcon className='text-blue-500 ' />
          ) : contentType.startsWith('application') ? (
            <FileText className='text-red-500 ' />
          )
            : (
              <File />
            )
        ) : (
          <div className="" />
        )}

        {isUploading && (
          <div className="animate-spin absolute text-muted-foreground">
            <LoaderIcon />
          </div>
        )}
      </div>
      <div className={cn("text-xs max-w-20 truncate", inMessage ? 'text-foreground' : 'text-muted-foreground')}>{name}</div>
    </div>
  );
};
