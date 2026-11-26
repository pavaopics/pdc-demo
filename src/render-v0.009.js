import {
  BRAND,
  SCALE,
  PILLARS,
  SAFETY_ITEMS,
  ANAMNESE_DIMENSIONS,
  PROFESSIONALS,
  COMPANIES,
  CASES,
  CONTENT,
  DEMO_ANSWERS,
  DEMO_RISK_ANSWERS,
  DEMO_ANAMNESE,
  DEMO_ANAMNESE_QUESTIONS,
  REPORT_PERIODS,
  CARE_QUESTIONS,
  DEMO_CARE_ANSWERS,
  CARE_PRIORITY_OPTIONS,
} from './data-v0.009.js';

import { companyDashboard, filterClinicalCases, filterProfessionals, scoreTone } from './filtros-v0.007.js';

const TITLES = {
  home: ['Visão geral', 'Cuidado ao longo do tempo'],
  consent: ['Consentimento', 'Transparência antes da primeira resposta'],
  assessment: ['Mapa de cuidado', 'Seis dimensões do funcionamento e necessidades'],
  result: ['Meu resultado', 'Mapa inicial e leitura para conversa de cuidado'],
  pti: ['Plano de cuidado', 'PDC construído em conjunto com a equipe de cuidado'],
  network: ['Rede de cuidado', 'Profissionais da Omint para continuar o cuidado'],
  evolution: ['Evolução', 'Comparação longitudinal do autorrelato'],
  diary: ['Diário de cuidado', 'Registro entre encontros'],
  clinician: ['Painel de cuidado', 'Casos, risco e acompanhamento de cuidado'],
  omint: ['Painel Omint', 'Indicadores agregados e proteção individual'],
  admin: ['Configuração', 'Marca, método, privacidade e rede'],
};

const CARE_TEMPLATES = {
  identidade: {
    difficulty: 'Dependência da aprovação externa e autocrítica.',
    objective: 'Desenvolver maior autonomia e reconhecimento do próprio valor.',
    strategy: 'Explorar a história dos vínculos e as crenças sobre valor pessoal.',
    action: 'Registrar situações em que buscou aprovação e identificar suas necessidades.',
    indicator: 'Maior capacidade de tomar decisões alinhadas aos próprios valores.',
    review: 'Após quatro encontros, conforme necessidade.',
  },
  emocional: {
    difficulty: 'Dificuldade de reconhecer e expressar o que sente sem se justificar.',
    objective: 'Ampliar a capacidade de reconhecer, nomear e expressar emoções.',
    strategy: 'Prática de nomeação emocional e exploração de situações gatilho.',
    action: 'Anotar três momentos do dia e nomear a emoção presente em cada um.',
    indicator: 'Aumento do vocabulário emocional e menos explosões ou silêncios.',
    review: 'Após quatro encontros.',
  },
  cognitivo: {
    difficulty: 'Autocrítica intensa e leitura rígida das situações.',
    objective: 'Flexibilizar crenças autodepreciativas e ampliar interpretações possíveis.',
    strategy: 'Identificar pensamentos automáticos e testar leituras alternativas.',
    action: 'Registrar um pensamento difícil por dia e escrever uma interpretação alternativa.',
    indicator: 'Mais flexibilidade cognitiva e menos autocrítica paralisante.',
    review: 'Após quatro encontros.',
  },
  relacionamentos: {
    difficulty: 'Dificuldade de sustentar limites e expressar necessidades nos vínculos.',
    objective: 'Desenvolver limites saudáveis e relações mais simétricas.',
    strategy: 'Mapear padrões relacionais e ensaiar pedidos e limites pequenos.',
    action: 'Escolher uma situação da semana para dizer não com respeito e registrar o efeito.',
    indicator: 'Menos culpa ao colocar limites e mais clareza nas necessidades.',
    review: 'Após quatro encontros.',
  },
  comportamental: {
    difficulty: 'Rotina desorganizada e evitação de situações desconfortáveis.',
    objective: 'Construir hábitos sustentáveis e reduzir padrões de evitação.',
    strategy: 'Dividir mudanças em passos pequenos e observar o que funciona.',
    action: 'Escolher uma ação de dois minutos por dia e registrar a constância.',
    indicator: 'Aumento da constância e menor paralisação diante do desconforto.',
    review: 'Após quatro encontros.',
  },
  recursos: {
    difficulty: 'Dificuldade de reconhecer e mobilizar recursos pessoais e sociais.',
    objective: 'Ampliar a rede de apoio e a percepção dos próprios recursos.',
    strategy: 'Mapear apoios disponíveis e praticar pedidos de ajuda.',
    action: 'Listar três pessoas ou espaços a quem pode pedir ajuda e escolher um para contatar.',
    indicator: 'Maior uso da rede de apoio e sensação de amparo.',
    review: 'Após quatro encontros.',
  },
};

const careAnswersOf = (state) => ({ ...DEMO_CARE_ANSWERS, ...(state.careAnswers || {}) });

const averageCare = (scores, keys) => {
  const values = keys.map((key) => scores[key]).filter((value) => typeof value === 'number' && Number.isFinite(value));
  return values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null;
};

const priorityLabel = (key) => CARE_PRIORITY_OPTIONS.find((option) => option.key === key)?.label || 'Cuidar de mim';

const careAreasFor = (state, scores) => {
  const care = careAnswersOf(state);
  const mind = averageCare(scores, ['identidade', 'emocional', 'cognitivo', 'relacionamentos']);
  const practices = averageCare(scores, ['emocional', 'relacionamentos']);
  return [
    { key: 'saude-mental', title: 'Saúde mental', score: mind, professional: 'Psicologia', text: 'Apoio para emoções, ansiedade, sobrecarga e momentos difíceis.' },
    { key: 'sono', title: 'Sono e rotina', score: care.sono, professional: 'Psicologia ou terapia do sono', text: 'Ajustes de descanso, pausas e organização da rotina.' },
    { key: 'alimentacao', title: 'Alimentação', score: care.alimentacao, professional: 'Nutrição', text: 'Orientação alimentar possível para mais energia e estabilidade no dia.' },
    { key: 'movimento', title: 'Movimento', score: care.movimento, professional: 'Educação física', text: 'Plano de movimento gradual, respeitando seu condicionamento.' },
    { key: 'prevencao', title: 'Prevenção e acompanhamento', score: 7, professional: 'Clínico geral', text: 'Consultas, exames e acompanhamento preventivo.' },
    { key: 'praticas', title: 'Práticas integrativas', score: practices ?? 7, professional: 'Terapeuta integrativo', text: 'Respiração, relaxamento e práticas complementares de cuidado.' },
  ];
};

const orderedCareAreas = (state, scores) => {
  const priority = state.carePriority;
  return careAreasFor(state, scores).sort((a, b) => {
    if (a.key === priority) return -1;
    if (b.key === priority) return 1;
    return (a.score ?? 10) - (b.score ?? 10);
  });
};

const careIndications = (state, scores, limit = 6) => orderedCareAreas(state, scores).slice(0, limit);
const careFronts = (state, scores, limit = 3) => orderedCareAreas(state, scores).slice(0, limit);

const CARE_TEAM_ORDER = ['p3', 'p4', 'p6', 'p1', 'p5', 'p2'];

const teamMini = (order = ['p3', 'p4', 'p6', 'p1']) => `
  <div class="team-mini">
    ${order.map((id) => {
      const pro = PROFESSIONALS.find((item) => item.id === id);
      if (!pro) return '';
      const initials = pro.name.split(' ').slice(0, 2).map((part) => part[0]).join('');
      return `<div class="team-mini-row"><div class="avatar small">${esc(initials)}</div><div><strong>${esc(pro.role)}</strong><span>${esc(pro.name)} · ${esc(pro.next)}</span></div></div>`;
    }).join('')}
  </div>
  <button class="btn btn-secondary btn-sm mt-2" data-route="network">Ver equipe completa</button>
`;

const MATRIX_LABELS = {
  'altos-baixo': 'Manutenção do bem-estar',
  'altos-moderado': 'Desenvolvimento focal',
  'altos-alto': 'Mobilização de recursos',
  'medios-baixo': 'Prevenção e fortalecimento',
  'medios-moderado': 'Acompanhamento estruturado',
  'medios-alto': 'Intervenção prioritária',
  'baixos-baixo': 'Ampliação de recursos',
  'baixos-moderado': 'Suporte ampliado',
  'baixos-alto': 'Avaliação prioritária',
};

const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const fmt = (value) => value === null || value === undefined ? '—' : Number(value).toFixed(1).replace('.', ',');

const allItemIds = PILLARS.flatMap((pillar) =>
  pillar.items.map((_, index) => `${pillar.key}_${index + 1}`),
);

export function effectiveAnswers(state) {
  const hasAny = allItemIds.some((id) => state.answers[id] !== undefined);
  if (!hasAny) return { ...DEMO_ANSWERS, ...state.answers };
  const merged = { ...state.answers };
  for (const id of allItemIds) if (merged[id] === undefined) merged[id] = 5;
  if (merged.safety_1 === undefined) merged.safety_1 = 0;
  if (merged.safety_2 === undefined) merged.safety_2 = 0;
  return merged;
}

export function scoresOf(answers) {
  const result = {};
  for (const pillar of PILLARS) {
    const values = pillar.items
      .map((_, index) => answers[`${pillar.key}_${index + 1}`])
      .filter((value) => typeof value === 'number' && Number.isFinite(value));
    result[pillar.key] = values.length
      ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10
      : null;
  }
  return result;
}

export function overallOf(scores) {
  const values = Object.values(scores).filter((value) => typeof value === 'number' && Number.isFinite(value));
  return values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null;
}

export function riskOf(scores, answers) {
  if (Number(answers.safety_1) === 1 || Number(answers.safety_2) === 1) return 'alto';
  const values = Object.values(scores).filter((value) => typeof value === 'number' && Number.isFinite(value));
  if (!values.length) return 'pendente';
  if (Math.min(...values) < 4) return 'moderado';
  return 'baixo';
}

export function riskTone(risk) {
  if (risk === 'alto') return 'risk';
  if (risk === 'moderado') return 'warn';
  if (risk === 'pendente') return 'neutral';
  return 'good';
}

export function riskLabel(risk) {
  if (risk === 'alto') return 'Risco alto';
  if (risk === 'moderado') return 'Atenção';
  if (risk === 'pendente') return 'Sem dados';
  return 'Sem alerta';
}

