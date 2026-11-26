import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page Not Found',
};

export default function NotFound() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-20">
      <div className="pixel-card text-center">
        <h1 className="text-3xl font-bold text-green font-mono mb-4">404 — Page not found</h1>
        <p className="text-foreground/80 mb-8">
          That page does not exist. Browse one of the collections instead.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="pixel-button">Home</Link>
          <Link href="/setups" className="pixel-button">Setups</Link>
          <Link href="/themes" className="pixel-button">Themes</Link>
          <Link href="/plugins" className="pixel-button">Plugins</Link>
          <Link href="/resources" className="pixel-button">Resources</Link>
        </div>
      </div>
    </div>
  );
}
