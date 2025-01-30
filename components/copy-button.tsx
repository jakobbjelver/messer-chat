import { toast } from 'sonner';
import { useCopyToClipboard } from 'usehooks-ts';
import { Button } from './ui/button';
import { Check, Clipboard, Copy, CopyCheck } from 'lucide-react';
import { ComponentProps, ReactNode, useState } from 'react';
import { BetterTooltip } from './ui/tooltip';


type Props = ComponentProps<typeof Button> & {
    content: string
    children?: ReactNode
    message?: string
    hint?: string
};

export function CopyButton({
    content,
    message,
    hint,
    children,
    ...props
}: Props) {

    const [_, copyToClipboard] = useCopyToClipboard();
    const [isCopied, setCopied] = useState(false)

    return (
        <BetterTooltip content={hint || 'Copy'} side='top' className='font-sans'>
            <Button
                className='size-8 text-muted-foreground !pointer-events-auto'
                {...props}
                variant="outline"
                size={'icon'}
                onClick={async () => {
                    await copyToClipboard(content);
                    toast.success(message || 'Copied to clipboard');
                    setCopied(true)
                    setTimeout(() => {
                        setCopied(false)
                    }, 3000)
                }}
            >
                {isCopied ? <Check /> : children || <Copy />}
            </Button>
        </BetterTooltip>
    );
}
