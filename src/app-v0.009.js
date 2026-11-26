import {
  BRAND,
  CASES,
  PROFESSIONALS,
  DEMO_ANSWERS,
  DEMO_RISK_ANSWERS,
  DEMO_ANAMNESE_ANSWERS,
  DEMO_CARE_ANSWERS,
} from './data-v0.009.js';

import {
  navHTML,
  titleOf,
  renderHome,
  renderConsent,
  renderAssessment,
  renderResult,
  renderCarePlan,
  renderNetwork,
  renderEvolution,
  renderDiary,
  renderClinician,
  renderOmint,
  renderAdmin,
  modalProfessional,
  modalRisk,
} from './render-v0.009.js';

import { filterClinicalCases } from './filtros-v0.007.js';

import {
  PERSPECTIVES,
  perspectiveForRoute,
  perspectiveSwitcherHTML,
} from './perspectivas-v0.003.js';

const STORAGE_KEY = 'sipclick-avaliacao-psico-v0.009';
const PREVIOUS_STORAGE_KEYS = ['sipclick-avaliacao-psico-v0.008', 'sipclick-avaliacao-psico-v0.007', 'sipclick-avaliacao-psico-v0.006', 'sipclick-avaliacao-psico-v0.005', 'sipclick-avaliacao-psico-v0.004', 'sipclick-avaliacao-psico-v0.003', 'sipclick-avaliacao-psico-v0.002'];

const CLINIC_FILTERS = { query: '', risk: 'todos', status: 'todos', company: 'todas' };
const NETWORK_FILTERS = { query: '', specialty: 'todas', mode: 'todas' };
const ADMIN_PROFESSIONAL_FILTERS = { query: '', specialty: 'todas' };

const DEFAULT_STATE = {
  route: 'home',
  perspective: 'colaborador',
  step: 0,
  answers: {},
  careAnswers: {},
  carePriority: null,
  anamnese: {},
  diary: [],
  diaryMood: 4,
  diaryDraft: '',
  specialty: 'todas',
  companyFilter: 'all',
  companyPeriod: '90d',
  clinicFilters: { ...CLINIC_FILTERS },
  networkFilters: { ...NETWORK_FILTERS },
  adminProfessionalFilters: { ...ADMIN_PROFESSIONAL_FILTERS },
  selectedCase: 'c1',
  clinicianTab: 'mapa',
  settings: {
    map: true,
    safety: true,
    anamnese: true,
    diary: true,
    ai: true,
    academy: false,
  },
};

const cloneDefault = () => JSON.parse(JSON.stringify(DEFAULT_STATE));

const loadState = () => {
  try {
    const raw = [STORAGE_KEY, ...PREVIOUS_STORAGE_KEYS].map((key) => localStorage.getItem(key)).find(Boolean);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefault(),
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
      answers: { ...(parsed.answers || {}) },
      careAnswers: { ...(parsed.careAnswers || {}) },
      carePriority: parsed.carePriority || null,
      anamnese: { ...(parsed.anamnese || {}) },
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      clinicFilters: { ...CLINIC_FILTERS, ...(parsed.clinicFilters || {}) },
      networkFilters: { ...NETWORK_FILTERS, specialty: parsed.specialty || 'todas', ...(parsed.networkFilters || {}) },
      adminProfessionalFilters: { ...ADMIN_PROFESSIONAL_FILTERS, ...(parsed.adminProfessionalFilters || {}) },
    };
  } catch {
    return cloneDefault();
  }
};

let state = loadState();
let focusPerspective = null;

const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
};

const parseRoute = () => {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [route] = raw.split('/');
  return route || 'home';
};

const navigate = (route) => {
  if (window.location.hash === `#/${route}`) {
    state.route = route;
    render();
    return;
  }
  window.location.hash = `#/${route}`;
};

const toast = (message) => {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = message;
  element.classList.add('show');
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => element.classList.remove('show'), 2800);
};

const openModal = ({ title, sub = '', body = '', foot = '' }) => {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-sub').textContent = sub;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-foot').innerHTML = foot;
  document.getElementById('modal').classList.add('open');
  document.body.classList.add('modal-open');
  document.querySelector('#modal .modal-close')?.focus();
};

const closeModal = () => {
  document.getElementById('modal').classList.remove('open');
  document.body.classList.remove('modal-open');
};

const toggleSidebar = (force) => {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const open = typeof force === 'boolean' ? force : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', open);
  overlay.classList.toggle('open', open);
  document.body.classList.toggle('sidebar-open', open);
  const menu = document.querySelector('[data-action="menu"]');
  if (menu) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
};

