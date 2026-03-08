'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  children: ReactNode;
  isUser?: boolean;
  className?: string;
}

/**
 * 
 * 、
 */
export function MessageBubble({ children, isUser, className }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        'max-w-[70%] rounded-lg p-3 overflow-hidden',
        isUser
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted',
        className
      )}
    >
      <div className="whitespace-pre-wrap break-words overflow-wrap-anywhere">
        {children}
      </div>
    </div>
  );
}
