import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
}: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <p className={cn('text-xs font-semibold uppercase tracking-[0.22em] mb-3', light ? 'text-gold' : 'text-gold-dark')}>
        {eyebrow}
      </p>
      <h2 className={cn('font-serif text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.15]', light ? 'text-white' : 'text-forest')}>
        {title}
      </h2>
      {description && (
        <p className={cn('mt-4 text-sm sm:text-base leading-relaxed', light ? 'text-ivory/95' : 'text-muted')}>
          {description}
        </p>
      )}
    </div>
  );
}
