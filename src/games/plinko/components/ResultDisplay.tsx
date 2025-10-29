import { motion, AnimatePresence } from 'framer-motion';
import type { HistoryEntry, PlayerStats } from '../../../types/plinko';

interface ResultDisplayProps {
  history: HistoryEntry[];
  stats: PlayerStats;
  currentWin: number | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function ResultDisplay({ history, stats, currentWin, soundEnabled, onToggleSound }: ResultDisplayProps) {
  const profit = stats.totalWon - stats.totalBet;
  const profitClass = profit >= 0 ? 'text-brasil-green' : 'text-red-400';

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-black/40 rounded-xl p-4 backdrop-blur border border-white/10">
        <div>
          <h3 className="text-lg font-bold mb-2 text-brasil-yellow uppercase">Estatísticas</h3>
          <div className="space-y-1 text-sm">
            <p>
              Total Apostado: <span className="font-bold text-white">R$ {stats.totalBet.toFixed(2)}</span>
            </p>
            <p>
              Total Ganho: <span className="font-bold text-white">R$ {stats.totalWon.toFixed(2)}</span>
            </p>
            <p>
              Lucro/Prejuízo: <span className={`font-bold ${profitClass}`}>R$ {profit.toFixed(2)}</span>
            </p>
            <p>
              Jogadas: <span className="font-bold text-white">{stats.gamesPlayed}</span>
            </p>
          </div>
        </div>
        <button
          onClick={onToggleSound}
          className="bg-white/10 hover:bg-white/20 rounded-lg px-4 py-2 font-semibold uppercase text-xs transition"
        >
          Som: {soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <AnimatePresence>
        {currentWin !== null && currentWin > 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="bg-gradient-to-r from-brasil-green to-brasil-yellow rounded-xl p-6 text-center text-black shadow-2xl"
          >
            <h3 className="text-3xl font-extrabold mb-2 uppercase">Vitória!</h3>
            <p className="text-4xl font-black">R$ {currentWin.toFixed(2)}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-black/40 rounded-xl p-4 backdrop-blur border border-white/10">
        <h3 className="text-lg font-bold mb-3 text-brasil-yellow uppercase">Histórico</h3>
        {history.length === 0 ? (
          <p className="text-white/50 text-sm text-center py-4">Nenhuma jogada ainda</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.map((entry) => (
              <div key={entry.id} className="bg-white/5 rounded-lg px-3 py-2 flex justify-between text-xs sm:text-sm border border-white/10">
                <div>
                  <span className="font-semibold uppercase text-white/70">{entry.risk}</span>
                  <span className="ml-2 text-white/50">R$ {entry.amount.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-brasil-blue">x{entry.multiplier.toFixed(2)}</span>
                  <span className={`font-bold ${entry.winAmount >= entry.amount ? 'text-brasil-green' : 'text-red-400'}`}>
                    R$ {entry.winAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
