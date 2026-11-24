import { Smartphone } from 'lucide-react';
import { getImageUrl, getImageSrcSet } from './imageUrl';
import { tagLabelsFor } from './featured';

interface CardProps {
  title: string;
  description?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  author?: string;
  link?: string;
  screenshot?: string;
  screenshotAspect?: 'wide' | 'square';
  device?: string;
  children?: React.ReactNode;
}

export default function Card({ 
  title, 
  description, 
  category, 
  tags, 
  featured,
  author, 
  link, 
  screenshot,
  screenshotAspect = 'wide',
  device,
  children 
}: CardProps) {
  // The `#featured` badge is derived from the field, never from a tag.
  const tagLabels = tagLabelsFor(tags, featured ?? false);
  const CardWrapper = link ? 'a' : 'div';
  const cardProps = link 
    ? { href: link, target: '_blank', rel: 'noopener noreferrer nofollow' }
    : {};

  const cardClasses = screenshot 
    ? "pixel-card block overflow-hidden p-0" 
    : "pixel-card block";
  const imageSrc = screenshot ? getImageUrl(screenshot, 800) : undefined;
  const imageSrcSet = screenshot ? getImageSrcSet(screenshot) : undefined;

  return (
    <CardWrapper {...cardProps} className={cardClasses}>
      {/* Screenshot at the top - full width, no padding */}
      {screenshot && (
        <div className={`w-full bg-secondary/50 border-b border-secondary relative overflow-hidden ${
          screenshotAspect === 'square' ? 'aspect-[1/1]' : 'h-64'
        }`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- screenshots are responsive WebP files served through the Photon CDN with srcset */}
          <img
            src={imageSrc}
            srcSet={imageSrcSet}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            alt={`${title} screenshot`}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      
      {/* Content area with conditional padding */}
      <div className={screenshot ? "p-5" : ""}>
        <div className="mb-2">
          {category && (
            <span className="text-xs font-mono text-green bg-green/10 px-2 py-1 rounded">
              {category}
            </span>
          )}
        </div>
        
        <h3 className="text-lg font-bold mb-2 text-foreground">{title}</h3>
        
        {description && (
          <p className="text-sm text-foreground/80 mb-3 leading-relaxed">{description}</p>
        )}
        
        {author && (
          <p className={`text-xs text-blue font-mono ${device || (tags && tags.length > 0) || children ? 'mb-2' : 'mb-0'}`}>by {author}</p>
        )}
        
        {device && (
          <p className={`text-xs text-foreground/70 font-mono flex items-center gap-1 ${(tags && tags.length > 0) || children ? 'mb-2' : 'mb-0'}`}>
            <Smartphone size={14} /> 
            {device}
          </p>
        )}
        
        {tagLabels.length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-3 ${children ? 'mb-2' : 'mb-0'}`}>
            {tagLabels.map((tag, index) => (
              <span 
                key={index}
                className="text-xs font-mono text-blue bg-blue/20 border border-blue/30 px-2 py-1 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
        
        {children}
      </div>
    </CardWrapper>
  );
}
