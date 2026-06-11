import type { Demand } from '../types';

const KEY = 'prioriza.demands.v1';

const today = new Date();
const iso = (days = 0) => {
  const date = new Date(today);
  date.setDate(today.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export const seedDemands: Demand[] = [
  {
    id: 'seed-1',
    title: 'Responder cliente aguardando proposta',
    source: 'WhatsApp',
    notes: 'Precisa de retorno objetivo e proximo passo ainda hoje.',
    urgency: 9,
    impact: 8,
    effort: 3,
    dueDate: iso(),
    duration: 45,
    status: 'inbox',
    createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString()
  },
  {
    id: 'seed-2',
    title: 'Revisar pendencias financeiras da semana',
    source: 'Financeiro',
    notes: 'Agrupar pagamentos, cobranças e ajustes antes do fim do dia.',
    urgency: 7,
    impact: 9,
    effort: 5,
    dueDate: iso(1),
    duration: 90,
    status: 'today',
    createdAt: new Date(Date.now() - 1000 * 60 * 160).toISOString()
  },
  {
    id: 'seed-3',
    title: 'Delegar briefing de arte para campanha',
    source: 'Marketing',
    notes: 'Separar objetivo, formato e prazo para nao travar o restante.',
    urgency: 5,
    impact: 7,
    effort: 7,
    dueDate: iso(3),
    duration: 30,
    status: 'delegated',
    createdAt: new Date(Date.now() - 1000 * 60 * 260).toISOString()
  }
];

export function loadDemands(): Demand[] {
  const stored = localStorage.getItem(KEY);
  if (!stored) return seedDemands;
  try {
    const parsed = JSON.parse(stored) as Demand[];
    return Array.isArray(parsed) ? parsed : seedDemands;
  } catch {
    return seedDemands;
  }
}

export function saveDemands(demands: Demand[]) {
  localStorage.setItem(KEY, JSON.stringify(demands));
}
