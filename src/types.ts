export type DemandStatus = 'inbox' | 'today' | 'scheduled' | 'delegated' | 'done';

export type Demand = {
  id: string;
  title: string;
  source: string;
  notes: string;
  urgency: number;
  impact: number;
  effort: number;
  dueDate: string;
  duration: number;
  status: DemandStatus;
  createdAt: string;
};

export type ScoredDemand = Demand & {
  score: number;
  priorityLabel: 'Agora' | 'Hoje' | 'Semana' | 'Delegar';
};
