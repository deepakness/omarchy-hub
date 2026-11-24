import Link from 'next/link';

interface BreadcrumbProps {
  items: Array<{
    label: string;
    href?: string;
  }>;
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-mono mb-6">
      {items.map((item, index) => {
        const isCurrent = index === items.length - 1;
        return (
          <div key={`${item.label}-${index}`} className="flex items-center gap-2">
            {item.href ? (
              <Link
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                className="text-blue hover:text-accent transition-colors hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isCurrent ? 'page' : undefined}
                className="text-foreground"
              >
                {item.label}
              </span>
            )}
            {!isCurrent && (
              <span aria-hidden="true" className="text-foreground/40">›</span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
