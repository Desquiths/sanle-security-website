interface SanleLogoProps {
  variant?: 'full' | 'mark';
  showTagline?: boolean;
  className?: string;
}

export function SanleLogo({
  variant = 'full',
  showTagline = true,
  className = '',
}: SanleLogoProps) {
  if (variant === 'mark') {
    return (
      <div
        className={`relative aspect-[176/184] overflow-hidden rounded-lg bg-[#181d23] ${className || 'h-9 w-9'}`}
      >
        <img
          src="/assets/aistudio/image_553288ca.png"
          alt="SANLE SECURITY"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute top-[-14.674%] left-[-62.5%] h-[169.565%] w-[225%] max-w-none select-none"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center ${className || 'w-[188px]'}`}>
      <div className="w-full rounded-2xl bg-[#181d23] px-3 py-2 shadow-sm dark:rounded-none dark:bg-transparent dark:p-0 dark:shadow-none">
        <img
          src="/assets/aistudio/image_553288ca.png"
          alt="SANLE SECURITY — Advance Cyber Defense"
          referrerPolicy="no-referrer"
          className="block w-full bg-[#181d23] object-contain select-none"
          draggable={false}
        />
      </div>
      {showTagline && (
        <span className="mt-1.5 whitespace-nowrap text-center text-[10px] font-semibold tracking-[0.18em] text-accent-text select-none">
          ADVANCE CYBER DEFENSE
        </span>
      )}
    </div>
  );
}
