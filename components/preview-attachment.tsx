import type { Attachment } from 'ai';

import { LoaderIcon } from './icons';
import { File, FileText, X } from 'lucide-react';
import { Button } from './ui/button';

export const PreviewAttachment = ({
  attachment,
  isUploading = false,
  onDelete,
}: {
  attachment: Attachment;
  isUploading?: boolean;
  onDelete?: (attachment: Attachment) => Promise<void>
}) => {
  const { name, url, contentType } = attachment;

  return (
    <div className="flex flex-col gap-2 relative p-2">
      {!isUploading && <Button onClick={() => onDelete && onDelete(attachment)} className='absolute right-0 top-0 z-10 rounded-full size-8' variant={'secondary'} size={'icon'}>
        <X/>
      </Button>}
      <div className="w-20 aspect-video bg-muted rounded-md relative flex flex-col items-center justify-center">
        {contentType ? (
          contentType.startsWith('image') ? (
            // NOTE: it is recommended to use next/image for images
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={url}
              src={url}
              alt={name ?? 'An image attachment'}
              className="rounded-md size-full object-cover"
            />
          ) : contentType.startsWith('application') ? (
            <FileText color='red'/>
          )
          : (
            <File/>
          )
        ) : (
          <div className="" />
        )}

        {isUploading && (
          <div className="animate-spin absolute text-zinc-500">
            <LoaderIcon />
          </div>
        )}
      </div>
      <div className="text-xs text-zinc-500 max-w-16 truncate">{name}</div>
    </div>
  );
};
