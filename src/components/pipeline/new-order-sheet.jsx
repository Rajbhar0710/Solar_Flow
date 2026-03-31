"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function NewOrderSheet({ children, onOpenChange, onOpen }) {
  const [open, setOpen] = useState(false);

  const handleOpenChange = (newOpen) => {
    setOpen(newOpen);
    onOpenChange?.(newOpen);
    onOpen?.(newOpen);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        <div className="flex flex-col h-full">
          <SheetHeader className="p-6 pb-3 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <SheetTitle>
                New Order
              </SheetTitle>
            </div>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-6">
            <p className="text-gray-500">Order creation is currently disabled.</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}