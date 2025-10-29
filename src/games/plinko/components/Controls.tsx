import { useState } from 'react';
import type { RiskType } from '../../../types/plinko';

interface ControlsProps {
  lines: number;
  minLines: number;
  maxLines: number;
  betValue: number;
  minBet: number;
  maxBet: number;
  ballCount: number;
  maxBalls: number;
  risk: RiskType;
  onLinesChange: (lines: number) => void;
  onBetChange: (value: number) => void;
  onBallCountChange: (count: number) => void;
  onRiskChange: (risk: RiskType) => void;
  onPlay: () => void;
  isPlaying: boolean;
}

const risks: RiskType[] = ['low', 'medium', 'high'];

export function Controls({
  lines,
  minLines,
  maxLines,
  betValue,
  minBet,
  maxBet,
  ballCount,
  maxBalls,
  risk,
  onLinesChange,
  onBetChange,
  onBallCountChange,
  onRiskChange,
  onPlay,
  isPlaying,
}: ControlsProps) {
  const [error, setError] = useState<string | null>(null);

  const handlePlay = () => {
    if (betValue < minBet || betValue > maxBet) {
      setError(`Valor da aposta deve estar entre ${minBet} e ${maxBet}`);
      return;
    }

    if (ballCount <= 0 || ballCount > maxBalls) {
      setError(`Quantidade de bolinhas deve estar entre 1 e ${maxBalls}`);
      return;
    }

    setError(null);
    onPlay();
  };

  return (
    <div className="bg-black/40 rounded-xl p-6 backdrop-blur border border-white/10 shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-brasil-yellow uppercase tracking-wide">Configurações</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col text-sm">
          <span className="mb-1 font-semibold uppercase text-white/80">Linhas</span>
          <input
            type="number"
            value={lines}
            min={minLines}
            max={maxLines}
            onChange={(e) => onLinesChange(Number(e.target.value))}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brasil-blue font-semibold text-lg"
          />
        </label>

        <label className="flex flex-col text-sm">
          <span className="mb-1 font-semibold uppercase text-white/80">Valor da aposta</span>
          <input
            type="number"
            value={betValue}
            min={minBet}
            max={maxBet}
            step={0.1}
            onChange={(e) => onBetChange(Number(e.target.value))}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brasil-blue font-semibold text-lg"
          />
        </label>

        <label className="flex flex-col text-sm">
          <span className="mb-1 font-semibold uppercase text-white/80">Quantidade de bolinhas</span>
          <input
            type="number"
            value={ballCount}
            min={1}
            max={maxBalls}
            onChange={(e) => onBallCountChange(Number(e.target.value))}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brasil-blue font-semibold text-lg"
          />
        </label>

        <label className="flex flex-col text-sm">
          <span className="mb-1 font-semibold uppercase text-white/80">Risco</span>
          <select
            value={risk}
            onChange={(e) => onRiskChange(e.target.value as RiskType)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brasil-blue font-semibold text-lg uppercase"
          >
            {risks.map((riskOption) => (
              <option key={riskOption} value={riskOption} className="text-black">
                {riskOption.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="text-red-400 mt-3 text-sm font-semibold">{error}</p>}

      <button
        className="mt-6 w-full bg-brasil-green hover:bg-brasil-yellow text-black font-extrabold py-3 rounded-lg uppercase tracking-wide transition-transform transform hover:-translate-y-0.5 disabled:opacity-50"
        onClick={handlePlay}
        disabled={isPlaying}
      >
        {isPlaying ? 'Jogando...' : 'Jogar'}
      </button>
    </div>
  );
}
