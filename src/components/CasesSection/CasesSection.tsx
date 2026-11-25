import { useMemo, useState } from 'react';
import { useCases } from '../../lib/hooks/useLandingData';
import { type CaseCategory } from '../../data/cases';
import ClientCard from './ClientCard';

export default function CasesSection() {
  const { data, isLoading } = useCases();
  const CASE_CHIPS = data?.chips ?? [
    { id: 'todos',      label: 'Todos',                       count: 0 },
    { id: 'mineria',    label: 'Minería y OEM',               count: 0 },
    { id: 'ingenieria', label: 'Ingeniería y montaje',        count: 0 },
    { id: 'energia',    label: 'Energía naval y transporte',  count: 0 },
  ];
  const CLIENTS = data?.clients ?? [];

  const [filter, setFilter] = useState<CaseCategory>('todos');
  const [selected, setSelected] = useState(0);

  const visible = useMemo(
    () => (filter === 'todos' ? CLIENTS : CLIENTS.filter((c) => c.category === filter)),
    [filter, CLIENTS]
  );

  return (
    <section
      aria-labelledby="casos-title"
      className="px-4"
      style={{ padding: 'calc(46 * var(--u)) 16px calc(60 * var(--u))' }}
    >
      <div
        className="max-w-container mx-auto flex flex-col items-center gap-u-[36]"
      >
        <h2
          id="casos-title"
          className="m-0 font-antonio font-bold text-umin-[34/70] leading-[1.12] text-white text-center"
          style={{ maxWidth: 'calc(928 * var(--u))' }}
        >
          27 Operaciones Críticas Respaldadas por JR Componentes
        </h2>

        <div
          role="group"
          aria-label="Filtrar operaciones"
          className="flex flex-wrap justify-center"
          style={{ gap: 'calc(15 * var(--u))' }}
        >
          {CASE_CHIPS.map((ch) => {
            const on = filter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setFilter(ch.id);
                  setSelected(0);
                }}
                className="flex items-center cursor-pointer text-jr-white font-inter rounded-u-[11]"
                style={{
                  gap: 10,
                  minHeight: 'max(44px, calc(51 * var(--u)))',
                  padding: '0 calc(24 * var(--u))',
                  background: on ? '#d20f32' : '#202020',
                  border: '2px solid #d20f32',
                  fontSize: 'max(14px, calc(18 * var(--u)))',
                }}
              >
                <span className="font-semibold">{ch.label}</span>
                <span className="font-light">({ch.count})</span>
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-wrap justify-center mt-u-[24]"
          style={{ gap: 'calc(38 * var(--u)) calc(20 * var(--u))' }}
        >
          {isLoading ? (
            <div
              aria-busy="true"
              aria-label="Cargando operaciones"
              className="flex flex-wrap justify-center"
              style={{ gap: 'calc(38 * var(--u)) calc(20 * var(--u))' }}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className="rounded-u-[14] animate-pulse"
                  style={{
                    background: '#2A2A2A',
                    width: 'calc(220 * var(--u))',
                    minWidth: 180,
                    height: 'calc(100 * var(--u))',
                    minHeight: 80,
                  }}
                />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p
              role="status"
              className="m-0 font-inter text-umin-[14/18] text-jr-tag2 text-center"
            >
              Aún no hay casos cargados en esta categoría.
            </p>
          ) : (
            visible.map((client, i) => (
              <ClientCard
                key={client.name}
                client={client}
                selected={selected === i}
                onPick={() => setSelected(i)}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
