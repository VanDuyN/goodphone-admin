import { Smartphone } from 'lucide-react';
import { useState } from 'react';
import { mediaUrl } from '@/api/media';
import { cn } from '@/lib/utils';

interface Props {
  /** The path the API gives, or a `blob:` address of a picture not sent yet. */
  path: string | null;
  alt?: string;
  className?: string;
}

/** A picture of a phone, or a quiet stand-in when there is none or it does not load. */
export function ProductImage({ path, alt = '', className }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  const classes = cn('size-10 shrink-0 rounded-sm bg-white', className);
  if (!path || failed === path) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={cn(classes, 'grid place-items-center bg-muted text-muted-foreground')}
      >
        <Smartphone className="size-1/2 max-h-10" aria-hidden />
      </span>
    );
  }
  return (
    <img
      src={mediaUrl(path)}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(path)}
      className={cn(classes, 'object-contain')}
    />
  );
}
