import { ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import { Button } from './ui/button';

interface Props {
  label: string;
  accept: string;
  onFile: (file: File) => void;
  pending?: boolean;
  disabled?: boolean;
}

/** A button that asks for one file. */
export function FileButton({ label, accept, onFile, pending = false, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        variant="outline"
        pending={pending}
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {!pending && <ImagePlus aria-hidden />}
        {label}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        aria-label={label}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Choosing the same file again must count as a choice.
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
