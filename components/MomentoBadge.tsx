'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Momento } from '@/lib/types';

const MOMENTO_TONE: Record<string, string> = {
  emergente: 'text-sky-300 bg-sky-950 border-sky-800',
  crecimiento: 'text-emerald-300 bg-emerald-950 border-emerald-800',
  explosion: 'text-amber-300 bg-amber-950 border-amber-700',
  consolidacion: 'text-teal-300 bg-teal-950 border-teal-800',
  prime: 'text-amber-200 bg-amber-900 border-amber-600',
  declive_temprano: 'text-orange-300 bg-orange-950 border-orange-800',
  declive: 'text-rose-300 bg-rose-950 border-rose-800',
  veterano: 'text-violet-300 bg-violet-950 border-violet-800',
};

const MOMENTO_DESC: Record<string, string> = {
  emergente: 'Recién asoma al fútbol profesional. Media todavía baja, pero con margen para crecer temporada a temporada.',
  crecimiento: 'Juventud en pleno desarrollo. Suma minutos y mejora de forma sostenida rumbo a su mejor versión.',
  explosion: 'Da el salto de calidad antes de lo esperado. Su ambición y profesionalismo disparan una progresión rápida.',
  consolidacion: 'Se afianza como jugador hecho. La progresión se aplana mientras se acerca a su techo.',
  prime: 'Su mejor momento. Rinde al máximo de su potencial; a partir de aquí empieza el lento declive por edad.',
  declive_temprano: 'Cae antes de tiempo. La falta de profesionalismo y confianza adelanta la pérdida de nivel.',
  declive: 'En bajada por la edad. Va perdiendo ritmo y físico; su media desciende cada temporada.',
  veterano: 'Veterano resistente. Su profesionalismo y concentración le permiten mantener el nivel pese a los años.',
};

export default function MomentoBadge({ momento }: { momento: Momento }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const POP_WIDTH = 240;

  function place() {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - POP_WIDTH - 8);
    setCoords({ top: rect.bottom + 6, left });
  }

  function toggle() {
    if (!open) place();
    setOpen(o => !o);
  }

  // Cierra ante cambios de viewport o interacción fuera del popover
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || popRef.current?.contains(t)) return;
      setOpen(false);
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border cursor-pointer transition hover:brightness-125 ${MOMENTO_TONE[momento.id]}`}
      >
        {momento.label}
      </button>

      {open && coords && createPortal(
        <div
          ref={popRef}
          role="dialog"
          style={{ position: 'fixed', top: coords.top, left: coords.left, width: POP_WIDTH }}
          className="z-50 rounded-lg border border-emerald-800 bg-emerald-950 shadow-xl shadow-black/40 p-3"
        >
          <div className={`inline-block text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border mb-2 ${MOMENTO_TONE[momento.id]}`}>
            {momento.label}
          </div>
          <p className="text-xs leading-relaxed text-emerald-100/80 normal-case">
            {MOMENTO_DESC[momento.id]}
          </p>
        </div>,
        document.body,
      )}
    </>
  );
}
