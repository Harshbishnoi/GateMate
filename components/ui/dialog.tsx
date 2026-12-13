"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function FormDialog({ title, open, onClose, children }: {
  title: string; open: boolean; onClose: () => void; children: React.ReactNode;
}) {
  return <Dialog.Root open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="dialog-content">
        <Dialog.Title className="dialog-title">{title}</Dialog.Title>
        <Dialog.Description className="sr-only">Enter the details and save your changes.</Dialog.Description>
        <Dialog.Close className="icon-button dialog-close" aria-label="Close"><X size={18} /></Dialog.Close>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
