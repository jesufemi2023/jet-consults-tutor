import React from 'react';

interface SectionHeaderProps {
  kicker?: string;
  title: React.ReactNode;
  description?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
  className?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  kicker,
  title,
  description,
  align = 'left',
  as = 'h2',
  className = '',
}) => {
  const HeadingTag = as;
  const alignmentClasses = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-3xl ${alignmentClasses} ${className}`}>
      {kicker && (
        <p className="text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-indigo-700 mb-3">
          {kicker}
        </p>
      )}
      <HeadingTag
        className={
          as === 'h1'
            ? 'text-[clamp(2.125rem,3.6vw,3.25rem)] font-extrabold text-slate-900 leading-[1.12] tracking-tight text-balance'
            : 'text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance'
        }
      >
        {title}
      </HeadingTag>
      {description && (
        <p className="mt-4 text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
