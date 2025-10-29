import axios from 'axios';
import type {
  BetRequest,
  BetResponse,
  GameSession,
  SessionStartRequest,
  WinRequest,
  WinResponse,
} from '../../../types/plinko';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
  },
});

export async function startSession(request: SessionStartRequest): Promise<GameSession> {
  const { data } = await apiClient.post<GameSession>('/session/start', request);
  return data;
}

export async function postBet(request: BetRequest): Promise<BetResponse> {
  const { data } = await apiClient.post<BetResponse>('/bet', request);
  return data;
}

export async function postWin(request: WinRequest): Promise<WinResponse> {
  const { data } = await apiClient.post<WinResponse>('/win', request);
  return data;
}
