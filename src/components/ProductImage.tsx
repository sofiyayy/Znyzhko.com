import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-contain',
  fallbackClassName = 'w-8 h-8 text-brand-dark/35',
}) => {
  const [hasError, setHasError] = useState(false);

  const resolvedSrc =
    src && src.startsWith('/products/')
      ? `${import.meta.env.BASE_URL}${src.slice(1)}`
      : src;

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-1 text-center select-none bg-brand-surface/70 rounded-xl"
        aria-label={alt}
      >
        <Package className={fallbackClassName} />
        <span className="text-[10px] font-medium text-[#4E6358]/70 px-1 leading-tight">
          Без фото
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
};
