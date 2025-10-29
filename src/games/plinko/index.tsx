import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Controls } from './components/Controls';
import { PlinkoBoard } from './components/PlinkoBoard';
import { ResultDisplay } from './components/ResultDisplay';
import { Ball } from './components/Ball';
import { soundManager } from '../../utils/soundManager';
import type {
  BetRequest,
  BetResponse,
  HistoryEntry,
  PlayerStats,
  RiskType,
  WinRequest,
  WinResponse,
} from '../../types/plinko';
import { postBet, postWin, startSession } from './api/plinkoApi';
import { v4 as uuidv4 } from 'uuid';

const multiplierTables: Record<RiskType, number[]> = {
  low: [0.5, 0.7, 0.9, 1.0, 1.1, 1.3, 1.5, 2.0],
  medium: [0.2, 0.5, 1.0, 1.5, 2.0, 3.0, 5.0, 10.0],
  high: [0.1, 0.3, 0.7, 1.0, 2.0, 5.0, 10.0, 20.0, 33.0, 100.0],
};

const PLAYER_ID = 'demo-player';
const GAME_ID = 'plinko';
const MIN_LINES = 12;
const MAX_LINES = 16;
const MIN_BET = 1;
const MAX_BET = 1000;
const MAX_BALLS = 10;

interface ActiveBall {
  id: string;
  seed: number;
  startDelay: number;
}

