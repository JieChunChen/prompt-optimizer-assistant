"use client";

import * as React from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  children: React.ReactNode;
  className?: string;
}

export function Select({ value, onChange, children, className }: SelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // 这里的 children 是 <option>，我们需要从中提取 label
  const options = React.Children.toArray(children).map((child) => {
    if (React.isValidElement<{ value: string; children: string }>(child)) {
      return {
        value: child.props.value,
        label: child.props.children,
      };
    }
    return null;
  }).filter((opt): opt is { value: string; label: string } => opt !== null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={cn("relative w-full", className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 transition-all focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 active:scale-[0.98]",
          isOpen && "border-zinc-900 ring-2 ring-zinc-900/10"
        )}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown 
          className={cn(
            "h-4 w-4 text-zinc-400 transition-transform duration-200",
            isOpen && "rotate-180 text-zinc-900"
          )} 
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-[100] mt-1.5 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-100">
          <div className="flex flex-col gap-0.5">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors",
                  option.value === value 
                    ? "bg-zinc-100 font-semibold text-zinc-900" 
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                )}
                onClick={() => {
                  onChange({ target: { value: option.value } });
                  setIsOpen(false);
                }}
              >
                {option.label}
                {option.value === value && (
                  <Check className="h-3.5 w-3.5 text-zinc-900" strokeWidth={3} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
