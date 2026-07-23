'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Trophy, CalendarDays, PlayCircle } from 'lucide-react';

const LINKS = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/semana', label: 'Semana', icon: PlayCircle },
  { href: '/plantel', label: 'Plantel', icon: Users },
  { href: '/liga', label: 'Liga', icon: Trophy },
  { href: '/calendario', label: 'Calendario', icon: CalendarDays },
] as const;

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-10 border-b border-emerald-900 bg-emerald-950/80 backdrop-blur">
      <div className="max-w-3xl mx-auto px-5 flex items-center gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          // "/" solo se activa exacto; el resto también con sus subrutas (/plantel/[id])
          const activo = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={activo ? 'page' : undefined}
              className={`flex items-center gap-1.5 px-3 py-3 text-xs border-b-2 -mb-px transition ${
                activo
                  ? 'border-amber-500 text-amber-300'
                  : 'border-transparent text-emerald-200/50 hover:text-amber-400'
              }`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
