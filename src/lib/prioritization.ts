import type { Demand, ScoredDemand } from '../types';

const DAY = 24 * 60 * 60 * 1000;

export function scoreDemand(demand: Demand): ScoredDemand {
  const dueBoost = getDueBoost(demand.dueDate);
  const rawScore = demand.urgency * 3 + demand.impact * 4 + dueBoost - demand.effort * 2;
  const normalizedScore = Math.round(Math.max(5, Math.min(100, (rawScore / 82) * 100)));
  return {
    ...demand,
    score: normalizedScore,
    priorityLabel: getPriorityLabel(normalizedScore, demand)
  };
}

export function sortDemands(demands: Demand[]): ScoredDemand[] {
  return demands
    .filter((demand) => demand.status !== 'done')
    .map(scoreDemand)
    .sort((a, b) => b.score - a.score || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function getPlanForToday(demands: Demand[]): ScoredDemand[] {
  let minutes = 0;
  return sortDemands(demands)
    .filter((demand) => demand.status !== 'delegated')
    .filter((demand) => {
      if (minutes + demand.duration > 360) return false;
      minutes += demand.duration;
      return true;
    });
}

function getDueBoost(dueDate: string): number {
  if (!dueDate) return 0;
  const target = new Date(`${dueDate}T23:59:59`);
  const diff = Math.ceil((target.getTime() - Date.now()) / DAY);
  if (diff < 0) return 14;
  if (diff === 0) return 12;
  if (diff <= 2) return 8;
  if (diff <= 7) return 4;
  return 0;
}

function getPriorityLabel(score: number, demand: Demand): ScoredDemand['priorityLabel'] {
  if (demand.status === 'delegated' || (demand.effort >= 7 && demand.impact <= 6)) return 'Delegar';
  if (score >= 78) return 'Agora';
  if (score >= 55) return 'Hoje';
  return 'Semana';
}
