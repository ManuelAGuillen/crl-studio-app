'use client';

import { useState } from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CopyButtonProps extends ButtonProps {
  textToCopy: string;
}

export function CopyButton({ textToCopy, className, ...props }: CopyButtonProps) {
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        setHasCopied(true);
        toast({
          title: 'Copied to clipboard!',
          description: 'You can now paste the commands into your AI assistant.',
        });
        setTimeout(() => setHasCopied(false), 2500);
      })
      .catch((err) => {
        console.error('Failed to copy text: ', err);
        toast({
          variant: 'destructive',
          title: 'Failed to copy',
          description: 'Could not copy text to clipboard.',
        });
      });
  };

  return (
    <Button
      onClick={copyToClipboard}
      className={cn(className)}
      disabled={hasCopied || props.disabled}
      {...props}
    >
      {hasCopied ? (
        <Check className="mr-2 h-4 w-4" />
      ) : (
        <Copy className="mr-2 h-4 w-4" />
      )}
      {hasCopied ? 'Copied!' : 'Copy to Clipboard'}
    </Button>
  );
}
