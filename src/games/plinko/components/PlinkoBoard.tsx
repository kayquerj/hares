import { useMemo } from 'react';
import type { RiskType } from '../../../types/plinko';

interface PlinkoBoardProps {
  lines: number;
  multipliers: number[];
  risk: RiskType;
}

export function PlinkoBoard({ lines, multipliers, risk }: PlinkoBoardProps) {
  const rows = useMemo(() => Array.from({ length: lines }, (_, row) => row), [lines]);
  const slots = useMemo(() => Array.from({ length: multipliers.length }, (_, slot) => slot), [multipliers.length]);

  const getSlotColor = (multiplier: number) => {
    if (multiplier >= 10) return 'bg-brasil-yellow text-black';
    if (multiplier >= 2) return 'bg-brasil-blue text-white';
    if (multiplier >= 1) return 'bg-brasil-green text-white';
    return 'bg-red-600 text-white';
  };

  return (
    <div className="relative w-full overflow-x-auto">
      <div className="mx-auto max-w-4xl">
        <div className="relative">
          <div className="absolute inset-0 -skew-y-6 bg-black/10 rounded-3xl blur-3xl"></div>
          <div className="relative bg-black/40 rounded-3xl border border-white/10 p-6 shadow-2xl">
            <div className="text-center text-brasil-yellow font-semibold tracking-wide uppercase mb-4">
              Risco: {risk.toUpperCase()}
            </div>

            <div className="relative min-h-[500px] flex flex-col justify-start items-center">
              {rows.map((row) => (
                <div key={row} className="relative flex justify-center gap-4" style={{ marginTop: row === 0 ? 0 : 24 }}>
                  {Array.from({ length: row + 1 }, (_, index) => (
                    <div
                      key={index}
                      className="w-3 h-3 rounded-full bg-white shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                      style={{ boxShadow: '0 4px 10px rgba(0, 0, 0, 0.6)' }}
                    />
                  ))}
                </div>
              ))}

              <div className="mt-12 grid gap-2" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(3rem, 1fr))` }}>
                {slots.map((slot) => (
                  <div key={slot} className={`rounded-xl py-4 px-3 text-center font-bold shadow-lg transition-transform hover:-translate-y-1 ${getSlotColor(multipliers[slot])}`}>
                    x{multipliers[slot].toFixed(2)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
