import {
  AlarmClock,
  ArrowUpDown,
  CalendarDays,
  Check,
  CircleDot,
  Cloud,
  Flame,
  Inbox,
  Laptop,
  ListChecks,
  Plus,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TimerReset,
  Trash2,
  UserCheck
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { getPlanForToday, sortDemands } from './lib/prioritization';
import { loadDemands, saveDemands } from './lib/storage';
import type { Demand, DemandStatus, ScoredDemand } from './types';

const sourceOptions = ['WhatsApp', 'Reuniao', 'Cliente', 'Financeiro', 'Equipe', 'Ideia'];
const statusLabels: Record<DemandStatus, string> = {
  inbox: 'Entrada',
  today: 'Hoje',
  scheduled: 'Semana',
  delegated: 'Delegar',
  done: 'Feito'
};

type FormState = {
  title: string;
  source: string;
  notes: string;
  urgency: number;
  impact: number;
  effort: number;
  dueDate: string;
  duration: number;
};

const emptyForm = (): FormState => ({
  title: '',
  source: 'WhatsApp',
  notes: '',
  urgency: 7,
  impact: 7,
  effort: 3,
  dueDate: new Date().toISOString().slice(0, 10),
  duration: 45
});

function App() {
  const [demands, setDemands] = useState<Demand[]>(() => loadDemands());
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [activeMobileView, setActiveMobileView] = useState<'capture' | 'queue' | 'plan'>('queue');
  const [apiState, setApiState] = useState<'checking' | 'online' | 'offline'>('checking');

  const ranked = useMemo(() => sortDemands(demands), [demands]);
  const todayPlan = useMemo(() => getPlanForToday(demands), [demands]);
  const doneCount = demands.filter((demand) => demand.status === 'done').length;
  const delegatedCount = demands.filter((demand) => demand.status === 'delegated').length;
  const focusMinutes = todayPlan.reduce((sum, demand) => sum + demand.duration, 0);

  useEffect(() => {
    saveDemands(demands);
  }, [demands]);

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('offline');
        setApiState('online');
      })
      .catch(() => setApiState('offline'));
  }, []);

  function addDemand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return;

    const demand: Demand = {
      id: crypto.randomUUID?.() ?? String(Date.now()),
      title,
      source: form.source,
      notes: form.notes.trim(),
      urgency: form.urgency,
      impact: form.impact,
      effort: form.effort,
      dueDate: form.dueDate,
      duration: form.duration,
      status: 'inbox',
      createdAt: new Date().toISOString()
    };

    setDemands((current) => [demand, ...current]);
    setForm(emptyForm());
    setActiveMobileView('queue');
  }

  function updateDemand(id: string, patch: Partial<Demand>) {
    setDemands((current) => current.map((demand) => (demand.id === id ? { ...demand, ...patch } : demand)));
  }

  function removeDemand(id: string) {
    setDemands((current) => current.filter((demand) => demand.id !== id));
  }

  return (
    <main className="app">
      <div className="ambient-grid" aria-hidden="true" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={18} />
          </span>
          <span>Prioriza</span>
        </div>
        <div className="topbar-actions">
          <StatusPill icon={<Cloud size={16} />} label={apiState === 'online' ? 'Node ativo' : apiState === 'offline' ? 'Offline/PWA' : 'Checando'} tone={apiState === 'online' ? 'good' : 'neutral'} />
          <StatusPill icon={<Smartphone size={16} />} label="PWA mobile" tone="neutral" />
        </div>
      </header>

      <section className="summary-strip" aria-label="Resumo">
        <Metric icon={<Inbox size={18} />} label="Abertas" value={String(ranked.length)} />
        <Metric icon={<Flame size={18} />} label="Agora" value={String(ranked.filter((demand) => demand.priorityLabel === 'Agora').length)} tone="hot" />
        <Metric icon={<TimerReset size={18} />} label="Plano" value={`${Math.floor(focusMinutes / 60)}h${String(focusMinutes % 60).padStart(2, '0')}`} />
        <Metric icon={<UserCheck size={18} />} label="Delegadas" value={String(delegatedCount)} />
        <Metric icon={<ShieldCheck size={18} />} label="Feitas" value={String(doneCount)} tone="good" />
      </section>

      <div className="workspace">
        <section className={`glass-panel capture ${activeMobileView === 'capture' ? 'mobile-active' : ''}`} aria-labelledby="capture-title">
          <PanelTitle icon={<Plus size={20} />} title="Nova demanda" subtitle="Acolha sem perder o contexto" />
          <form className="demand-form" onSubmit={addDemand}>
            <label>
              <span>Demanda</span>
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Ex.: ligar para fornecedor"
                autoComplete="off"
              />
            </label>

            <div className="form-row">
              <label>
                <span>Origem</span>
                <select value={form.source} onChange={(event) => setForm((current) => ({ ...current, source: event.target.value }))}>
                  {sourceOptions.map((source) => (
                    <option key={source}>{source}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Prazo</span>
                <input type="date" value={form.dueDate} onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))} />
              </label>
            </div>

            <div className="slider-grid">
              <Range label="Urgencia" value={form.urgency} onChange={(value) => setForm((current) => ({ ...current, urgency: value }))} />
              <Range label="Impacto" value={form.impact} onChange={(value) => setForm((current) => ({ ...current, impact: value }))} />
              <Range label="Esforco" value={form.effort} onChange={(value) => setForm((current) => ({ ...current, effort: value }))} />
            </div>

            <label>
              <span>Tempo estimado</span>
              <select value={form.duration} onChange={(event) => setForm((current) => ({ ...current, duration: Number(event.target.value) }))}>
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>1 hora</option>
                <option value={90}>1h30</option>
                <option value={120}>2 horas</option>
              </select>
            </label>

            <label>
              <span>Notas</span>
              <textarea
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                placeholder="O que precisa ficar claro antes de agir?"
                rows={4}
              />
            </label>

            <button className="primary-action" type="submit">
              <Send size={18} />
              Acolher demanda
            </button>
          </form>
        </section>

        <section className={`glass-panel queue ${activeMobileView === 'queue' ? 'mobile-active' : ''}`} aria-labelledby="queue-title">
          <PanelTitle icon={<ArrowUpDown size={20} />} title="Prioridade agora" subtitle="Ordenado por urgencia, impacto, prazo e esforco" />
          <div className="queue-list">
            {ranked.length === 0 ? (
              <EmptyState />
            ) : (
              ranked.map((demand, index) => (
                <DemandRow
                  key={demand.id}
                  demand={demand}
                  index={index}
                  onStatus={(status) => updateDemand(demand.id, { status })}
                  onRemove={() => removeDemand(demand.id)}
                />
              ))
            )}
          </div>
        </section>

        <aside className={`glass-panel plan ${activeMobileView === 'plan' ? 'mobile-active' : ''}`} aria-labelledby="plan-title">
          <PanelTitle icon={<CalendarDays size={20} />} title="Plano do dia" subtitle="Blocos realistas para executar" />
          <div className="focus-card">
            <div>
              <span className="focus-label">Carga sugerida</span>
              <strong>{Math.floor(focusMinutes / 60)}h {focusMinutes % 60}min</strong>
            </div>
            <Laptop size={28} />
          </div>
          <div className="time-blocks">
            {todayPlan.map((demand, index) => (
              <div className="time-block" key={demand.id}>
                <span>{getSlotLabel(index)}</span>
                <p>{demand.title}</p>
                <small>{demand.duration} min · {demand.priorityLabel}</small>
              </div>
            ))}
          </div>
          <div className="rule-box">
            <CircleDot size={18} />
            <p>Se tudo parece urgente, execute primeiro o maior impacto com menor esforco. O resto vira agenda, delegacao ou descarte.</p>
          </div>
        </aside>
      </div>

      <nav className="mobile-nav" aria-label="Navegacao mobile">
        <button className={activeMobileView === 'capture' ? 'active' : ''} onClick={() => setActiveMobileView('capture')} type="button" aria-label="Nova demanda">
          <Plus size={20} />
          <span>Nova</span>
        </button>
        <button className={activeMobileView === 'queue' ? 'active' : ''} onClick={() => setActiveMobileView('queue')} type="button" aria-label="Prioridade agora">
          <ListChecks size={20} />
          <span>Fila</span>
        </button>
        <button className={activeMobileView === 'plan' ? 'active' : ''} onClick={() => setActiveMobileView('plan')} type="button" aria-label="Plano do dia">
          <CalendarDays size={20} />
          <span>Plano</span>
        </button>
      </nav>
    </main>
  );
}

function PanelTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="panel-title">
      <span>{icon}</span>
      <div>
        <h1 id={title === 'Nova demanda' ? 'capture-title' : title === 'Prioridade agora' ? 'queue-title' : 'plan-title'}>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Metric({ icon, label, value, tone = 'neutral' }: { icon: React.ReactNode; label: string; value: string; tone?: 'neutral' | 'hot' | 'good' }) {
  return (
    <div className={`metric ${tone}`}>
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function StatusPill({ icon, label, tone }: { icon: React.ReactNode; label: string; tone: 'neutral' | 'good' }) {
  return (
    <span className={`status-pill ${tone}`}>
      {icon}
      {label}
    </span>
  );
}

function Range({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="range-field">
      <span>
        {label}
        <strong>{value}</strong>
      </span>
      <input type="range" min={1} max={10} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function DemandRow({ demand, index, onStatus, onRemove }: { demand: ScoredDemand; index: number; onStatus: (status: DemandStatus) => void; onRemove: () => void }) {
  return (
    <article className={`demand-row priority-${demand.priorityLabel.toLowerCase()}`}>
      <div className="rank">{String(index + 1).padStart(2, '0')}</div>
      <div className="demand-main">
        <div className="demand-head">
          <h2>{demand.title}</h2>
          <span>{demand.score}</span>
        </div>
        <p>{demand.notes || 'Sem nota adicional.'}</p>
        <div className="demand-meta">
          <span>{demand.source}</span>
          <span>{statusLabels[demand.status]}</span>
          <span>{formatDate(demand.dueDate)}</span>
          <span>{demand.duration} min</span>
        </div>
      </div>
      <div className="demand-actions">
        <button type="button" onClick={() => onStatus('today')} title="Mover para hoje" aria-label="Mover para hoje">
          <AlarmClock size={17} />
        </button>
        <button type="button" onClick={() => onStatus('delegated')} title="Delegar" aria-label="Delegar">
          <UserCheck size={17} />
        </button>
        <button type="button" onClick={() => onStatus('done')} title="Concluir" aria-label="Concluir">
          <Check size={17} />
        </button>
        <button type="button" onClick={onRemove} title="Remover" aria-label="Remover">
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <ListChecks size={32} />
      <strong>Nenhuma demanda aberta</strong>
      <p>A proxima entrada acolhida aparece aqui com prioridade calculada.</p>
    </div>
  );
}

function formatDate(value: string) {
  if (!value) return 'Sem prazo';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${value}T12:00:00`));
}

function getSlotLabel(index: number) {
  const slots = ['08:30', '10:00', '13:30', '15:00', '16:30'];
  return slots[index] ?? 'Extra';
}

export default App;
