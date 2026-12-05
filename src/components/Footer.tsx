import {usePortfolioContent} from '../context/PortfolioContext';
import {SocialLinks} from './SocialLinks';

interface FooterProps {
  onOpenResume: () => void;
}

export function Footer({onOpenResume}: FooterProps) {
  const {about, settings} = usePortfolioContent();

  return (
    <footer className="border-t border-hairline bg-canvas no-print">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-base font-semibold tracking-tight text-ink">
            {about?.brandName || settings?.siteTitle || 'KHALED MD RABBI'}
          </p>
          {about?.headlineRole && (
            <p className="mt-1.5 text-xs text-ink-muted">{about.headlineRole}</p>
          )}
        </div>

        <SocialLinks onOpenResume={onOpenResume} />
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:px-6 py-5 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            Copyright © {Math.max(2026, new Date().getFullYear())} Khaled Md Rabbi · Bangladesh
          </p>
          {about?.supportingLine && <p>{about.supportingLine}</p>}
        </div>
      </div>
    </footer>
  );
}
