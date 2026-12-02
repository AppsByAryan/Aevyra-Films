import { siteContent } from '../data/siteContent';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const iconClass = size === 'sm' ? 'h-5 w-6' : 'h-6 w-7';
  const textClass =
    size === 'sm'
      ? 'font-serif text-base tracking-[0.2em]'
      : 'font-serif text-base tracking-[0.16em] lg:text-xl lg:tracking-[0.24em]';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 36 26"
        fill="none"
        aria-hidden="true"
        className={`${iconClass} shrink-0`}
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="24"
          rx="1.5"
          stroke="#B99A62"
          strokeWidth="1.4"
        />
        <path
          d="M12.5 20L18 7.5L23.5 20"
          stroke="#F2EEE6"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M14.7 16.2H21.3"
          stroke="#B99A62"
          strokeWidth="1.3"
          strokeLinecap="square"
        />
      </svg>
      <span className={`${textClass} font-medium text-[#F2EEE6] leading-none`}>
        {siteContent.brand.wordmark}
      </span>
    </span>
  );
}
