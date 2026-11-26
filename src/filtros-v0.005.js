import { COMPANIES, COMPANY_REPORTS, PILLARS, REPORT_PERIODS } from './data-v0.005.js';

export const normalizeSearch = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')
  .trim();

export function filterClinicalCases(cases, filters = {}) {
  const query = normalizeSearch(filters.query);
  const priority = { alto: 0, moderado: 1, baixo: 2 };
  return cases
    .filter((item) => {
      const matchesQuery = !query || normalizeSearch(`${item.name} ${item.company}`).includes(query);
      const matchesRisk = !filters.risk || filters.risk === 'todos' || item.risk === filters.risk;
      const matchesStatus = !filters.status || filters.status === 'todos' || item.status === filters.status;
      const matchesCompany = !filters.company || filters.company === 'todas' || item.company === filters.company;
      return matchesQuery && matchesRisk && matchesStatus && matchesCompany;
    })
    .sort((a, b) => (priority[a.risk] ?? 3) - (priority[b.risk] ?? 3));
}

export function filterProfessionals(professionals, filters = {}) {
  const query = normalizeSearch(filters.query);
  return professionals.filter((professional) => {
    const searchable = normalizeSearch(`${professional.name} ${professional.role} ${professional.specialty} ${professional.tags.join(' ')} ${professional.mode}`);
    const matchesQuery = !query || searchable.includes(query);
    const matchesSpecialty = !filters.specialty || filters.specialty === 'todas' || professional.specialty === filters.specialty;
    const matchesMode = !filters.mode || filters.mode === 'todas' || normalizeSearch(professional.mode).includes(filters.mode);
    return matchesQuery && matchesSpecialty && matchesMode;
  });
}

export function scoreTone(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return 'neutral';
  if (Number(value) < 4) return 'risk';
  if (Number(value) < 7) return 'warn';
  return 'good';
}

export function companyDashboard(companyId = 'all', requestedPeriod = '90d') {
  const period = COMPANY_REPORTS[requestedPeriod] ? requestedPeriod : '90d';
  const periodLabel = REPORT_PERIODS.find((item) => item.id === period)?.label || REPORT_PERIODS[0].label;
  const rows = COMPANIES
    .filter((company) => companyId === 'all' || company.id === companyId)
    .map((company) => ({ ...company, ...COMPANY_REPORTS[period][company.id] }));
  const keys = ['elegiveis', 'iniciaram', 'responderam', 'riscoAlto', 'atencao', 'encaminhados', 'ptiAtivo', 'reavaliacao'];
  const totals = Object.fromEntries(keys.map((key) => [key, rows.reduce((sum, row) => sum + row[key], 0)]));
  const weighted = (field, weight) => {
    const denominator = rows.reduce((sum, row) => sum + row[weight], 0);
    return denominator ? Math.round(rows.reduce((sum, row) => sum + row[field] * row[weight], 0) / denominator) : 0;
  };
  const scores = Object.fromEntries(PILLARS.map((pillar) => {
    const denominator = totals.responderam;
    const value = denominator
      ? rows.reduce((sum, row) => sum + row.scores[pillar.key] * row.responderam, 0) / denominator
      : null;
    return [pillar.key, value === null ? null : Math.round(value * 10) / 10];
  }));
  const withoutAlert = Math.max(0, totals.responderam - totals.riscoAlto - totals.atencao);
  const percentage = (count) => totals.responderam ? Math.round((count / totals.responderam) * 1000) / 10 : 0;

  return {
    period,
    periodLabel,
    companies: rows,
    ...totals,
    semAlerta: withoutAlert,
    adesao: totals.elegiveis ? Math.round((totals.responderam / totals.elegiveis) * 100) : 0,
    melhora: weighted('melhora', 'reavaliacao'),
    nps: weighted('nps', 'responderam'),
    scores,
    risk: [
      { label: 'Sem alerta', count: withoutAlert, value: percentage(withoutAlert), tone: 'good' },
      { label: 'Atenção', count: totals.atencao, value: percentage(totals.atencao), tone: 'warn' },
      { label: 'Risco alto', count: totals.riscoAlto, value: percentage(totals.riscoAlto), tone: 'risk' },
    ],
    funnel: [
      { label: 'Convidados', value: totals.elegiveis },
      { label: 'Iniciaram', value: totals.iniciaram },
      { label: 'Concluíram', value: totals.responderam },
      { label: 'Com PTI ativo', value: totals.ptiAtivo },
      { label: 'Reavaliaram', value: totals.reavaliacao },
    ],
  };
}
