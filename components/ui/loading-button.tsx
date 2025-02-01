import * as React from 'react';
import { cn } from '@/lib/utils';
import { Button, ButtonProps, buttonVariants } from './button';
import { LoaderIcon } from '../icons';

interface LoadingButtonProps extends ButtonProps {
  loading: boolean;
}

const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  ({ loading = false, children, className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        className={cn('relative', className)}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading && (
          <span className="absolute left-1/2 -translate-x-1/2 flex items-center">
            <span  className="animate-spin">
            <LoaderIcon size={18} />
            </span>
          </span>
        )}
        <span className={cn(loading && 'opacity-0', 'inline-flex items-center gap-2')}>{children}</span>
      </Button>
    );
  }
);

LoadingButton.displayName = 'LoadingButton';

export { LoadingButton };