const scaleLabelOf = (value) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return 'Sem resposta';
  if (value < 3) return 'Muita dificuldade';
  if (value < 5) return 'Dificuldade na maioria das situações';
  if (value < 7) return 'Consigo em algumas situações';
  if (value < 9) return 'Consigo na maioria das situações';
  return 'Consigo de forma consistente';
};

const pill = (label, tone, extra = '') =>
  `<span class="pill pill-${tone} ${extra}">${esc(label)}</span>`;

const navItem = (route, label, active) =>
  `<a class="nav-link ${active ? 'active' : ''}" href="#/${route}" data-route="${route}" ${active ? 'aria-current="page"' : ''}><span class="dot"></span>${label}</a>`;

const navButton = (action, key, value, label, active = false) =>
  `<button type="button" class="nav-link ${active ? 'active' : ''}" data-action="${action}" data-${key}="${value}" ${active ? 'aria-pressed="true"' : ''}><span class="dot"></span>${label}</button>`;

export function navHTML(route, perspective = 'colaborador', clinicianTab = 'mapa') {
  if (perspective === 'clinica') {
    return `
      <div class="nav-group">
        <p class="nav-label">Visão da equipe</p>
        ${navItem('clinician', 'Painel de cuidado', clinicianTab === 'mapa')}
      </div>
      <div class="nav-group">
        <p class="nav-label">Caso selecionado</p>
        ${navButton('case-tab', 'tab', 'historia', 'História de vida', clinicianTab === 'historia')}
        ${navButton('case-tab', 'tab', 'formulacao', 'Formulação do cuidado', clinicianTab === 'formulacao')}
        ${navButton('case-tab', 'tab', 'pti', 'Plano de cuidado', clinicianTab === 'pti')}
        ${navButton('case-tab', 'tab', 'evolucao', 'Evolução', clinicianTab === 'evolucao')}
        ${navButton('case-tab', 'tab', 'ia', 'Assistente de cuidado', clinicianTab === 'ia')}
      </div>
    `;
  }
  if (perspective === 'empresa') {
    return `
      <div class="nav-group">
        <p class="nav-label">Visão da empresa</p>
        ${navItem('omint', 'Painel geral', route === 'omint')}
        ${navButton('company-section', 'section', 'omint-indicadores', 'Mapa e indicadores')}
        ${navButton('company-section', 'section', 'omint-empresas', 'Empresas clientes')}
      </div>
    `;
  }
  if (perspective === 'administracao') {
    return `
      <div class="nav-group">
        <p class="nav-label">Administração</p>
        ${navItem('admin', 'Configuração', route === 'admin')}
      </div>
    `;
  }
  return `
    <div class="nav-group">
      <p class="nav-label">Minha jornada</p>
      ${navItem('home', 'Início', route === 'home')}
      ${navItem('consent', 'Consentimento', route === 'consent')}
      ${navItem('assessment', 'Mapa de cuidado', route === 'assessment')}
      ${navItem('result', 'Meu resultado', route === 'result')}
      ${navItem('pti', 'Meu plano', route === 'pti')}
      ${navItem('network', 'Rede de cuidado', route === 'network')}
      ${navItem('evolution', 'Minha evolução', route === 'evolution')}
      ${navItem('diary', 'Diário de cuidado', route === 'diary')}
    </div>
  `;
}

export function titleOf(route) {
  return TITLES[route] || TITLES.home;
}

