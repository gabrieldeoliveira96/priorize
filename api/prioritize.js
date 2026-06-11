const day = 24 * 60 * 60 * 1000;

function scoreDemand(demand) {
  const dueBoost = getDueBoost(demand.dueDate);
  const rawScore = Number(demand.urgency) * 3 + Number(demand.impact) * 4 + dueBoost - Number(demand.effort) * 2;
  const normalized = Math.round(Math.max(5, Math.min(100, (rawScore / 82) * 100)));
  return {
    ...demand,
    score: normalized,
    priorityLabel: getPriorityLabel(normalized, demand)
  };
}

function getDueBoost(dueDate) {
  if (!dueDate) return 0;
  const target = new Date(`${dueDate}T23:59:59`);
  const diff = Math.ceil((target.getTime() - Date.now()) / day);
  if (diff < 0) return 14;
  if (diff === 0) return 12;
  if (diff <= 2) return 8;
  if (diff <= 7) return 4;
  return 0;
}

function getPriorityLabel(score, demand) {
  if (demand.status === 'delegated' || (Number(demand.effort) >= 7 && Number(demand.impact) <= 6)) return 'Delegar';
  if (score >= 78) return 'Agora';
  if (score >= 55) return 'Hoje';
  return 'Semana';
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  try {
    const demands = Array.isArray(request.body?.demands) ? request.body.demands : [request.body?.demand].filter(Boolean);
    const ranked = demands.map(scoreDemand).sort((a, b) => b.score - a.score);
    return response.status(200).json({ ok: true, ranked });
  } catch {
    return response.status(400).json({ ok: false, error: 'invalid_payload' });
  }
}