const switchPerspective = (id) => {
  const perspective = PERSPECTIVES.find((view) => view.id === id);
  if (!perspective || perspective.id === state.perspective) return;
  focusPerspective = perspective.id;
  closeModal();
  toggleSidebar(false);
  navigate(perspective.route);
};

const viewFor = (route) => {
  switch (route) {
    case 'home':
      return renderHome(state);
    case 'consent':
      return renderConsent();
    case 'assessment':
      return renderAssessment(state);
    case 'result':
      return renderResult(state);
    case 'pti':
      return renderCarePlan(state);
    case 'network':
      return renderNetwork(state);
    case 'evolution':
      return renderEvolution(state);
    case 'diary':
      return renderDiary(state);
    case 'clinician':
      return renderClinician(state);
    case 'omint':
      return renderOmint(state);
    case 'admin':
      return renderAdmin(state);
    default:
      return renderHome(state);
  }
};

const render = () => {
  const route = state.route || 'home';
  const caseListScroll = document.querySelector('.case-list')?.scrollTop || 0;
  state.perspective = perspectiveForRoute(route);
  const isCollaborator = state.perspective === 'colaborador';
  document.getElementById('care-card').hidden = !isCollaborator;
  document.getElementById('mobile-care').hidden = !isCollaborator;
  document.body.classList.toggle('collaborator-view', isCollaborator);
  document.body.classList.toggle('care-network-view', route === 'network');
  document.getElementById('nav').innerHTML = navHTML(route, state.perspective, state.clinicianTab);
  document.getElementById('view-switch').innerHTML = perspectiveSwitcherHTML(state.perspective);
  const [title, sub] = titleOf(route);
  document.getElementById('topbar-title').textContent = title;
  document.getElementById('topbar-sub').textContent = sub;
  document.getElementById('view').innerHTML = viewFor(route);
  const caseList = document.querySelector('.case-list');
  if (caseList) caseList.scrollTop = caseListScroll;
  saveState();
  if (focusPerspective) {
    const id = focusPerspective;
    focusPerspective = null;
    requestAnimationFrame(() => document.querySelector(`[data-perspective="${id}"]`)?.focus({ preventScroll: true }));
  }
};

const captureAnamnese = () => {
  document.querySelectorAll('[data-anamnese]').forEach((field) => {
    state.anamnese[field.dataset.anamnese] = field.value;
  });
};

const captureFormulation = () => {
  document.querySelectorAll('[data-formulation]').forEach((field) => {
    if (!state.formulations) state.formulations = {};
    state.formulations[field.dataset.formulation] = field.value;
  });
};

