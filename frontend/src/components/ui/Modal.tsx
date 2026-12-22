import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Replaces the default scroll-body classes (max height, padding, overflow). */
  bodyClassName?: string;
}

/**
 * Accessible modal built on native <dialog>: focus trapping, Esc to close and
 * top-layer rendering come from the platform. Backdrop click closes too.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  bodyClassName,
}: ModalProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const openRef = React.useRef(open);
  openRef.current = open;
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
      document.body.style.overflow = '';
    }
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        // Ignore the close event fired by our own dialog.close() effect when
        // the parent already flipped `open` to false. Otherwise a reopen
        // right after closing could be dismissed by that stale event.
        if (openRef.current) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        'm-auto w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl shadow-black/50',
        SIZE_CLASSES[size],
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2 id={titleId} className="font-display text-base font-semibold leading-snug">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-muted">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-[background-color,color] duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div
        className={
          bodyClassName ??
          'max-h-[min(70vh,640px)] overflow-y-auto overscroll-contain px-5 py-5'
        }
      >
        {children}
      </div>

      {footer && (
        <div className="flex items-center justify-end gap-3 border-t border-border bg-surface-2/40 px-5 py-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}
