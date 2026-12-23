"use client";

import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';

/** Side panel. Radix keeps the focus inside, closes on Escape and restores the focus. */
export function Sheet({ open, onOpenChange, trigger, title, closeLabel, children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  title: string;
  closeLabel: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="ui-sheet fixed inset-y-0 left-0 z-50 flex w-[22rem] max-w-[90vw] flex-col border-r border-slate-200 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100"
        >
          <div className="flex items-center justify-between px-6 pb-2 pt-6">
            <Dialog.Title className="text-2xl font-bold">{title}</Dialog.Title>
            <Dialog.Close aria-label={closeLabel} className="flex h-11 w-11 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <X size={22} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