const goNext = () => {
  if (state.step < 8) {
    state.step += 1;
  } else {
    captureAnamnese();
    navigate('result');
    return;
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const goBack = () => {
  state.step = Math.max(0, state.step - 1);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const fillDemo = () => {
  state.answers = { ...DEMO_ANSWERS };
  state.careAnswers = { ...DEMO_CARE_ANSWERS };
  render();
  toast('Exemplo preenchido. Ajuste o que quiser.');
};

const fillRiskDemo = () => {
  state.answers = { ...DEMO_RISK_ANSWERS };
  state.step = 7;
  render();
  toast('Cenário de risco simulado. Veja o protocolo no resultado.');
};

const finish = () => {
  captureAnamnese();
  navigate('result');
};

const contactProfessional = (id) => {
  const pro = PROFESSIONALS.find((item) => item.id === id) || PROFESSIONALS[0];
  openModal(modalProfessional(pro));
};

const openSchedule = (id) => {
  const pro = PROFESSIONALS.find((item) => item.id === id) || PROFESSIONALS[0];
  openModal({
    title: 'Agenda demonstrativa',
    sub: `${pro.name} · ${pro.next}`,
    body: '<p>Neste protótipo não existe agendamento real. Na versão final, este botão abriria a agenda do profissional ou um link de agendamento da Omint, com confirmação e lembrete.</p>',
    foot: '<button class="btn btn-secondary btn-sm" data-action="close-modal">Fechar</button><button class="btn btn-primary btn-sm" data-action="toast" data-message="Agendamento demonstrativo: nenhum horário foi reservado.">Simular agendamento</button>',
  });
};

const selectCase = (caseId) => {
  state.selectedCase = caseId;
  state.clinicianTab = 'mapa';
  render();
  document.querySelector(`[data-case="${caseId}"]`)?.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 980px)').matches) {
    document.querySelector('.case-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const syncClinicalSelection = () => {
  const visible = filterClinicalCases(CASES, state.clinicFilters);
  if (!visible.some((item) => item.id === state.selectedCase)) {
    state.selectedCase = visible[0]?.id || null;
    state.clinicianTab = 'mapa';
  }
};

const renderAndRestoreFocus = (selector, selection = null) => {
  render();
  const field = document.querySelector(selector);
  if (!field) return;
  field.focus({ preventScroll: true });
  if (selection && typeof field.setSelectionRange === 'function') {
    field.setSelectionRange(selection.start, selection.end);
  }
};

const openCase = (id) => {
  const item = CASES.find((caseItem) => caseItem.id === id) || CASES[0];
  openModal({
    title: item.name,
    sub: `${item.company} · ${item.status}`,
    body: `<p><strong>Risco:</strong> ${item.risk}</p><p class="mt-1"><strong>Último contato:</strong> ${item.lastSession}</p><p class="mt-2">${item.formulation}</p>`,
    foot: '<button class="btn btn-secondary btn-sm" data-action="close-modal">Fechar</button>',
  });
};

const addDiary = () => {
  const field = document.getElementById('diary-note');
  const note = String(field?.value || '').trim();
  if (!note) {
    toast('Escreva algo antes de salvar. Você também pode não escrever agora.');
    return;
  }
  const base = state.diary.length ? state.diary : CASES[0].diary;
  state.diary = [
    { date: 'Agora', mood: Number(state.diaryMood || 4), note },
    ...base,
  ];
  state.diaryDraft = '';
  render();
  toast('Registro salvo apenas neste navegador.');
};

const resetDemo = () => {
  localStorage.removeItem(STORAGE_KEY);
  state = cloneDefault();
  navigate('home');
  toast('Demonstração reiniciada.');
};

const toggleSetting = (key) => {
  state.settings[key] = state.settings[key] === false;
  render();
  toast(`${state.settings[key] === false ? 'Desativado' : 'Ativado'} na demonstração.`);
};

document.addEventListener('click', (event) => {
  const routeTarget = event.target.closest('[data-route]');
  if (routeTarget) {
    event.preventDefault();
    const route = routeTarget.dataset.route;
    if (route === 'assessment') state.step = 0;
    if (route === 'clinician') state.clinicianTab = 'mapa';
    navigate(route);
    toggleSidebar(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const target = event.target.closest('[data-action]');
  if (!target) {
    if (event.target.id === 'modal') closeModal();
    return;
  }

  const action = target.dataset.action;
  switch (action) {
    case 'set-perspective':
      switchPerspective(target.dataset.perspective);
      break;
    case 'care-path':
      state.carePriority = target.dataset.priority || null;
      state.step = 0;
      navigate('consent');
      break;
    case 'care-priority':
      state.carePriority = target.dataset.value || null;
      render();
      break;
    case 'menu':
      toggleSidebar();
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'start-assessment': {
      const consent = document.getElementById('consent-check');
      if (!consent?.checked) {
        toast('Marque o consentimento para começar.');
        return;
      }
      state.step = 0;
      navigate('assessment');
      break;
    }
    case 'assessment-next':
      goNext();
      break;
    case 'assessment-back':
      goBack();
      break;
    case 'demo-fill':
      fillDemo();
      break;
    case 'demo-risk':
      fillRiskDemo();
      break;
    case 'demo-result':
      if (!Object.keys(state.answers).length) state.answers = { ...DEMO_ANSWERS };
      if (!Object.keys(state.careAnswers).length) state.careAnswers = { ...DEMO_CARE_ANSWERS };
      navigate('result');
      break;
    case 'demo-anamnese':
      state.anamnese = { ...DEMO_ANAMNESE_ANSWERS };
      render();
      toast('História de exemplo preenchida.');
      break;
    case 'finish-assessment':
      finish();
      break;
    case 'skip-anamnese':
      navigate('result');
      break;
    case 'safety-answer':
      state.answers[target.dataset.id] = Number(target.dataset.value);
      render();
      if (Number(target.dataset.value) === 1) {
        toast('Sinal de risco registrado. O protocolo de cuidado será acionado.');
      }
      break;
    case 'show-risk-protocol':
      openModal(modalRisk());
      break;
    case 'contact-pro':
      contactProfessional(target.dataset.pro);
      break;
    case 'schedule-pro':
      openSchedule(target.dataset.pro);
      break;
    case 'filter-specialty':
      state.networkFilters.specialty = target.dataset.value;
      render();
      break;
    case 'clear-clinic-filters':
      state.clinicFilters = { ...CLINIC_FILTERS };
      syncClinicalSelection();
      render();
      break;
    case 'clear-network-filters':
      state.networkFilters = { ...NETWORK_FILTERS };
      render();
      break;
    case 'clear-admin-filters':
      state.adminProfessionalFilters = { ...ADMIN_PROFESSIONAL_FILTERS };
      render();
      break;
    case 'clear-company-filters':
      state.companyFilter = 'all';
      state.companyPeriod = '90d';
      render();
      break;
    case 'reassessment':
      state.step = 0;
      navigate('assessment');
      toast('Reavaliação demonstrativa iniciada.');
      break;
    case 'diary-mood':
      state.diaryMood = Number(target.dataset.value);
      render();
      break;
    case 'add-diary':
      addDiary();
      break;
    case 'case-select':
      selectCase(target.dataset.case);
      break;
    case 'case-tab': {
      const fromSidebar = Boolean(target.closest('#sidebar'));
      state.clinicianTab = target.dataset.tab;
      render();
      if (fromSidebar) {
        toggleSidebar(false);
        document.querySelector('.case-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      break;
    }
    case 'company-section':
      toggleSidebar(false);
      document.getElementById(target.dataset.section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'save-formulation':
      captureFormulation();
      toast('Rascunho de cuidado salvo na demonstração.');
      break;
    case 'save-note':
      toast('Observação do atendimento salva na demonstração.');
      break;
    case 'generate-ai':
      toast('Síntese atualizada para revisão (demonstração).');
      break;
    case 'toggle-setting':
      toggleSetting(target.dataset.key);
      break;
    case 'reset-demo':
      resetDemo();
      break;
    case 'toast':
      toast(target.dataset.message || 'Ação demonstrativa.');
      break;
    case 'open-case':
      openCase(target.dataset.case);
      break;
    default:
      break;
  }
});

document.addEventListener('input', (event) => {
  const care = event.target.closest('[data-care]');
  if (care) {
    const key = care.dataset.care;
    state.careAnswers[key] = Number(care.value);
    const display = document.querySelector(`[data-care-value="${key}"]`);
    if (display) display.textContent = care.value;
    saveState();
    return;
  }

  const search = event.target.closest('[data-filter-search]');
  if (search) {
    const scope = search.dataset.filterSearch;
    const selection = { start: search.selectionStart, end: search.selectionEnd };
    if (scope === 'clinic') {
      state.clinicFilters.query = search.value;
      syncClinicalSelection();
    } else if (scope === 'network') {
      state.networkFilters.query = search.value;
    } else if (scope === 'admin') {
      state.adminProfessionalFilters.query = search.value;
    }
    renderAndRestoreFocus(`[data-filter-search="${scope}"]`, selection);
    return;
  }

  const answer = event.target.closest('[data-answer]');
  if (answer) {
    const id = answer.dataset.answer;
    state.answers[id] = Number(answer.value);
    const display = document.querySelector(`[data-value-for="${id}"]`);
    if (display) display.textContent = answer.value;
    saveState();
    return;
  }

  const anamnese = event.target.closest('[data-anamnese]');
  if (anamnese) {
    state.anamnese[anamnese.dataset.anamnese] = anamnese.value;
    saveState();
    return;
  }

  const diary = event.target.closest('[data-diary-note]');
  if (diary) {
    state.diaryDraft = diary.value;
    saveState();
    return;
  }

  const formulation = event.target.closest('[data-formulation]');
  if (formulation) {
    if (!state.formulations) state.formulations = {};
    state.formulations[formulation.dataset.formulation] = formulation.value;
    saveState();
  }
});

document.addEventListener('change', (event) => {
  const filter = event.target.closest('[data-filter-select]');
  if (filter) {
    const name = filter.dataset.filterSelect;
    if (name === 'clinic-risk') state.clinicFilters.risk = filter.value;
    else if (name === 'clinic-status') state.clinicFilters.status = filter.value;
    else if (name === 'clinic-company') state.clinicFilters.company = filter.value;
    else if (name === 'network-mode') state.networkFilters.mode = filter.value;
    else if (name === 'admin-specialty') state.adminProfessionalFilters.specialty = filter.value;
    else if (name === 'company-period') state.companyPeriod = filter.value;
    if (name.startsWith('clinic-')) syncClinicalSelection();
    renderAndRestoreFocus(`[data-filter-select="${name}"]`);
    return;
  }

  const na = event.target.closest('[data-na]');
  if (na) {
    const id = na.dataset.na;
    state.answers[id] = na.checked ? null : 5;
    render();
    return;
  }

  const company = event.target.closest('[data-company-filter]');
  if (company) {
    state.companyFilter = company.value;
    renderAndRestoreFocus('[data-company-filter]');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal();
    toggleSidebar(false);
  }
});

document.addEventListener('click', (event) => {
  if (event.target.id === 'overlay') toggleSidebar(false);
});

window.addEventListener('hashchange', () => {
  state.route = parseRoute();
  render();
  toggleSidebar(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const boot = () => {
  const route = parseRoute();
  state.route = route || state.route || 'home';
  if (!window.location.hash) {
    window.history.replaceState(null, '', `#/${state.route}`);
  }
  render();
};

boot();

console.log(`${BRAND.product} v0.009 · demo PDC · dados fictícios`);
