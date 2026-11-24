import { GitPullRequest } from 'lucide-react';

interface Release {
  tag: string;
  url: string;
  publishedAt: string | null;
  isLatest: boolean;
  description: string;
}

interface ReleaseCardProps {
  release: Release;
}

export default function ReleaseCard({ release }: ReleaseCardProps) {
  // The scraper stores ISO timestamps; show the date part only.
  const publishedDate = release.publishedAt ? release.publishedAt.slice(0, 10) : null;

  return (
    <a
      href={release.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="pixel-card block"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-foreground font-mono">Omarchy {release.tag}</span>
          {release.isLatest && (
            <span className="px-1.5 py-0.5 text-xs font-mono bg-green/20 text-green border border-green/30 rounded">
              Latest
            </span>
          )}
        </div>
        <GitPullRequest size={16} className="text-blue flex-shrink-0" />
      </div>

      {release.description && (
        <p className="text-sm text-foreground/80 mt-3 leading-relaxed line-clamp-2">
          {release.description}
        </p>
      )}

      {publishedDate && (
        <p className="text-xs text-foreground/60 font-mono mt-3">
          <time dateTime={release.publishedAt ?? undefined}>{publishedDate}</time>
        </p>
      )}
    </a>
  );
}
