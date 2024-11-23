import { toast } from 'sonner';
import { useCopyToClipboard } from 'usehooks-ts';
import { Button } from './ui/button';
import { Check, Copy, CopyCheck } from 'lucide-react';
import { ComponentProps, useState } from 'react';


type Props = ComponentProps<typeof Button> & {
    content: string
};

export function CopyButton({
    content,
    ...props
}: Props) {

    const [_, copyToClipboard] = useCopyToClipboard();
    const [isCopied, setCopied] = useState(false)

    return (
        <Button
            className='size-8 text-muted-foreground !pointer-events-auto'
            {...props}
            variant="outline"
            size={'icon'}
            onClick={async () => {
                await copyToClipboard(content);
                toast.success('Copied to clipboard!');
                setCopied(true)
                setTimeout(() => {
                    setCopied(false)
                }, 3000)
            }}
        >
            {isCopied ? <Check /> : <Copy />}
        </Button>
    );
}
