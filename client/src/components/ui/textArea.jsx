import * as React from "react";
import { cn } from "@/lib/utils";

const TextArea = React.forwardRef(({ 
  className, 
  value,
  onChange,
  onKeyDown,
  placeholder,
  disabled,
  required,
  rows = 3,
  maxRows = 5,
  autoResize = true,
  error,
  ...props 
}, ref) => {
  const textareaRef = React.useRef(null);
  
  React.useImperativeHandle(ref, () => textareaRef.current);

  const handleAutoResize = React.useCallback(() => {
    if (autoResize && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      
      const lineHeight = parseInt(getComputedStyle(textareaRef.current).lineHeight);
      const maxHeight = lineHeight * maxRows;
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [autoResize, maxRows]);

  const handleChange = (e) => {
    if (onChange) {
      onChange(e);
    }
    handleAutoResize();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
    }
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  React.useEffect(() => {
    handleAutoResize();
  }, [value, handleAutoResize]);

  return (
    <textarea
      ref={textareaRef}
      className={cn(
        "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
        "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        error && "border-red-500 focus-visible:ring-red-500",
        className
      )}
      rows={rows}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      {...props}
    />
  );
});

TextArea.displayName = "TextArea";

export default TextArea;