export default function PlinkoGame() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lines, setLines] = useState(12);
  const [betValue, setBetValue] = useState(10);
  const [ballCount, setBallCount] = useState(1);
  const [risk, setRisk] = useState<RiskType>('medium');
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [stats, setStats] = useState<PlayerStats>({ totalBet: 0, totalWon: 0, gamesPlayed: 0 });
  const [currentWin, setCurrentWin] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeBalls, setActiveBalls] = useState<ActiveBall[]>([]);

  const resultsRef = useRef<{ multiplier: number; slot: number }[]>([]);
  const finishedBallsRef = useRef(0);

  useEffect(() => {
    const storedSession = window.localStorage.getItem('plinko_session_id');
    if (storedSession) {
      setSessionId(storedSession);
    }

    soundManager.addSound('ping', '/sounds/ping.mp3');
    soundManager.addSound('cash', '/sounds/cash.mp3');
  }, []);

  useEffect(() => {
    soundManager.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const multipliers = useMemo(() => {
    const table = multiplierTables[risk];
    if (lines === MIN_LINES) {
      return table;
    }

    const difference = lines - MIN_LINES;
    const extended = [...table];

    for (let i = 0; i < difference; i++) {
      const adjustRatio = (i + 1) / (difference + 1);
      const highSide = table[table.length - 1] * (1 + adjustRatio * 0.8);
      const lowSide = Math.max(0.05, table[0] * (1 - adjustRatio * 0.5));

      extended.unshift(Number(lowSide.toFixed(2)));
      extended.push(Number(highSide.toFixed(2)));
    }

    return extended;
  }, [risk, lines]);

  const ensureSession = useCallback(async () => {
    if (sessionId) return sessionId;

    const operatorId = import.meta.env.VITE_OPERATOR_ID;
    const response = await startSession({
      player_id: PLAYER_ID,
      game_id: GAME_ID,
      operator_id: operatorId,
    });

    setSessionId(response.session_id);
    window.localStorage.setItem('plinko_session_id', response.session_id);
    return response.session_id;
  }, [sessionId]);

  const updateStats = useCallback((betAmount: number, winAmount: number) => {
    setStats((prev) => ({
      totalBet: prev.totalBet + betAmount,
      totalWon: prev.totalWon + winAmount,
      gamesPlayed: prev.gamesPlayed + 1,
    }));
  }, []);

  const addToHistory = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => {
      const updated = [entry, ...prev];
      return updated.slice(0, 10);
    });
  }, []);

  const handleBallFinish = useCallback(
    (slotIndex: number, multiplier: number) => {
      resultsRef.current.push({ multiplier, slot: slotIndex });
      finishedBallsRef.current += 1;

      if (finishedBallsRef.current >= activeBalls.length) {
        const totalBet = betValue * ballCount;
        const individualBet = betValue;
        const winnings = resultsRef.current.reduce((sum, result) => sum + result.multiplier * individualBet, 0);
        const effectiveMultiplier = winnings / totalBet;

        if (winnings > 0) {
          soundManager.play('cash');
        }

        const winPayload: WinRequest = {
          session_id: sessionId as string,
          win_amount: Number(winnings.toFixed(2)),
          multiplier: Number(effectiveMultiplier.toFixed(2)),
          game_id: GAME_ID,
          operator_id: import.meta.env.VITE_OPERATOR_ID,
        };

        postWin(winPayload)
          .then((response: WinResponse) => {
            if (!response.success) {
              throw new Error(response.message || 'Erro ao registrar vitória');
            }
          })
          .catch((error) => {
            console.error('Erro ao registrar vitória', error);
          });

        setCurrentWin(winnings);
        updateStats(totalBet, winnings);
        addToHistory({
          id: uuidv4(),
          timestamp: new Date(),
          amount: totalBet,
          risk,
          multiplier: Number(effectiveMultiplier.toFixed(2)),
          winAmount: Number(winnings.toFixed(2)),
        });

        setTimeout(() => {
          setActiveBalls([]);
          resultsRef.current = [];
          finishedBallsRef.current = 0;
          setIsPlaying(false);
        }, 1000);
      }
    },
    [activeBalls.length, addToHistory, ballCount, betValue, risk, sessionId, updateStats]
  );

  const handlePlay = useCallback(async () => {
    try {
      setIsPlaying(true);
      setCurrentWin(null);
      resultsRef.current = [];
      finishedBallsRef.current = 0;

      const activeSessionId = await ensureSession();

      const betPayload: BetRequest = {
        session_id: activeSessionId,
        amount: betValue * ballCount,
        risk,
        game_id: GAME_ID,
        operator_id: import.meta.env.VITE_OPERATOR_ID,
      };

      const betResponse: BetResponse = await postBet(betPayload);
      if (!betResponse.success) {
        throw new Error(betResponse.message || 'Erro ao registrar aposta');
      }

      const newBalls: ActiveBall[] = Array.from({ length: ballCount }, (_, index) => ({
        id: uuidv4(),
        seed: Math.floor(Math.random() * 100000 + index),
        startDelay: index * 250,
      }));

      setActiveBalls(newBalls);
    } catch (err) {
      console.error(err);
      alert('Ocorreu um erro ao realizar a jogada. Tente novamente.');
      setIsPlaying(false);
    }
  }, [ensureSession, betValue, ballCount, risk]);

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="bg-black/30 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur">
          <h1 className="text-4xl font-extrabold text-brasil-yellow uppercase tracking-wide mb-6 text-center">
            Plinko Brasil
          </h1>
          <p className="text-white/80 text-center mb-6 max-w-2xl mx-auto">
            Ajuste suas apostas, escolha o risco e deixe as bolinhas desafiarem a gravidade no Plinko mais eletrizante do Brasil!
          </p>

          <Controls
            lines={lines}
            betValue={betValue}
            ballCount={ballCount}
            risk={risk}
            onLinesChange={setLines}
            onBetChange={setBetValue}
            onBallCountChange={setBallCount}
            onRiskChange={setRisk}
            onPlay={handlePlay}
            isPlaying={isPlaying}
            minLines={MIN_LINES}
            maxLines={MAX_LINES}
            minBet={MIN_BET}
            maxBet={MAX_BET}
            maxBalls={MAX_BALLS}
          />

          <div className="mt-8 relative">
            <div className="absolute inset-0 bg-black/20 rounded-3xl blur-3xl"></div>
            <div className="relative border border-white/10 rounded-3xl overflow-hidden" style={{ minHeight: '600px' }}>
              <PlinkoBoard lines={lines} multipliers={multipliers} risk={risk} />

              <AnimatePresence>
                {isPlaying && (
                  <motion.div key="ball-layer" className="absolute inset-0 pointer-events-none">
                    <div className="relative w-full h-full">
                      {activeBalls.map((ball) => (
                        <Ball
                          key={ball.id}
                          lines={lines}
                          multipliers={multipliers}
                          onFinish={handleBallFinish}
                          startDelay={ball.startDelay}
                          seed={ball.seed}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <ResultDisplay
          history={history}
          stats={stats}
          currentWin={currentWin}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(soundManager.toggle())}
        />
      </div>
    </div>
  );
}