const radarSVG = (scores) => {
  if (PILLARS.some((pillar) => scores[pillar.key] === null || scores[pillar.key] === undefined)) {
    return '<div class="radar-wrap"><div class="empty">O gráfico completo aparece quando há pelo menos uma resposta em cada dimensão. As respostas disponíveis continuam nas barras.</div></div>';
  }
  const size = 360;
  const cy = 172;
  const cx = 180;
  const radius = 116;
  const keys = PILLARS.map((pillar) => pillar.key);
  const angle = (index) => -Math.PI / 2 + (index * 2 * Math.PI) / keys.length;
  const point = (index, value) => [
    cx + Math.cos(angle(index)) * radius * (value / 10),
    cy + Math.sin(angle(index)) * radius * (value / 10),
  ];
  const grid = [2, 4, 6, 8, 10]
    .map(
      (value) =>
        `<polygon points="${keys.map((_, index) => point(index, value).join(',')).join(' ')}" class="radar-grid"/>`,
    )
    .join('');
  const axes = keys
    .map((_, index) => {
      const [x, y] = point(index, 10);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radar-axis"/>`;
    })
    .join('');
  const area = `<polygon points="${keys
    .map((key, index) => point(index, scores[key] || 0).join(','))
    .join(' ')}" class="radar-area"/>`;
  const dots = keys
    .map((key, index) => {
      const [x, y] = point(index, scores[key] || 0);
      return `<circle cx="${x}" cy="${y}" r="4" class="radar-point"/>`;
    })
    .join('');
  const labels = keys
    .map((_, index) => {
      const pillar = PILLARS[index];
      const [x, y] = point(index, 11.8);
      const cos = Math.cos(angle(index));
      const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
      return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="radar-label">${pillar.short}</text>`;
    })
    .join('');
  return `<div class="radar-wrap"><div class="radar"><svg viewBox="0 0 ${size} 350" role="img" aria-label="Mapa das seis dimensões psicológicas">${grid}${axes}${area}${dots}${labels}</svg></div></div>`;
};

const sparkSVG = (values, color) => {
  const width = 190;
  const height = 54;
  const pad = 6;
  const points = values.map((value, index) => {
    const x = pad + (index * (width - pad * 2)) / (values.length - 1);
    const y = height - pad - (value / 10) * (height - pad * 2);
    return [x, y];
  });
  const line = points.map((point) => point.join(',')).join(' ');
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;
  const last = points[points.length - 1];
  return `<div class="spark"><svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Evolução da dimensão"><polygon points="${area}" class="spark-area"/><polyline points="${line}" class="spark-line" style="stroke:${color}"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" class="spark-dot" style="fill:${color}"/></svg></div>`;
};

const evolutionSeries = (key, current) => {
  const start = Math.max(0, current - 2.4);
  const curve = [0, 0.5, 0.9, 1.7, 2.4];
  return curve.map((step) => Math.min(10, Math.max(0, Math.round((start + step) * 10) / 10)));
};

const readingText = (scores) => {
  const ordered = [...PILLARS]
    .filter((pillar) => typeof scores[pillar.key] === 'number' && Number.isFinite(scores[pillar.key]))
    .sort((a, b) => scores[a.key] - scores[b.key]);
  if (!ordered.length) return 'Ainda não há respostas suficientes para uma leitura das dimensões.';
  if (ordered.length === 1) return `A dimensão respondida foi ${ordered[0].name} (${fmt(scores[ordered[0].key])}). A leitura deve ser conversada com a equipe de cuidado.`;
  const lowest = ordered.slice(0, 3).map((pillar) => `${pillar.name} (${fmt(scores[pillar.key])})`);
  const highest = ordered[ordered.length - 1];
  return `As dimensões com maior dificuldade percebida são ${lowest.join(', ')}. ${highest.name} aparece como recurso mais preservado (${fmt(scores[highest.key])}). Esses são temas possíveis para conversa e cuidado, não conclusões automáticas.`;
};

const carePlanFor = (scores) => {
  const ordered = [...PILLARS]
    .filter((pillar) => typeof scores[pillar.key] === 'number' && Number.isFinite(scores[pillar.key]))
    .sort((a, b) => scores[a.key] - scores[b.key]);
  return ordered.slice(0, 2).map((pillar) => ({
    pillar,
    score: scores[pillar.key],
    template: CARE_TEMPLATES[pillar.key] || CARE_TEMPLATES.emocional,
  }));
};

const scoreLegend = () => `
  <div class="range-legend" aria-label="Legenda das cores do autorrelato">
    <span><i class="legend-dot tone-risk"></i>0 a 3,9 · maior dificuldade</span>
    <span><i class="legend-dot tone-warn"></i>4 a 6,9 · atenção</span>
    <span><i class="legend-dot tone-good"></i>7 a 10 · percepção positiva</span>
  </div>
  <p class="range-note">Faixas visuais demonstrativas. Não determinam risco nem diagnóstico.</p>
`;

const barRow = (label, value, max = 10, tone = scoreTone(value), suffix = '') => `
  <div class="bar-row">
    <span>${esc(label)}</span>
    <div class="bar-track"><div class="bar-fill tone-${esc(tone)}" style="width:${value === null || value === undefined ? 0 : Math.max(0, Math.min(100, (value / max) * 100))}%"></div></div>
    <span class="bar-value">${fmt(value)}${value === null || value === undefined ? '' : suffix}</span>
  </div>
`;

const scoreCard = (pillar, value) => `
  <div class="score-card">
    <div class="score-label">${esc(pillar.name)}</div>
    <div class="score-value">${fmt(value)}${value === null || value === undefined ? '' : '<small>/10</small>'}</div>
    <div class="score-bar"><span class="tone-${scoreTone(value)}" style="width:${value === null || value === undefined ? 0 : Math.max(0, Math.min(100, value * 10))}%"></span></div>
    <div class="score-note">${esc(scaleLabelOf(value))}</div>
  </div>
`;

const proCard = (pro) => `
  <article class="pro-card">
    <div class="avatar">${esc(pro.name.split(' ').slice(0, 2).map((part) => part[0]).join(''))}</div>
    <div class="pro-body">
      <h3>${esc(pro.name)}</h3>
      <p class="pro-role">${esc(pro.role)} · ${esc(pro.credential)}</p>
      <div class="tags">${pro.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
      <p class="pro-bio">${esc(pro.bio)}</p>
      <div class="pro-foot">
        <span class="pro-next">${esc(pro.next)} · ${esc(pro.mode)}</span>
        <div class="pro-actions">
          <button class="btn btn-primary btn-sm" data-action="contact-pro" data-pro="${pro.id}">WhatsApp</button>
          ${pro.calendar ? `<button class="btn btn-secondary btn-sm" data-action="schedule-pro" data-pro="${pro.id}">Agenda</button>` : ''}
        </div>
      </div>
    </div>
  </article>
`;

const moodDots = (value) =>
  `<span class="mood">${[1, 2, 3, 4, 5].map((index) => `<i class="${index <= value ? 'on' : ''}"></i>`).join('')}</span>`;

const matrixHTML = (impact, resources) => {
  const resourceKey = { alto: 'altos', medio: 'medios', baixo: 'baixos' }[resources] || resources;
  const rows = [
    { key: 'altos', label: 'Recursos altos' },
    { key: 'medios', label: 'Recursos médios' },
    { key: 'baixos', label: 'Recursos baixos' },
  ];
  const columns = [
    { key: 'baixo', label: 'Impacto baixo' },
    { key: 'moderado', label: 'Impacto moderado' },
    { key: 'alto', label: 'Impacto alto' },
  ];
  const head = `<div class="matrix-label">Recursos / impacto</div>${columns
    .map((column) => `<div class="matrix-label">${column.label}</div>`)
    .join('')}`;
  const body = rows
    .map((row) => {
      const cells = columns
        .map((column) => {
          const active = row.key === resourceKey && column.key === impact;
          return `<div class="matrix-cell ${active ? 'active' : ''}">${active ? '<span class="marker"></span>' : ''}${MATRIX_LABELS[`${row.key}-${column.key}`]}</div>`;
        })
        .join('');
      return `<div class="matrix-label">${row.label}</div>${cells}`;
    })
    .join('');
  return `<div class="matrix">${head}${body}</div>`;
};

const clinicalCase = (state, visible = CASES) => visible.find((item) => item.id === state.selectedCase) || visible[0] || null;

const caseTabs = (state) => {
  const tabs = [
    ['mapa', 'Mapa'],
    ['historia', 'História'],
    ['formulacao', 'Formulação'],
    ['pti', 'PDC'],
    ['evolucao', 'Evolução'],
    ['ia', 'Assistente de cuidado'],
  ];
  return `<div class="tabs">${tabs
    .map(
      ([key, label]) =>
        `<button class="tab ${state.clinicianTab === key ? 'active' : ''}" data-action="case-tab" data-tab="${key}">${label}</button>`,
    )
    .join('')}</div>`;
};

const caseTabContent = (state, item) => {
  if (state.clinicianTab === 'historia') {
    return `<div class="history-grid">${ANAMNESE_DIMENSIONS.map((dimension) => {
      const text = item.history[dimension.key] || 'Sem registro.';
      return `<div class="history-item"><strong>${esc(dimension.name)}</strong><p>${esc(text)}</p></div>`;
    }).join('')}</div>`;
  }
  if (state.clinicianTab === 'formulacao') {
    return `
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Formulação do cuidado</h3><p class="card-text">Integração das informações e hipóteses de cuidado. Não é diagnóstico automático.</p></div>${pill('Rascunho de cuidado', 'neutral')}</div>
        <textarea class="note-box" data-formulation="${item.id}" aria-label="Formulação do cuidado">${esc(state.formulations?.[item.id] ?? item.formulation)}</textarea>
        <div class="actions mt-2"><button class="btn btn-primary btn-sm" data-action="save-formulation">Salvar rascunho</button><button class="btn btn-secondary btn-sm" data-action="toast" data-message="Observação registrada na demonstração.">Registrar observação</button></div>
      </div>
      <div class="disclaimer mt-2">A formulação é uma hipótese de trabalho do profissional, construída com a pessoa. Ela não substitui avaliação, supervisão ou julgamento profissional.</div>
    `;
  }
  if (state.clinicianTab === 'pti') {
    return `<div class="pti-grid">${item.pti
      .map(
        (plan) => `
        <article class="pti-card">
          <div class="pti-dim">${esc(plan.dimension)}</div>
          <h3>Plano de cuidado individual</h3>
          <div class="pti-meta">
            <div><span>Dificuldade relatada</span><strong>${esc(plan.difficulty)}</strong></div>
            <div><span>Objetivo de cuidado</span><strong>${esc(plan.objective)}</strong></div>
            <div><span>Estratégia de cuidado</span><strong>${esc(plan.strategy)}</strong></div>
            <div><span>Ação entre encontros</span><strong>${esc(plan.action)}</strong></div>
            <div><span>Indicador de evolução</span><strong>${esc(plan.indicator)}</strong></div>
            <div><span>Revisão</span><strong>${esc(plan.review)}</strong></div>
          </div>
        </article>
      `,
      )
      .join('')}</div>
      <div class="card card-pad mt-2">
        <div class="card-head"><div><h3 class="card-title">Outras indicações de cuidado</h3><p class="card-text">A equipe pode combinar diferentes frentes além da terapia.</p></div>${pill('Multiprofissional', 'good')}</div>
        <div class="consent-list">
          ${careIndications(state, item.scores, 6).map((indication, index) => `<div class="consent-item"><span class="num">${index + 1}</span><div><strong>${esc(indication.title)}</strong><span>${esc(indication.text)} Profissional: ${esc(indication.professional)}.</span></div></div>`).join('')}
        </div>
      </div>`;
  }
  if (state.clinicianTab === 'evolucao') {
    return `
      <div class="spark-grid">${PILLARS.map((pillar) => {
        const current = item.scores[pillar.key];
        const series = evolutionSeries(pillar.key, current);
        return `<div class="spark-card"><h4>${esc(pillar.name)}</h4><div class="spark-meta"><strong>${fmt(current)}</strong><span>de 10</span></div>${sparkSVG(series, pillar.color)}</div>`;
      }).join('')}</div>
      <div class="disclaimer mt-2">A evolução não precisa ser linear. Em alguns momentos, o aumento da consciência sobre o sofrimento pode reduzir a pontuação sem representar piora.</div>
      <div class="card card-pad mt-2"><div class="card-head"><div><h3 class="card-title">Diário de cuidado</h3><p class="card-text">Registros entre encontros enviados pela pessoa.</p></div></div>${item.diary
        .map(
          (entry) => `<div class="diary-entry mt-1"><div class="diary-entry-top"><strong>${esc(entry.date)}</strong>${moodDots(entry.mood)}</div><p>${esc(entry.note)}</p></div>`,
        )
        .join('')}</div>
    `;
  }
  if (state.clinicianTab === 'ia') {
    return `
      <div class="ai-box">
        <h3>Assistente de cuidado · organização para revisão</h3>
        <p>${esc(item.aiSummary)}</p>
        <div class="ai-disclaimer">Rascunho gerado para revisão do profissional. A IA não diagnostica, não interpreta traumas como fatos e não define tratamento. A decisão é humana.</div>
        <div class="actions mt-2"><button class="btn btn-primary btn-sm" data-action="generate-ai">Gerar nova síntese</button><button class="btn btn-secondary btn-sm" data-action="toast" data-message="Síntese enviada para a supervisão (demonstração).">Enviar para supervisão</button></div>
      </div>
      <div class="card card-pad mt-2"><div class="card-head"><div><h3 class="card-title">Observação do profissional</h3><p class="card-text">Registro privado do profissional.</p></div></div><textarea class="note-box" data-note="${item.id}" placeholder="Escreva uma observação do encontro..."></textarea><div class="actions mt-2"><button class="btn btn-primary btn-sm" data-action="save-note">Salvar observação</button></div></div>
    `;
  }
  return `
    <div class="result-grid">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Mapa das dimensões</h3><p class="card-text">Autorrelato das últimas duas semanas. Escala de 0 a 10.</p></div>${pill(riskLabel(item.risk), riskTone(item.risk))}</div>
        ${radarSVG(item.scores)}
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Leitura para o cuidado</h3><p class="card-text">Temas para conversa e cuidado, não diagnóstico.</p></div></div>
        <div class="bars">${PILLARS.map((pillar) => barRow(pillar.name, item.scores[pillar.key])).join('')}</div>
        ${scoreLegend()}
        <div class="disclaimer mt-2">${esc(readingText(item.scores))}</div>
      </div>
    </div>
    ${item.safety ? `<div class="risk-alert mt-2"><h3>Risco positivo registrado</h3><p>Este caso exige contato humano prioritário e avaliação específica de risco. A matriz de necessidades não substitui esse protocolo.</p><div class="actions"><button class="btn btn-danger btn-sm" data-action="show-risk-protocol">Ver protocolo de risco</button></div></div>` : ''}
    <div class="card card-pad mt-2">
      <div class="card-head"><div><h3 class="card-title">Matriz de necessidades de cuidado</h3><p class="card-text">Organiza cuidado e recursos. Não é escala diagnóstica nem protocolo de risco.</p></div></div>
      ${matrixHTML(item.impact, item.resources)}
      <div class="disclaimer mt-2">Situações de risco, violência ou comprometimento grave do funcionamento exigem avaliação específica, independentemente da posição na matriz.</div>
    </div>
  `;
};

export function renderHome(state) {
  return `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <span class="hero-kicker">Seu espaço de cuidado · Omint</span>
          <h1>Um espaço para olhar para você.</h1>
          <p>Conheça seu momento, seus hábitos e sua rede de apoio. A partir disso, você e a equipe de cuidado montam um plano com o que faz sentido para a sua vida.</p>
          <div class="hero-actions">
            <button class="btn btn-primary" data-route="consent">Começar minha jornada</button>
            <button class="btn btn-secondary" data-route="result">Ver resultado de exemplo</button>
          </div>
        </div>
        <div class="hero-card">
          <div class="hero-care-heading">
            <span class="hero-care-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/><path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"/></svg></span>
            <div><span class="hero-care-label">Um espaço de escuta</span><h3>Uma conversa começa por aqui.</h3></div>
          </div>
          <p>Esta avaliação organiza sua percepção em seis dimensões para apoiar a conversa com um profissional. Seu resultado é um ponto de partida, não um diagnóstico.</p>
          <div class="hero-stats">
            <div class="hero-stat"><strong>6</strong><span>dimensões</span></div>
            <div class="hero-stat"><strong>30</strong><span>afirmações</span></div>
            <div class="hero-stat"><strong>3</strong><span>hábitos de cuidado</span></div>
          </div>
        </div>
      </div>
    </section>

    <div class="persona-grid">
      <button class="persona-card" data-action="care-path" data-priority="sono"><span class="persona-icon">01</span><strong>Dormir melhor</strong><span>Um check-up rápido e um plano para o seu sono.</span></button>
      <button class="persona-card" data-action="care-path" data-priority="alimentacao"><span class="persona-icon">02</span><strong>Alimentar melhor</strong><span>Orientação possível para mais energia no dia.</span></button>
      <button class="persona-card" data-action="care-path" data-priority="movimento"><span class="persona-icon">03</span><strong>Movimentar o corpo</strong><span>Um começo possível, sem cobrança e no seu ritmo.</span></button>
      <button class="persona-card" data-action="care-path" data-priority="saude-mental"><span class="persona-icon">04</span><strong>Cuidar da mente</strong><span>Um espaço para emoções, vínculos e sobrecarga.</span></button>
    </div>

    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">O que você vai encontrar no cuidado</h3><p class="card-text">Seis dimensões do momento atual e um check-up rápido de sono, alimentação e movimento.</p></div></div>
        <div class="consent-list">${PILLARS.map((pillar, index) => `<div class="consent-item"><span class="num">${index + 1}</span><div><strong>${esc(pillar.name)}</strong><span>${esc(pillar.description)}</span></div></div>`).join('')}</div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Cuidado, privacidade e confiança</h3><p class="card-text">Uma proposta de acompanhamento centrada na pessoa.</p></div>${pill('Supervisão humana', 'good')}</div>
        <div class="consent-list">
          <div class="consent-item"><span class="num">1</span><div><strong>Não é diagnóstico</strong><span>As pontuações não estabelecem diagnóstico, gravidade ou tratamento automático.</span></div></div>
          <div class="consent-item"><span class="num">2</span><div><strong>Privacidade planejada</strong><span>Na versão final, seus dados individuais serão restritos a você e à equipe de cuidado autorizada.</span></div></div>
          <div class="consent-item"><span class="num">3</span><div><strong>Equipe multiprofissional</strong><span>Psicologia, nutrição, movimento, clínico geral e práticas integrativas, conforme sua necessidade.</span></div></div>
        </div>
        <div class="prototype-note mt-2">Demonstração com dados fictícios. A troca de visão não é um login nem uma proteção de acesso real.</div>
      </div>
    </div>
  `;
}

export function renderConsent() {
  return `
    <div class="page-head">
      <div>
        <p class="eyebrow">Antes de começar</p>
        <h1 class="page-title">Seu cuidado começa com transparência.</h1>
        <p class="page-sub">Este é um protótipo demonstrativo. Nenhum dado real é enviado ou armazenado em servidor. Ainda assim, o fluxo de consentimento já mostra como o produto trataria dado sensível de saúde.</p>
      </div>
      <div class="actions"><button class="btn btn-secondary" data-route="home">Voltar</button><button class="btn btn-primary" data-action="start-assessment">Começar avaliação</button></div>
    </div>
    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">O que você precisa saber</h3><p class="card-text">Textos curtos, em linguagem clara, antes da primeira resposta.</p></div></div>
        <div class="consent-list">
          <div class="consent-item"><span class="num">1</span><div><strong>Para que serve</strong><span>Organizar a compreensão do seu funcionamento e necessidades, apoiar a conversa de cuidado e acompanhar sua evolução. Não é diagnóstico.</span></div></div>
          <div class="consent-item"><span class="num">2</span><div><strong>Quem vê</strong><span>Você e a equipe de cuidado autorizada da Omint. Sua empresa vê apenas números agregados, sem nome, resposta ou dimensão individual.</span></div></div>
          <div class="consent-item"><span class="num">3</span><div><strong>Por quanto tempo</strong><span>O prazo de guarda e a política de retenção serão definidos com a Omint. Você poderá solicitar acesso, correção e exclusão.</span></div></div>
          <div class="consent-item"><span class="num">4</span><div><strong>Seu direito</strong><span>Você pode pular perguntas, interromper a qualquer momento e revogar o consentimento. Em situação de risco, o protocolo de cuidado é acionado.</span></div></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Consentimento</h3><p class="card-text">Leia e marque o aceite para seguir.</p></div>${pill('LGPD', 'neutral')}</div>
        <label class="check-row"><input type="checkbox" id="consent-check"><span>Li e concordo com o uso das minhas respostas para mapeamento de cuidado e acompanhamento de cuidado, nos termos acima. Entendo que este é um protótipo demonstrativo.</span></label>
        <div class="disclaimer mt-2">Este protótipo não substitui avaliação de saúde, diagnóstico ou tratamento. Em caso de risco imediato, procure ajuda: CVV 188, SAMU 192 ou emergência local.</div>
        <div class="actions mt-2"><button class="btn btn-primary" data-action="start-assessment">Continuar para o mapa</button></div>
      </div>
    </div>
  `;
}

export function renderAssessment(state) {
  const step = Math.min(8, Math.max(0, state.step || 0));
  const total = 9;
  const progress = Math.round(((step + 1) / total) * 100);

  if (step === 0) {
    const care = careAnswersOf(state);
    const priority = state.carePriority
      ? `<span class="pill pill-neutral">Prioridade: ${esc(priorityLabel(state.carePriority))}</span>`
      : '';
    return `
      <div class="page-head">
        <div><p class="eyebrow">Check-up de cuidado · etapa 1 de ${total}</p><h1 class="page-title">Como estão seu sono, sua alimentação e seu movimento?</h1><p class="page-sub">Três perguntas rápidas para o plano começar pelo que mais pesa no seu dia. Depois, você segue para o mapa de cuidado.</p>${priority}</div>
        <div class="actions"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="assessment-next">Continuar</button></div>
      </div>
      <div class="assessment-head"><div class="progress"><div class="progress-bar" style="width:${progress}%"></div></div><span class="small muted">1 de ${total}</span></div>
      <div class="pillar-step">
        <div><h2>Seu check-up de cuidado</h2><p>Não existe resposta certa. Escolha o que mais se parece com as últimas duas semanas. Se quiser, preencha um exemplo para ver o plano completo.</p></div>
        <div class="actions"><button class="btn btn-secondary btn-sm" data-action="demo-fill">Preencher exemplo</button></div>
      </div>
      <div class="items">
        ${CARE_QUESTIONS.map((question) => {
          const value = care[question.key];
          return `<div class="item"><div class="item-top"><div class="item-text">${esc(question.question)}</div><div class="item-value" data-care-value="${question.key}">${value}</div></div><div class="item-scale"><input type="range" min="0" max="10" step="1" value="${value}" data-care="${question.key}" aria-label="${esc(question.question)}"></div><div class="scale-labels"><span>0 · ${esc(question.low)}</span><span>10 · ${esc(question.high)}</span></div></div>`;
        }).join('')}
      </div>
      <div class="actions mt-2"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="assessment-next">Continuar para o mapa</button><button class="btn btn-ghost" data-action="demo-result">Ver resultado agora</button></div>
    `;
  }

  if (step >= 1 && step <= PILLARS.length) {
    const pillar = PILLARS[step - 1];
    const items = pillar.items
      .map((text, index) => {
        const id = `${pillar.key}_${index + 1}`;
        const raw = state.answers[id];
        const isNA = raw === null;
        const value = typeof raw === 'number' ? raw : 5;
        return `
          <div class="item">
            <div class="item-top"><div class="item-text">${esc(text)}</div><div class="item-value" data-value-for="${id}">${isNA ? 'N/A' : value}</div></div>
            <div class="item-scale">
              <input type="range" min="0" max="10" step="1" value="${value}" data-answer="${id}" ${isNA ? 'disabled' : ''} aria-label="${esc(text)}">
              <label class="na-toggle"><input type="checkbox" data-na="${id}" ${isNA ? 'checked' : ''}> Não se aplica</label>
            </div>
            <div class="scale-labels"><span>0 · muita dificuldade</span><span>10 · consigo de forma consistente</span></div>
          </div>
        `;
      })
      .join('');
    return `
      <div class="page-head">
        <div><p class="eyebrow">Mapa de cuidado · etapa ${step + 1} de ${total}</p><h1 class="page-title">${esc(pillar.name)}</h1><p class="page-sub">${esc(pillar.description)} Considere as últimas duas semanas. Não existe resposta certa; existe a sua percepção.</p></div>
        <div class="actions"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="assessment-next">Continuar</button></div>
      </div>
      <div class="assessment-head"><div class="progress"><div class="progress-bar" style="width:${progress}%"></div></div><span class="small muted">${step + 1} de ${total}</span></div>
      <div class="pillar-step">
        <div><h2>${esc(pillar.short)}</h2><p>Pense no seu dia a dia e escolha o quanto consegue realizar cada afirmação. Se algo não se aplica à sua vida, marque "Não se aplica".</p></div>
        <div class="actions"><button class="btn btn-secondary btn-sm" data-action="demo-fill">Preencher exemplo</button></div>
      </div>
      <div class="items">${items}</div>
      <div class="scale-legend">${SCALE.map((entry) => `<span>${entry.min}-${entry.max} · ${esc(entry.label)}</span>`).join('')}</div>
      <div class="actions mt-2"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="assessment-next">Continuar para ${step === PILLARS.length ? 'segurança' : 'próxima dimensão'}</button><button class="btn btn-ghost" data-action="demo-result">Ver resultado agora</button></div>
    `;
  }

  if (step === 7) {
    const question = (item) => {
      const value = Number(state.answers[item.id] || 0);
      return `
        <div class="item">
          <div class="item-top"><div class="item-text">${esc(item.text)}</div>${pill(value ? 'Sim' : 'Não', value ? 'risk' : 'good')}</div>
          <div class="actions mt-1">
            <button class="btn ${value === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="safety-answer" data-id="${item.id}" data-value="0">Não</button>
            <button class="btn ${value === 1 ? 'btn-danger' : 'btn-secondary'} btn-sm" data-action="safety-answer" data-id="${item.id}" data-value="1">Sim</button>
          </div>
        </div>
      `;
    };
    return `
      <div class="page-head">
        <div><p class="eyebrow">Mapa de cuidado · etapa 8 de ${total}</p><h1 class="page-title">Checagem de segurança</h1><p class="page-sub">Estas perguntas não fazem parte das seis dimensões da avaliação. Elas existem para acionar cuidado humano quando necessário. Responda com sinceridade.</p></div>
        <div class="actions"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="assessment-next">Continuar</button></div>
      </div>
      <div class="assessment-head"><div class="progress"><div class="progress-bar" style="width:${progress}%"></div></div><span class="small muted">8 de ${total}</span></div>
      <div class="disclaimer">Se você está em risco imediato, ligue agora para o CVV 188, SAMU 192 ou procure o serviço de emergência mais próximo. Este protótipo não é um canal de emergência.</div>
      <div class="items">${SAFETY_ITEMS.map(question).join('')}</div>
      <div class="actions mt-2"><button class="btn btn-secondary" data-action="demo-risk">Simular cenário de risco</button><button class="btn btn-primary" data-action="assessment-next">Continuar</button></div>
    `;
  }

  return `
    <div class="page-head">
      <div><p class="eyebrow">Mapa de cuidado · etapa 9 de ${total}</p><h1 class="page-title">Um espaço para a sua história</h1><p class="page-sub">O mapeamento combina números e escuta. Estas três perguntas são opcionais e ajudam o profissional a compreender o contexto antes da primeira conversa.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-action="assessment-back">Voltar</button><button class="btn btn-primary" data-action="finish-assessment">Concluir mapa</button></div>
    </div>
    <div class="assessment-head"><div class="progress"><div class="progress-bar" style="width:100%"></div></div><span class="small muted">9 de ${total}</span></div>
    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Sua história, com suas palavras</h3><p class="card-text">Não precisa ser completo. Você pode pular e conversar depois.</p></div><button class="btn btn-secondary btn-sm" data-action="demo-anamnese">Preencher exemplo</button></div>
        <div class="consent-list">
          ${DEMO_ANAMNESE_QUESTIONS.map(
            (question) => `<div class="consent-item"><span class="num">?</span><div style="width:100%"><strong>${esc(question.label)}</strong><textarea class="note-box mt-1" data-anamnese="${question.key}" placeholder="${esc(question.placeholder)}">${esc(state.anamnese?.[question.key] || '')}</textarea></div></div>`,
          ).join('')}
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">O que acontece depois</h3><p class="card-text">O mapa não fecha diagnóstico. Ele organiza temas para a conversa de cuidado.</p></div>${pill('Supervisão humana', 'good')}</div>
        <div class="consent-list">
          <div class="consent-item"><span class="num">1</span><div><strong>Resultado imediato</strong><span>Você vê as seis dimensões e uma leitura inicial em linguagem simples.</span></div></div>
          <div class="consent-item"><span class="num">2</span><div><strong>PDC compartilhado</strong><span>A equipe de cuidado transforma os temas em objetivos, estratégias e ações entre encontros.</span></div></div>
          <div class="consent-item"><span class="num">3</span><div><strong>Rede de cuidado</strong><span>Se fizer sentido, você é encaminhado para um profissional da rede Omint.</span></div></div>
          <div class="consent-item"><span class="num">4</span><div><strong>Reavaliação</strong><span>Em 30, 60 e 90 dias, você compara sua percepção e ajusta o plano.</span></div></div>
        </div>
        <div class="actions mt-2"><button class="btn btn-primary" data-action="finish-assessment">Concluir e ver resultado</button><button class="btn btn-ghost" data-action="skip-anamnese">Pular por agora</button></div>
      </div>
    </div>
  `;
}

export function renderResult(state) {
  const answers = effectiveAnswers(state);
  const scores = scoresOf(answers);
  const overall = overallOf(scores);
  const risk = riskOf(scores, answers);
  const riskAlert = risk === 'alto'
    ? `<div class="risk-alert"><h3>Precisamos falar com você agora.</h3><p>Suas respostas indicam a necessidade de contato humano prioritário. A equipe de cuidado foi notificada nesta demonstração. Se você está em risco imediato, ligue para o CVV 188 ou para o SAMU 192.</p><div class="actions"><button class="btn btn-danger btn-sm" data-action="show-risk-protocol">Ver protocolo de risco</button><button class="btn btn-secondary btn-sm" data-action="contact-pro" data-pro="p1">Falar com profissional</button></div></div>`
    : `<div class="disclaimer">Este resultado é uma leitura inicial de autorrelato. Ele não fecha diagnóstico, não mede gravidade de transtorno e não indica tratamento por si só. A conversa com um profissional é o próximo passo.</div>`;
  const anamnesisDone = Object.values(state.anamnese || {}).some((value) => String(value || '').trim());
  return `
    <div class="page-head">
      <div><p class="eyebrow">Plano de cuidado inicial</p><h1 class="page-title">Seu plano de cuidado começa aqui.</h1><p class="page-sub">${overall === null ? 'Ainda não há uma média disponível.' : `Média geral de ${fmt(overall)}/10.`} ${anamnesisDone ? 'Sua história também foi registrada para a conversa de cuidado.' : 'Você pode complementar sua história depois, com a equipe de cuidado.'}</p></div>
      <div class="actions"><button class="btn btn-secondary" data-route="assessment">Revisar respostas</button><button class="btn btn-primary" data-route="pti">Ver meu plano de cuidado</button></div>
    </div>
    <div class="care-front-grid">
      ${careFronts(state, scores, 3).map((area, index) => `<article class="care-front-card"><span class="care-front-index">0${index + 1}</span><div><strong>${esc(area.title)}</strong><p>${esc(area.text)}</p><span class="pill pill-neutral">${esc(area.professional)}</span></div></article>`).join('')}
    </div>
    <div class="prototype-note">Sugestões iniciais de cuidado. A equipe ajusta as prioridades com você. A prevenção também faz parte: consultas, exames e acompanhamento com clínico geral.</div>
    <div class="result-grid">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Detalhes do seu mapa</h3><p class="card-text">As seis dimensões do autorrelato, como apoio para a conversa.</p></div>${pill(riskLabel(risk), riskTone(risk))}</div>
        ${radarSVG(scores)}
        <div class="score-grid mt-2">${PILLARS.map((pillar) => scoreCard(pillar, scores[pillar.key])).join('')}</div>
        ${scoreLegend()}
      </div>
      <div style="display:flex;flex-direction:column;gap:16px">
        ${riskAlert}
        <div class="card card-pad">
          <div class="card-head"><div><h3 class="card-title">Possível leitura de cuidado</h3><p class="card-text">Temas para conversa e cuidado, não diagnóstico.</p></div></div>
          <p class="card-text">${esc(readingText(scores))}</p>
          <div class="bars mt-2">${PILLARS.map((pillar) => barRow(pillar.short, scores[pillar.key])).join('')}</div>
        </div>
        <div class="card card-pad">
          <div class="card-head"><div><h3 class="card-title">Sua equipe de cuidado</h3><p class="card-text">Psicologia, nutrição, movimento e clínico geral na mesma rede.</p></div>${pill('Multiprofissional', 'good')}</div>
          ${teamMini()}
          <div class="actions mt-2"><button class="btn btn-primary" data-route="pti">Abrir plano de cuidado</button></div>
        </div>
      </div>
    </div>
  `;
}

export function renderCarePlan(state) {
  const answers = effectiveAnswers(state);
  const scores = scoresOf(answers);
  const plans = carePlanFor(scores);
  return `
    <div class="page-head">
      <div><p class="eyebrow">Plano de Cuidado Individual</p><h1 class="page-title">Um plano feito para conversar, não para cumprir.</h1><p class="page-sub">O PDC organiza objetivos, estratégias e ações entre encontros. Ele é construído pela equipe de cuidado com a pessoa e revisado ao longo do processo.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-route="result">Voltar ao mapa</button><button class="btn btn-primary" data-route="network">Falar com profissional</button></div>
    </div>
    <div class="card card-pad">
      <div class="card-head"><div><h3 class="card-title">O que você quer cuidar primeiro?</h3><p class="card-text">A prioridade organiza as sugestões. Você pode mudar quando quiser.</p></div>${state.carePriority ? pill(`Prioridade: ${priorityLabel(state.carePriority)}`, 'neutral') : ''}</div>
      <div class="actions">
        ${CARE_PRIORITY_OPTIONS.map((option) => `<button class="btn ${state.carePriority === option.key ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="care-priority" data-value="${option.key}" aria-pressed="${state.carePriority === option.key}">${option.label}</button>`).join('')}
      </div>
    </div>
    <div class="care-front-grid">
      ${careFronts(state, scores, 3).map((area, index) => `<article class="care-front-card"><span class="care-front-index">0${index + 1}</span><div><strong>${esc(area.title)}</strong><p>${esc(area.text)}</p><span class="pill pill-neutral">${esc(area.professional)}</span></div></article>`).join('')}
    </div>
    <div class="card-head"><div><h3 class="card-title">Aprofundando o seu plano</h3><p class="card-text">Os temas que mais apareceram no seu mapa.</p></div></div>
    <div class="pti-grid">
      ${plans.length ? plans.map((plan) => `
        <article class="pti-card">
          <div class="pti-dim">${esc(plan.pillar.name)} · ${fmt(plan.score)}/10</div>
          <h3>Objetivo de cuidado</h3>
          <div class="pti-meta">
            <div><span>Dificuldade relatada</span><strong>${esc(plan.template.difficulty)}</strong></div>
            <div><span>Objetivo</span><strong>${esc(plan.template.objective)}</strong></div>
            <div><span>Estratégia de cuidado</span><strong>${esc(plan.template.strategy)}</strong></div>
            <div><span>Ação entre encontros</span><strong>${esc(plan.template.action)}</strong></div>
            <div><span>Indicador de evolução</span><strong>${esc(plan.template.indicator)}</strong></div>
            <div><span>Revisão</span><strong>${esc(plan.template.review)}</strong></div>
          </div>
          <label class="pti-check"><input type="checkbox" data-pti="${plan.pillar.key}"><span>Quero levar esta ação para a próxima conversa.</span></label>
        </article>
      `).join('') : '<div class="empty">Responda a pelo menos uma dimensão para visualizar um plano de exemplo.</div>'}
    </div>
    <div class="card card-pad mt-2">
      <div class="card-head"><div><h3 class="card-title">Outras indicações de cuidado</h3><p class="card-text">O PDC não é só terapia. A equipe pode combinar diferentes frentes.</p></div>${pill('Multiprofissional', 'good')}</div>
      <div class="consent-list">
        ${careIndications(state, scores, 6).map((indication, index) => `<div class="consent-item"><span class="num">${index + 1}</span><div><strong>${esc(indication.title)}</strong><span>${esc(indication.text)} Profissional: ${esc(indication.professional)}.</span></div></div>`).join('')}
      </div>
    </div>
    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Conteúdos práticos de cuidado</h3><p class="card-text">Sono, alimentação, movimento, prevenção e emoções.</p></div>${pill('Academy', 'neutral')}</div>
        <div class="consent-list">
          ${CONTENT.slice(0, 4).map((item) => `<div class="consent-item"><span class="num">${item.minutes}′</span><div><strong>${esc(item.title)}</strong><span>${esc(item.description)}</span></div></div>`).join('')}
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Sua equipe de cuidado</h3><p class="card-text">Psicologia, nutrição, movimento e clínico geral na mesma rede.</p></div>${pill('Multiprofissional', 'good')}</div>
        ${teamMini()}
      </div>
    </div>
    <div class="disclaimer">Este PDC é um exemplo demonstrativo. O plano real é construído em conjunto com a equipe de cuidado, respeitando o ritmo e as necessidades de cada pessoa.</div>
  `;
}

export function renderNetwork(state) {
  const filters = { query: '', specialty: 'todas', mode: 'todas', ...(state.networkFilters || {}) };
  const professionals = filterProfessionals(PROFESSIONALS, filters).sort((a, b) => {
    const orderA = CARE_TEAM_ORDER.indexOf(a.id);
    const orderB = CARE_TEAM_ORDER.indexOf(b.id);
    return (orderA === -1 ? 99 : orderA) - (orderB === -1 ? 99 : orderB);
  });
  return `
    <div class="page-head">
      <div><p class="eyebrow">Rede de cuidado Omint</p><h1 class="page-title">Continuar o cuidado com quem faz sentido.</h1><p class="page-sub">Psicologia, nutrição, movimento, clínico geral e práticas integrativas. Neste protótipo, os contatos e a agenda são demonstrativos; nenhum agendamento real é feito.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-route="pti">Voltar ao PDC</button><button class="btn btn-primary" data-action="toast" data-message="A rede real será configurada pela Omint.">Como funciona</button></div>
    </div>
    <div class="card card-pad">
      <div class="filter-head"><div><h3 class="card-title">Encontre um profissional</h3><p class="card-text">Busque pelo nome ou especialidade e escolha a modalidade que prefere.</p></div><button class="btn btn-secondary btn-sm" data-action="clear-network-filters">Limpar filtros</button></div>
      <div class="filter-grid filter-grid--network">
        <label class="filter-field"><span>Nome, especialidade ou tema</span><input type="search" data-filter-search="network" value="${esc(filters.query)}" placeholder="Ex.: ansiedade ou nutrição" autocomplete="off"></label>
        <label class="filter-field"><span>Modalidade</span><select data-filter-select="network-mode"><option value="todas" ${filters.mode === 'todas' ? 'selected' : ''}>Todas as modalidades</option><option value="online" ${filters.mode === 'online' ? 'selected' : ''}>Online</option><option value="presencial" ${filters.mode === 'presencial' ? 'selected' : ''}>Presencial</option></select></label>
      </div>
      <div class="actions filter-pills" role="group" aria-label="Especialidade">
        ${['todas', 'psicologia', 'nutricao', 'movimento', 'clinico', 'integrativo'].map((key) => `<button class="btn ${filters.specialty === key ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="filter-specialty" data-value="${key}" aria-pressed="${filters.specialty === key}">${key === 'todas' ? 'Todas' : key === 'psicologia' ? 'Psicologia' : key === 'nutricao' ? 'Nutrição' : key === 'movimento' ? 'Movimento' : key === 'clinico' ? 'Clínico geral' : 'Integrativo'}</button>`).join('')}
      </div>
      <p class="filter-summary" aria-live="polite">${professionals.length} ${professionals.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'}.</p>
    </div>
    <div class="pro-grid">${professionals.length ? professionals.map(proCard).join('') : '<div class="empty">Nenhum profissional encontrado. Ajuste ou limpe os filtros.</div>'}</div>
    <div class="disclaimer">Em uma emergência, não use este protótipo. Ligue para o CVV 188, SAMU 192 ou procure o serviço de emergência mais próximo.</div>
  `;
}

export function renderEvolution(state) {
  const answers = effectiveAnswers(state);
  const scores = scoresOf(answers);
  return `
    <div class="page-head">
      <div><p class="eyebrow">Acompanhamento longitudinal</p><h1 class="page-title">A evolução não precisa ser uma linha reta.</h1><p class="page-sub">Compare sua percepção ao longo do tempo. O mapeamento é autorrelato; a leitura de cuidado considera também a observação do profissional e indicadores qualitativos.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-route="result">Voltar ao mapa</button><button class="btn btn-primary" data-action="reassessment">Fazer reavaliação</button></div>
    </div>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Reavaliações</div><div class="kpi-value">3</div><div class="kpi-trend">Inicial, 30 e 60 dias</div></div>
      <div class="kpi"><div class="kpi-label">Dimensão com maior avanço</div><div class="kpi-value">Emocional</div><div class="kpi-trend">+1,2 ponto percebido</div></div>
      <div class="kpi"><div class="kpi-label">Dimensão estável</div><div class="kpi-value">Recursos</div><div class="kpi-trend">+0,3 ponto</div></div>
      <div class="kpi"><div class="kpi-label">Próxima reavaliação</div><div class="kpi-value">30<small> dias</small></div><div class="kpi-trend">Lembrete no app e e-mail</div></div>
    </div>
    <div class="spark-grid">
      ${PILLARS.map((pillar) => {
        const current = scores[pillar.key];
        if (current === null || current === undefined) return `<div class="spark-card"><h4>${esc(pillar.name)}</h4><div class="spark-meta"><strong>—</strong><span>Sem resposta</span></div></div>`;
        const series = evolutionSeries(pillar.key, current);
        const delta = series[series.length - 1] - series[0];
        return `<div class="spark-card"><h4>${esc(pillar.name)}</h4><div class="spark-meta"><strong>${fmt(current)}</strong><span>${delta >= 0 ? '+' : ''}${fmt(delta)} no período</span></div>${sparkSVG(series, pillar.color)}</div>`;
      }).join('')}
    </div>
    <div class="disclaimer">A evolução não precisa ser linear. Em alguns momentos, o aumento da consciência sobre o sofrimento pode reduzir a pontuação sem representar piora. A comparação deve ser feita com a equipe de cuidado.</div>
    <div class="grid grid-2">
      <div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Três fontes de acompanhamento</h3><p class="card-text">O mapeamento não vive só do questionário.</p></div></div><div class="consent-list"><div class="consent-item"><span class="num">1</span><div><strong>Autorrelato</strong><span>Como a pessoa percebe suas dificuldades e mudanças.</span></div></div><div class="consent-item"><span class="num">2</span><div><strong>Observação do profissional</strong><span>Registros e compreensão do profissional ao longo dos encontros.</span></div></div><div class="consent-item"><span class="num">3</span><div><strong>Indicadores qualitativos</strong><span>Mudanças percebidas na rotina, nos vínculos e nas escolhas.</span></div></div></div></div>
      <div class="card card-pad"><div class="card-head"><div><h3 class="card-title">Próxima conversa</h3><p class="card-text">Leve o mapa e o PDC para o encontro.</p></div></div><p class="card-text">A reavaliação não é uma prova. Ela serve para ajustar o plano, reconhecer avanços e identificar o que ainda precisa de cuidado.</p><div class="actions mt-2"><button class="btn btn-primary" data-route="network">Falar com profissional</button><button class="btn btn-secondary" data-route="diary">Abrir diário</button></div></div>
    </div>
  `;
}

export function renderDiary(state) {
  const entries = state.diary.length ? state.diary : CASES[0].diary;
  return `
    <div class="page-head">
      <div><p class="eyebrow">Diário de cuidado</p><h1 class="page-title">Registrar também é cuidar.</h1><p class="page-sub">Um espaço privado entre encontros. Neste protótipo, os registros ficam apenas no seu navegador e não são enviados a ninguém.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-route="evolution">Voltar à evolução</button></div>
    </div>
    <div class="diary-grid">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Novo registro</h3><p class="card-text">Como você está agora?</p></div></div>
        <label class="small muted" for="diary-mood">Intensidade do bem-estar</label>
        <div class="actions mt-1" id="diary-mood">${[1, 2, 3, 4, 5].map((value) => `<button class="btn ${Number(state.diaryMood || 4) === value ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="diary-mood" data-value="${value}">${moodDots(value)}</button>`).join('')}</div>
        <label class="small muted mt-2" for="diary-note" style="display:block">O que você quer registrar?</label>
        <textarea class="note-box mt-1" id="diary-note" data-diary-note placeholder="Um acontecimento, uma emoção, uma percepção...">${esc(state.diaryDraft || '')}</textarea>
        <div class="actions mt-2"><button class="btn btn-primary" data-action="add-diary">Salvar registro</button><button class="btn btn-ghost" data-action="toast" data-message="Você pode escrever só quando quiser.">Prefiro não escrever agora</button></div>
        <div class="disclaimer mt-2">O diário é visível para você e para a equipe de cuidado autorizada. A empresa não tem acesso ao conteúdo individual.</div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Seus registros</h3><p class="card-text">${entries.length} registro(s) nesta demonstração.</p></div></div>
        ${entries.map((entry) => `<div class="diary-entry mt-1"><div class="diary-entry-top"><strong>${esc(entry.date)}</strong>${moodDots(entry.mood)}</div><p>${esc(entry.note)}</p></div>`).join('')}
      </div>
    </div>
  `;
}

export function renderClinician(state) {
  const filters = { query: '', risk: 'todos', status: 'todos', company: 'todas', ...(state.clinicFilters || {}) };
  const cases = filterClinicalCases(CASES, filters);
  const item = clinicalCase(state, cases);
  const riskCases = cases.filter((caseItem) => caseItem.risk === 'alto').length;
  const attentionCases = cases.filter((caseItem) => caseItem.risk === 'moderado').length;
  const clearCases = cases.filter((caseItem) => caseItem.risk === 'baixo').length;
  const statuses = [...new Set(CASES.map((caseItem) => caseItem.status))];
  const companies = [...new Set(CASES.map((caseItem) => caseItem.company))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return `
    <div class="page-head">
      <div><p class="eyebrow">Portal da equipe de cuidado</p><h1 class="page-title">A escuta e o cuidado organizados.</h1><p class="page-sub">Casos, risco, história, formulação, PDC e evolução em um só lugar. A IA organiza temas para revisão; ela não diagnostica e não decide conduta.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-action="toast" data-message="Relatório do caso demonstrativo.">Relatório do caso</button><button class="btn btn-primary" data-action="show-risk-protocol">Protocolo de risco</button></div>
    </div>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Casos exibidos</div><div class="kpi-value" data-clinical-kpi="total">${cases.length}</div><div class="kpi-trend">de ${CASES.length} casos fictícios</div></div>
      <div class="kpi kpi--risk"><div class="kpi-label">Risco alto</div><div class="kpi-value" data-clinical-kpi="alto">${riskCases}</div><div class="kpi-trend">Contato prioritário</div></div>
      <div class="kpi kpi--warn"><div class="kpi-label">Atenção</div><div class="kpi-value" data-clinical-kpi="moderado">${attentionCases}</div><div class="kpi-trend">Acompanhar</div></div>
      <div class="kpi kpi--good"><div class="kpi-label">Sem alerta</div><div class="kpi-value" data-clinical-kpi="baixo">${clearCases}</div><div class="kpi-trend">No recorte exibido</div></div>
    </div>
    <div class="card card-pad filter-panel">
      <div class="filter-head"><div><h3 class="card-title">Encontrar casos</h3><p class="card-text">Combine os filtros para localizar pessoas na demonstração.</p></div><button class="btn btn-secondary btn-sm" data-action="clear-clinic-filters">Limpar filtros</button></div>
      <div class="filter-grid filter-grid--clinical">
        <label class="filter-field"><span>Nome ou empresa</span><input type="search" data-filter-search="clinic" value="${esc(filters.query)}" placeholder="Buscar por nome ou empresa" autocomplete="off"></label>
        <label class="filter-field"><span>Nível de atenção</span><select data-filter-select="clinic-risk"><option value="todos" ${filters.risk === 'todos' ? 'selected' : ''}>Todos os níveis</option><option value="alto" ${filters.risk === 'alto' ? 'selected' : ''}>Risco alto</option><option value="moderado" ${filters.risk === 'moderado' ? 'selected' : ''}>Atenção</option><option value="baixo" ${filters.risk === 'baixo' ? 'selected' : ''}>Sem alerta</option></select></label>
        <label class="filter-field"><span>Andamento</span><select data-filter-select="clinic-status"><option value="todos" ${filters.status === 'todos' ? 'selected' : ''}>Todos os status</option>${statuses.map((status) => `<option value="${esc(status)}" ${filters.status === status ? 'selected' : ''}>${esc(status)}</option>`).join('')}</select></label>
        <label class="filter-field"><span>Empresa</span><select data-filter-select="clinic-company"><option value="todas" ${filters.company === 'todas' ? 'selected' : ''}>Todas as empresas</option>${companies.map((company) => `<option value="${esc(company)}" ${filters.company === company ? 'selected' : ''}>${esc(company)}</option>`).join('')}</select></label>
      </div>
      <p class="filter-summary" aria-live="polite">Exibindo ${cases.length} de ${CASES.length} casos fictícios.</p>
    </div>
    <div class="clinic-layout">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Fila de casos</h3><p class="card-text">Casos ordenados pelo nível de atenção.${cases.length > 4 ? ' Role a lista para ver os demais.' : ''}</p></div></div>
        <div class="case-list" aria-label="Casos filtrados">
          ${cases.length ? cases.map((caseItem) => `<button class="case-item ${caseItem.id === item?.id ? 'active' : ''}" data-action="case-select" data-case="${caseItem.id}"><div class="case-item-top"><strong>${esc(caseItem.name)}</strong>${pill(riskLabel(caseItem.risk), riskTone(caseItem.risk))}</div><span>${esc(caseItem.company)} · ${esc(caseItem.status)}</span><span class="small">${esc(caseItem.lastSession)} · SLA ${esc(caseItem.sla)}</span></button>`).join('') : '<div class="empty">Nenhum caso encontrado para esses filtros.</div>'}
        </div>
      </div>
      <div class="case-detail">
        ${item ? `
        <div class="case-hero">
          <div><p class="eyebrow">Caso selecionado</p><h2>${esc(item.name)}</h2><p>${item.age} anos · ${esc(item.company)} · Em acompanhamento desde ${esc(item.since)}</p><div class="case-flags">${pill(riskLabel(item.risk), riskTone(item.risk))}${pill(item.status, 'neutral')}${item.safety ? pill('Risco positivo', 'risk') : pill('Sem risco imediato', 'good')}</div></div>
          <div class="actions"><button class="btn btn-secondary btn-sm" data-action="contact-pro" data-pro="p1">Falar com a pessoa</button><button class="btn btn-primary btn-sm" data-action="toast" data-message="Atendimento registrado na demonstração.">Registrar encontro</button></div>
        </div>
        ${caseTabs(state)}
        ${caseTabContent(state, item)}
        ` : '<div class="card card-pad empty-case"><h3 class="card-title">Nenhum caso para exibir</h3><p class="card-text">Ajuste a busca ou limpe os filtros para ver os casos novamente.</p><button class="btn btn-secondary btn-sm mt-2" data-action="clear-clinic-filters">Limpar filtros</button></div>'}
      </div>
    </div>
  `;
}

export function renderOmint(state) {
  const filter = state.companyFilter || 'all';
  const metrics = companyDashboard(filter, state.companyPeriod || '90d');
  const companies = metrics.companies;
  const filterLabel = filter === 'all' ? 'Todas as empresas' : (companies[0]?.name || 'Nenhuma empresa');
  const funnelBase = Math.max(1, metrics.funnel[0].value);
  return `
    <div class="page-head">
      <div><p class="eyebrow">Painel Omint · agregado</p><h1 class="page-title">Cuidado com prova, sem exposição.</h1><p class="page-sub">A Omint acompanha adesão, risco, encaminhamento e evolução por empresa cliente. Nenhum nome, resposta ou dimensão individual é exibido.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-action="toast" data-message="Relatório mensal demonstrativo.">Relatório mensal</button><button class="btn btn-primary" data-action="toast" data-message="Exportação demonstrativa em CSV.">Exportar CSV</button></div>
    </div>
    <div class="card card-pad filter-panel">
      <div class="filter-head"><div><h3 class="card-title">Filtros do painel</h3><p class="card-text">Os indicadores, gráficos e tabela acompanham o mesmo recorte.</p></div><button class="btn btn-secondary btn-sm" data-action="clear-company-filters">Limpar filtros</button></div>
      <div class="filter-grid filter-grid--company">
        <label class="filter-field"><span>Empresa</span><select data-company-filter aria-label="Filtrar empresa"><option value="all" ${filter === 'all' ? 'selected' : ''}>Todas as empresas</option>${COMPANIES.map((company) => `<option value="${company.id}" ${filter === company.id ? 'selected' : ''}>${esc(company.name)}</option>`).join('')}</select></label>
        <label class="filter-field"><span>Período</span><select data-filter-select="company-period">${REPORT_PERIODS.map((period) => `<option value="${period.id}" ${metrics.period === period.id ? 'selected' : ''}>${esc(period.label)}</option>`).join('')}</select></label>
      </div>
      <p class="filter-summary" aria-live="polite">${esc(filterLabel)} · ${esc(metrics.periodLabel)} · dados fictícios.</p>
    </div>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Elegíveis</div><div class="kpi-value">${metrics.elegiveis.toLocaleString('pt-BR')}</div><div class="kpi-trend">Base do recorte</div></div>
      <div class="kpi"><div class="kpi-label">Responderam</div><div class="kpi-value">${metrics.responderam.toLocaleString('pt-BR')}</div><div class="kpi-trend">${metrics.adesao}% de adesão</div></div>
      <div class="kpi kpi--risk"><div class="kpi-label">Risco alto</div><div class="kpi-value">${metrics.riscoAlto}</div><div class="kpi-trend">Contato humano prioritário</div></div>
      <div class="kpi"><div class="kpi-label">Encaminhados</div><div class="kpi-value">${metrics.encaminhados}</div><div class="kpi-trend">Rede de cuidado</div></div>
    </div>
    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">PDC ativo</div><div class="kpi-value">${metrics.ptiAtivo.toLocaleString('pt-BR')}</div><div class="kpi-trend">Plano em andamento</div></div>
      <div class="kpi"><div class="kpi-label">Reavaliação</div><div class="kpi-value">${metrics.reavaliacao.toLocaleString('pt-BR')}</div><div class="kpi-trend">Retorno em 30/60/90 dias</div></div>
      <div class="kpi"><div class="kpi-label">Melhora percebida</div><div class="kpi-value">${metrics.melhora}%</div><div class="kpi-trend">Autorrelato comparado</div></div>
      <div class="kpi"><div class="kpi-label">Satisfação</div><div class="kpi-value">${metrics.nps}</div><div class="kpi-trend">NPS demonstrativo</div></div>
    </div>
    <div class="grid grid-2" id="omint-indicadores">
      <div class="chart-card">
        <div class="chart-head"><div><h3>Mapa agregado</h3><p>Média das seis dimensões no recorte selecionado. Sem identificação individual.</p></div>${pill('Agregado', 'good')}</div>
        ${radarSVG(metrics.scores)}
        <div class="bars">${PILLARS.map((pillar) => barRow(pillar.short, metrics.scores[pillar.key])).join('')}</div>
        ${scoreLegend()}
      </div>
      <div class="chart-card">
        <div class="chart-head"><div><h3>Distribuição de risco</h3><p>Percentual ilustrativo de respondentes no mesmo recorte dos filtros.</p></div></div>
        <div class="bars">${metrics.risk.map((item) => barRow(item.label, item.value, 100, item.tone, '%')).join('')}</div>
        <div class="disclaimer mt-2">Recortes com menos de cinco pessoas são suprimidos para proteger a identidade. A Omint nunca recebe resposta individual.</div>
      </div>
    </div>
    <div class="grid grid-2" id="omint-empresas">
      <div class="chart-card">
        <div class="chart-head"><div><h3>Funil de cuidado</h3><p>Da elegibilidade à reavaliação no recorte selecionado.</p></div></div>
        <div class="funnel">${metrics.funnel.map((step) => `<div class="funnel-step"><span>${esc(step.label)}</span><div class="funnel-track"><div class="funnel-fill" style="width:${Math.round((step.value / funnelBase) * 100)}%"></div></div><strong>${step.value.toLocaleString('pt-BR')}</strong></div>`).join('')}</div>
      </div>
      <div class="chart-card">
        <div class="chart-head"><div><h3>Comparativo por empresa</h3><p>Adesão, risco e melhora por cliente Omint.</p></div></div>
        <p class="table-scroll-hint">Deslize para ver as outras colunas →</p>
        <div class="table-wrap" tabindex="0" aria-label="Tabela comparativa por empresa">
          <table class="table">
            <thead><tr><th>Empresa</th><th>Adesão</th><th>Risco alto</th><th>Encaminhados</th><th>Melhora</th></tr></thead>
            <tbody>${companies.map((company) => `<tr><td>${esc(company.name)}</td><td class="num">${Math.round((company.responderam / company.elegiveis) * 100)}%</td><td>${company.riscoAlto}</td><td>${company.encaminhados}</td><td>${company.melhora}%</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="disclaimer">Indicadores agregados fictícios para demonstração; a visão da equipe é uma amostra independente. A redução de sinistro exigiria dados da Omint e um estudo específico.</div>
  `;
}

export function renderAdmin(state) {
  const settings = state.settings || {};
  const professionalFilters = { query: '', specialty: 'todas', ...(state.adminProfessionalFilters || {}) };
  const professionals = filterProfessionals(PROFESSIONALS, professionalFilters);
  const toggles = [
    ['map', 'Método de mapeamento', 'Seis dimensões, 30 itens e escala 0 a 10.'],
    ['safety', 'Checagem de segurança', 'Duas perguntas e protocolo de risco.'],
    ['anamnese', 'História de vida', 'Sete dimensões qualitativas para a escuta.'],
    ['diary', 'Diário de cuidado', 'Registro entre encontros, visível à equipe de cuidado.'],
    ['ai', 'Assistente de cuidado', 'Síntese para revisão do profissional, sem diagnóstico.'],
    ['academy', 'Academy', 'Conteúdos de psicoeducação recomendados pelo PDC.'],
  ];
  return `
    <div class="page-head">
      <div><p class="eyebrow">Configuração demonstrativa</p><h1 class="page-title">A identidade Sipclick, com a Omint ao lado.</h1><p class="page-sub">Este protótipo mostra a identidade Sipclick, a marca parceira no topo, o método de mapeamento, a rede de cuidado e as regras de privacidade.</p></div>
      <div class="actions"><button class="btn btn-secondary" data-action="reset-demo">Reiniciar demonstração</button><button class="btn btn-primary" data-action="toast" data-message="Publicação disponível após aprovação do protótipo.">Publicar</button></div>
    </div>
    <div class="admin-grid">
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Marca</h3><p class="card-text">Sipclick no menu e Omint em menor destaque no topo.</p></div>${pill('Sipclick + Omint', 'good')}</div>
        <div class="logo-preview"><img src="./assets/brand/sipclick-logo.webp" alt="Sipclick"><div><strong style="font-size:12px;color:var(--navy)">${esc(BRAND.product)}</strong><p class="card-text">${esc(BRAND.tagline)}</p><div class="swatches"><span class="swatch" style="background:#213a57"></span><span class="swatch" style="background:#0b6477"></span><span class="swatch" style="background:#14919b"></span><span class="swatch" style="background:#0ad1c8"></span><span class="swatch" style="background:#45dfb1"></span><span class="swatch" style="background:#80ed99"></span></div></div></div>
        <div class="consent-list mt-2">
          <div class="consent-item"><span class="num">A</span><div><strong>Tipografia</strong><span>Manrope, a mesma usada na identidade da Sipclick.</span></div></div>
          <div class="consent-item"><span class="num">B</span><div><strong>Uso do logo</strong><span>Fundo claro, sem recolorir, com área de respiro ao redor.</span></div></div>
          <div class="consent-item"><span class="num">C</span><div><strong>Paleta</strong><span>Navy, petróleo, teal, aqua, mint e verde. O azul da Omint conversa com a base Sipclick.</span></div></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Método</h3><p class="card-text">Mapeamento e acompanhamento de cuidado.</p></div>${pill('Ativo', 'good')}</div>
        <div class="consent-list">
          ${PILLARS.map((pillar) => `<div class="consent-item"><span class="num">${pillar.short.slice(0, 1)}</span><div><strong>${esc(pillar.name)}</strong><span>${esc(pillar.description)}</span></div></div>`).join('')}
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Funcionalidades</h3><p class="card-text">Liga e desliga para testar o escopo do MVP.</p></div></div>
        ${toggles.map(([key, title, description]) => `<div class="setting"><div><strong>${title}</strong><span>${description}</span></div><button class="switch ${settings[key] !== false ? 'on' : ''}" data-action="toggle-setting" data-key="${key}" aria-label="Alternar ${title}"></button></div>`).join('')}
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Privacidade e ética</h3><p class="card-text">Regras que precisam estar corretas desde o protótipo.</p></div>${pill('LGPD', 'neutral')}</div>
        <div class="consent-list">
          <div class="consent-item"><span class="num">1</span><div><strong>Dado sensível</strong><span>Acesso individual apenas para a pessoa e a equipe de cuidado autorizada.</span></div></div>
          <div class="consent-item"><span class="num">2</span><div><strong>Empresa vê agregado</strong><span>Nenhum nome, resposta ou dimensão individual no painel Omint.</span></div></div>
          <div class="consent-item"><span class="num">3</span><div><strong>Supervisão humana</strong><span>A IA organiza temas para revisão. Não diagnostica nem define tratamento.</span></div></div>
          <div class="consent-item"><span class="num">4</span><div><strong>CFP e SATEPSI</strong><span>Este mapeamento é um monitoramento autorreferido, não teste psicológico validado. Produto de cuidado exige validação e responsável técnico.</span></div></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Rede de cuidado</h3><p class="card-text">Profissionais de exemplo para a Omint.</p></div><button class="btn btn-secondary btn-sm" data-action="toast" data-message="Cadastro de profissional demonstrativo.">Adicionar</button></div>
        <div class="filter-grid filter-grid--admin">
          <label class="filter-field"><span>Buscar profissional</span><input type="search" data-filter-search="admin" value="${esc(professionalFilters.query)}" placeholder="Nome ou especialidade" autocomplete="off"></label>
          <label class="filter-field"><span>Especialidade</span><select data-filter-select="admin-specialty"><option value="todas" ${professionalFilters.specialty === 'todas' ? 'selected' : ''}>Todas</option><option value="psicologia" ${professionalFilters.specialty === 'psicologia' ? 'selected' : ''}>Psicologia</option><option value="nutricao" ${professionalFilters.specialty === 'nutricao' ? 'selected' : ''}>Nutrição</option><option value="movimento" ${professionalFilters.specialty === 'movimento' ? 'selected' : ''}>Movimento</option><option value="integrativo" ${professionalFilters.specialty === 'integrativo' ? 'selected' : ''}>Integrativo</option></select></label>
        </div>
        <div class="filter-summary-row"><p class="filter-summary" aria-live="polite">${professionals.length} ${professionals.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'}.</p><button class="filter-clear" data-action="clear-admin-filters">Limpar filtros</button></div>
        <p class="table-scroll-hint">Deslize para ver as outras colunas →</p>
        <div class="table-wrap" tabindex="0" aria-label="Tabela de profissionais"><table class="table"><thead><tr><th>Profissional</th><th>Especialidade</th><th>Próximo horário</th></tr></thead><tbody>${professionals.length ? professionals.map((pro) => `<tr><td>${esc(pro.name)}</td><td>${esc(pro.role)}</td><td>${esc(pro.next)}</td></tr>`).join('') : '<tr><td colspan="3">Nenhum profissional encontrado para esses filtros.</td></tr>'}</tbody></table></div>
      </div>
      <div class="card card-pad">
        <div class="card-head"><div><h3 class="card-title">Consentimento</h3><p class="card-text">Texto base para a Omint revisar com jurídico e psicologia.</p></div></div>
        <p class="card-text">Li e concordo com o uso das minhas respostas para mapeamento de cuidado e acompanhamento de cuidado. Entendo que este mapeamento é um monitoramento autorreferido, não diagnóstico, e que posso solicitar acesso, correção, exclusão ou revogar o consentimento. Em situação de risco, o protocolo de cuidado será acionado.</p>
        <div class="disclaimer mt-2">Este texto é demonstrativo. A versão final precisa de revisão jurídica e do profissional responsável técnico.</div>
      </div>
    </div>
  `;
}

export function modalProfessional(pro) {
  return {
    title: pro.name,
    sub: `${pro.role} · ${pro.credential}`,
    body: `<p>${esc(pro.bio)}</p><p class="mt-1"><strong>Próximo horário:</strong> ${esc(pro.next)} · ${esc(pro.mode)}</p><p class="mt-2">Neste protótipo, o botão abriria o WhatsApp ou a agenda do profissional. Nenhuma conversa ou agendamento real acontece.</p>`,
    foot: `<button class="btn btn-secondary btn-sm" data-action="close-modal">Fechar</button><button class="btn btn-primary btn-sm" data-action="toast" data-message="WhatsApp demonstrativo: nenhuma mensagem foi enviada.">Abrir WhatsApp (demo)</button>`,
  };
}

export function modalRisk() {
  return {
    title: 'Protocolo de risco',
    sub: 'Situações de risco exigem avaliação específica.',
    body: `<p>Este mapeamento não é um protocolo de avaliação de risco. Quando há ideação suicida, autolesão, violência ou comprometimento grave do funcionamento, a conduta é humana e prioritária.</p><div class="consent-list mt-2"><div class="consent-item"><span class="num">1</span><div><strong>Contato imediato</strong><span>Ligar para a pessoa, confirmar segurança e acionar a rede de apoio.</span></div></div><div class="consent-item"><span class="num">2</span><div><strong>Emergência</strong><span>CVV 188, SAMU 192 ou serviço de emergência local. Em risco imediato, não deixar a pessoa sozinha.</span></div></div><div class="consent-item"><span class="num">3</span><div><strong>Registro</strong><span>Registrar conduta, horário e encaminhamento no registro de cuidado, com acesso restrito.</span></div></div><div class="consent-item"><span class="num">4</span><div><strong>Supervisão</strong><span>Discutir o caso em supervisão de cuidado e revisar o PDC.</span></div></div></div>`,
    foot: `<button class="btn btn-secondary btn-sm" data-action="close-modal">Fechar</button><button class="btn btn-danger btn-sm" data-action="toast" data-message="Contato humano registrado na demonstração.">Registrar contato</button>`,
  };
}
