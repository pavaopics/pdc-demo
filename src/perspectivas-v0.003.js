const icons = {
  colaborador: '<circle cx="12" cy="8" r="3.2"/><path d="M5 19c.7-3.2 3.1-5 7-5s6.3 1.8 7 5"/>',
  empresa: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h2m4 0h2M8 12h2m4 0h2M10 20v-4h4v4"/>',
  clinica: '<path d="M8 4v4M5 6h6M14 5h4v4M16 9v4a4 4 0 0 1-8 0v-2"/><circle cx="8" cy="11" r="1.5"/><path d="M16 17v2"/>',
  administracao: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
};

export const PERSPECTIVES = [
  { id: 'colaborador', label: 'Colaborador', route: 'home' },
  { id: 'empresa', label: 'Empresa', route: 'omint' },
  { id: 'clinica', label: 'Clínica', route: 'clinician' },
  { id: 'administracao', label: 'Administração', route: 'admin' },
];

export function perspectiveForRoute(route) {
  if (route === 'omint') return 'empresa';
  if (route === 'clinician') return 'clinica';
  if (route === 'admin') return 'administracao';
  return 'colaborador';
}

export function perspectiveSwitcherHTML(active) {
  return `
    <span class="view-switch-label">Visualizar como</span>
    <div class="view-options" role="group" aria-label="Visões do protótipo">
      ${PERSPECTIVES.map((view) => `
        <button type="button" class="view-option ${view.id === active ? 'active' : ''}" data-action="set-perspective" data-perspective="${view.id}" aria-label="${view.label}" aria-pressed="${view.id === active}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[view.id]}</svg>
          ${view.id === 'administracao' ? '<span class="view-label-full">Administração</span><span class="view-label-compact" aria-hidden="true">Admin</span>' : `<span>${view.label}</span>`}
        </button>
      `).join('')}
    </div>
  `;
}
