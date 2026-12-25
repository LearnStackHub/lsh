import type { ArenaRoute } from '../types';

const LINKS: { id: ArenaRoute; label: string }[] = [
  { id: 'overview', label: 'Tracks' },
  { id: 'code', label: 'Practice' },
];

export function ArenaSubNav({ route, onNavigate }: { route: ArenaRoute; onNavigate: (r: ArenaRoute) => void }) {
  const active = route === 'code' ? 'code' : 'overview';
  return (
    <>
      <nav className="arena-subnav arena-subnav--desktop" aria-label="Arena sections">
        {LINKS.map((link) => (
          <button key={link.id} type="button" className={active === link.id ? 'is-active' : undefined} onClick={() => onNavigate(link.id)}>
            {link.label}
          </button>
        ))}
      </nav>
      <nav className="arena-mobile-bar" aria-label="Arena mobile">
        {LINKS.map((link) => (
          <button key={link.id} type="button" className={active === link.id ? 'is-active' : undefined} onClick={() => onNavigate(link.id)}>
            {link.label}
          </button>
        ))}
      </nav>
    </>
  );
}