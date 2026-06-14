import React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ArrowUp, Paperclip, Mic, StopCircle, X } from "lucide-react";
import { motion } from "framer-motion";

const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex w-full rounded-md border-none bg-transparent px-3 py-2.5 text-base text-gray-100 placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 min-h-[44px] resize-none",
      className
    )}
    ref={ref}
    rows={1}
    {...props}
  />
));
Textarea.displayName = "Textarea";

const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border border-white/10 bg-black/90 px-3 py-1.5 text-sm text-white shadow-md animate-in fade-in-0 zoom-in-95",
      className
    )}
    {...props}
  />
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

interface PromptInputContextType {
  isLoading: boolean;
  value: string;
  setValue: (value: string) => void;
  maxHeight: number | string;
  onSubmit?: () => void;
  disabled?: boolean;
}
const PromptInputContext = React.createContext<PromptInputContextType>({
  isLoading: false,
  value: "",
  setValue: () => {},
  maxHeight: 240,
  onSubmit: undefined,
  disabled: false,
});
function usePromptInput() {
  return React.useContext(PromptInputContext);
}

interface PromptInputProps {
  isLoading?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  maxHeight?: number | string;
  onSubmit?: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}
const PromptInput = React.forwardRef<HTMLDivElement, PromptInputProps>(
  ({ className, isLoading = false, maxHeight = 240, value, onValueChange, onSubmit, children, disabled = false, onDragOver, onDragLeave, onDrop }, ref) => {
    const [internalValue, setInternalValue] = React.useState(value || "");
    const handleChange = (newValue: string) => {
      setInternalValue(newValue);
      onValueChange?.(newValue);
    };
    return (
      <TooltipProvider>
        <PromptInputContext.Provider value={{ isLoading, value: value ?? internalValue, setValue: onValueChange ?? handleChange, maxHeight, onSubmit, disabled }}>
          <div
            ref={ref}
            className={cn("rounded-2xl border border-white/10 bg-white/5 p-2 shadow-lg transition-all duration-300", className)}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            {children}
          </div>
        </PromptInputContext.Provider>
      </TooltipProvider>
    );
  }
);
PromptInput.displayName = "PromptInput";

interface PromptInputTextareaProps {
  disableAutosize?: boolean;
  placeholder?: string;
}
const PromptInputTextarea: React.FC<PromptInputTextareaProps & React.ComponentProps<typeof Textarea>> = ({
  className, onKeyDown, disableAutosize = false, placeholder, ...props
}) => {
  const { value, setValue, maxHeight, onSubmit, disabled } = usePromptInput();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (disableAutosize || !textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height =
      typeof maxHeight === "number"
        ? `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`
        : `min(${textareaRef.current.scrollHeight}px, ${maxHeight})`;
  }, [value, maxHeight, disableAutosize]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
    onKeyDown?.(e);
  };

  return (
    <Textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      className={cn("text-sm", className)}
      disabled={disabled}
      placeholder={placeholder}
      {...props}
    />
  );
};

const PromptInputActions: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
  <div className={cn("flex items-center gap-2", className)} {...props}>
    {children}
  </div>
);

interface PromptInputActionProps extends React.ComponentProps<typeof Tooltip> {
  tooltip: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}
const PromptInputAction: React.FC<PromptInputActionProps> = ({ tooltip, children, side = "top", ...props }) => {
  const { disabled } = usePromptInput();
  return (
    <Tooltip {...props}>
      <TooltipTrigger asChild disabled={disabled}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side}>{tooltip}</TooltipContent>
    </Tooltip>
  );
};

interface VoiceRecorderProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: (duration: number) => void;
}
const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ isRecording, onStartRecording, onStopRecording }) => {
  const [time, setTime] = React.useState(0);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    if (isRecording) {
      onStartRecording();
      timerRef.current = setInterval(() => setTime((t) => t + 1), 1000);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      if (time > 0) onStopRecording(time);
      setTime(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording]);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  if (!isRecording) return null;
  return (
    <div className="flex flex-col items-center justify-center w-full py-3 gap-2">
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
        <span className="font-mono text-sm text-white/80">{formatTime(time)}</span>
      </div>
      <div className="w-full h-8 flex items-center justify-center gap-0.5 px-4">
        {[...Array(28)].map((_, i) => (
          <div key={i} className="w-0.5 rounded-full bg-white/40 animate-pulse"
            style={{ height: `${Math.max(20, Math.random() * 100)}%`, animationDelay: `${i * 0.05}s`, animationDuration: `${0.5 + Math.random() * 0.5}s` }} />
        ))}
      </div>
    </div>
  );
};

