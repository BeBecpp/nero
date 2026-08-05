import Link from 'next/link';

const items = [
  ['Projects', '/projects'],
  ['Achievements', '/#achievements'],
  ['Skills', '/#skills'],
  ['Contact', '/contact'],
];

export function Nav() {
  return (
    <header className="nav-shell">
      <div className="nav">
        <Link className="brand" href="/" aria-label="Nero 404 home">
          NERO<span>404</span>
        </Link>
        <nav aria-label="Primary navigation">
          {items.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}
        </nav>
      </div>
    </header>
  );
}