export interface FeedbackPromptBoxProps {
  onSend?: (message: string, imageUrl?: string) => void | Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}

export const FeedbackPromptBox = React.forwardRef<HTMLDivElement, FeedbackPromptBoxProps>((props, ref) => {
  const { onSend = () => {}, isLoading = false, placeholder = "Tulis pesanmu ke admin...", className } = props;
  const [input, setInput] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [filePreview, setFilePreview] = React.useState<string | null>(null);
  const [isRecording, setIsRecording] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const uploadInputRef = React.useRef<HTMLInputElement>(null);

  const processFile = (f: File) => {
    if (!f.type.startsWith("image/")) return;
    if (f.size > 10 * 1024 * 1024) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setFilePreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    if (files[0]) processFile(files[0]);
  }, []);

  const handlePaste = React.useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        const f = items[i].getAsFile();
        if (f) { e.preventDefault(); processFile(f); break; }
      }
    }
  }, []);

  React.useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [handlePaste]);

  const uploadImage = async (f: File): Promise<string | undefined> => {
    try {
      setUploading(true);
      const reqRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: f.type, fileExtension: f.name.split(".").pop() }),
      });
      if (!reqRes.ok) return undefined;
      const { uploadUrl, fileUrl } = await reqRes.json();
      await fetch(uploadUrl, { method: "PUT", body: f, headers: { "Content-Type": f.type } });
      return fileUrl;
    } catch {
      return undefined;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!input.trim() && !file) return;
    let imageUrl: string | undefined;
    if (file) imageUrl = await uploadImage(file);
    await onSend(input.trim(), imageUrl);
    setInput("");
    setFile(null);
    setFilePreview(null);
    setIsRecording(false);
  };

  const hasContent = input.trim() !== "" || !!file;
  const busy = isLoading || uploading;

  return (
    <PromptInput
      value={input}
      onValueChange={setInput}
      isLoading={busy}
      onSubmit={handleSubmit}
      className={cn("w-full", className)}
      ref={ref}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDrop={handleDrop}
      disabled={busy || isRecording}
    >
      {filePreview && (
        <div className="flex gap-2 pb-2">
          <div className="relative group w-16 h-16 rounded-xl overflow-hidden">
            <img src={filePreview} alt="preview" className="w-full h-full object-cover" />
            <button onClick={() => { setFile(null); setFilePreview(null); }}
              className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5">
              <X className="h-3 w-3 text-white" />
            </button>
          </div>
        </div>
      )}

      {isRecording ? (
        <VoiceRecorder
          isRecording={isRecording}
          onStartRecording={() => {}}
          onStopRecording={(dur) => {
            setIsRecording(false);
            if (dur > 0) setInput((prev) => prev + (prev ? " " : "") + `[voice: ${dur}s]`);
          }}
        />
      ) : (
        <PromptInputTextarea placeholder={placeholder} className="text-sm text-white/90 placeholder:text-white/30" />
      )}

      <PromptInputActions className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-1">
          <PromptInputAction tooltip="Upload foto">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => uploadInputRef.current?.click()}
              className="flex h-8 w-8 text-white/30 cursor-pointer items-center justify-center rounded-full hover:bg-white/10 hover:text-white/60 transition-colors"
              disabled={busy}
            >
              <Paperclip className="h-4 w-4" />
              <input ref={uploadInputRef} type="file" className="hidden" accept="image/*,video/*"
                onChange={(e) => { if (e.target.files?.[0]) processFile(e.target.files[0]); if (e.target) e.target.value = ""; }} />
            </motion.button>
          </PromptInputAction>
        </div>

        <PromptInputAction tooltip={isRecording ? "Stop rekam" : hasContent ? "Kirim" : "Voice note"}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center transition-all duration-200 font-medium",
              isRecording ? "bg-red-500/20 hover:bg-red-500/30 text-red-400"
                : hasContent ? "bg-white hover:bg-white/90 text-black"
                : "bg-white/10 hover:bg-white/15 text-white/40"
            )}
            onClick={() => {
              if (isRecording) setIsRecording(false);
              else if (hasContent) handleSubmit();
              else setIsRecording(true);
            }}
            disabled={busy}
          >
            {isRecording ? <StopCircle className="h-4 w-4" />
              : hasContent ? <ArrowUp className="h-4 w-4" />
              : <Mic className="h-4 w-4" />}
          </motion.button>
        </PromptInputAction>
      </PromptInputActions>
    </PromptInput>
  );
});
FeedbackPromptBox.displayName = "FeedbackPromptBox";
