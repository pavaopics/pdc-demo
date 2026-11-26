export * from './data-v0.002.js';

import { CASES as BASE_CASES } from './data-v0.002.js';

const BASE_CASES_V7 = [
  ...BASE_CASES,
  {
    id: 'c5', name: 'Fernanda Duarte', age: 38, company: 'Grupo Aurora', risk: 'alto',
    status: 'Aguardando contato', sla: '18 min', lastSession: 'Hoje, 10:15', since: 'Setembro de 2026',
    scores: { identidade: 3, emocional: 2, cognitivo: 4, relacionamentos: 4, comportamental: 5, recursos: 4 },
    impact: 'alto', resources: 'baixo', safety: true,
    history: {
      infancia: 'Relata uma infância com mudanças frequentes e poucas referências estáveis.',
      vinculos: 'Descreve dificuldade de pedir ajuda e confiar nas pessoas.',
      adolescencia: 'Lembra de ter assumido responsabilidades familiares cedo.',
      adulta: 'Rotina de trabalho intensa e pouco tempo de descanso.',
      adversas: 'Perda recente de uma pessoa importante.',
      padroes: 'Costuma se isolar quando sente que não vai conseguir corresponder.',
      momento: 'Refere cansaço, tristeza e necessidade de acolhimento.',
    },
    formulation: 'Priorizar avaliação de segurança e escuta. Investigar impacto das perdas e possibilidades de apoio sem concluir diagnósticos a partir do mapa.',
    pti: [{ dimension: 'Recursos psicológicos e adaptação', difficulty: 'Dificuldade de buscar apoio em momentos difíceis.', objective: 'Construir uma rede de apoio segura.', strategy: 'Identificar pessoas e serviços disponíveis junto à paciente.', action: 'Escolher uma pessoa de confiança para conversar.', indicator: 'Conseguir pedir ajuda quando necessário.', review: 'Na próxima sessão.' }],
    diary: [{ date: 'Hoje, 09:40', mood: 2, note: 'Escrevi que preciso conversar com alguém.' }],
    aiSummary: 'Temas relatados: cansaço, perda e dificuldade de buscar ajuda. Priorizar avaliação humana de segurança e rede de apoio.',
  },
  {
    id: 'c6', name: 'Gabriel Nascimento', age: 32, company: 'Metalúrgica Nova', risk: 'moderado',
    status: 'Em acompanhamento', sla: '1 dia', lastSession: 'Ontem, 14:20', since: 'Julho de 2026',
    scores: { identidade: 6, emocional: 4, cognitivo: 5, relacionamentos: 6, comportamental: 5, recursos: 6 },
    impact: 'moderado', resources: 'medio', safety: false,
    history: {
      infancia: 'Recorda uma rotina familiar organizada e pouca conversa sobre emoções.',
      vinculos: 'Mantém contato com familiares, mas prefere resolver dificuldades sozinho.',
      adolescencia: 'Encontrava apoio em amigos e atividades esportivas.',
      adulta: 'Trabalha em turnos e procura equilibrar trabalho e família.',
      adversas: 'Mudança recente de jornada de trabalho.',
      padroes: 'Adia pausas e percebe o cansaço apenas no fim do dia.',
      momento: 'Quer melhorar o sono e reconhecer sinais de sobrecarga.',
    },
    formulation: 'Investigar a relação entre rotina, sono e reconhecimento das próprias necessidades. Há recursos familiares e sociais disponíveis.',
    pti: [{ dimension: 'Funcionamento emocional', difficulty: 'Dificuldade de perceber sinais de cansaço.', objective: 'Reconhecer necessidades antes da sobrecarga.', strategy: 'Observar a rotina e os sinais corporais.', action: 'Anotar uma pausa e uma emoção ao longo do dia.', indicator: 'Maior frequência de pausas percebidas.', review: 'Após quatro sessões.' }],
    diary: [{ date: 'Ontem, 20:10', mood: 3, note: 'Consegui descansar depois do turno.' }],
    aiSummary: 'Temas relatados: rotina em turnos, sono e pausas. Recursos identificados: vínculos familiares e disposição para acompanhar a rotina.',
  },
  {
    id: 'c7', name: 'Júlia Martins', age: 27, company: 'TechBridge', risk: 'moderado',
    status: 'Aguardando contato', sla: '4 h', lastSession: 'Hoje, 11:05', since: 'Outubro de 2026',
    scores: { identidade: 4, emocional: 5, cognitivo: 4, relacionamentos: 5, comportamental: 6, recursos: 7 },
    impact: 'moderado', resources: 'alto', safety: false,
    history: {
      infancia: 'Cresceu com incentivo à autonomia e expectativas elevadas.',
      vinculos: 'Tem uma rede próxima, embora peça apoio com pouca frequência.',
      adolescencia: 'Valorizava muito a aprovação de colegas e professores.',
      adulta: 'Ingressou recentemente em uma equipe maior.',
      adversas: 'Mudança de cidade no último ano.',
      padroes: 'Questiona suas decisões mesmo após receber feedback positivo.',
      momento: 'Busca mais segurança para se posicionar.',
    },
    formulation: 'Explorar autocrítica, adaptação à nova equipe e formas de reconhecer conquistas, respeitando a percepção da paciente.',
    pti: [{ dimension: 'Identidade e autoestima', difficulty: 'Autocrítica ao tomar decisões.', objective: 'Fortalecer a confiança nas próprias escolhas.', strategy: 'Identificar situações de autocrítica e recursos pessoais.', action: 'Registrar uma decisão e o que ajudou a tomá-la.', indicator: 'Maior clareza sobre critérios pessoais.', review: 'Após quatro sessões.' }],
    diary: [{ date: 'Hoje, 08:10', mood: 3, note: 'Apresentei uma ideia e consegui ouvir o feedback.' }],
    aiSummary: 'Temas relatados: autocrítica e adaptação. Recurso possível: rede próxima e abertura para reflexão.',
  },
  {
    id: 'c8', name: 'Marcelo Almeida', age: 45, company: 'Clínica Bem Viver', risk: 'moderado',
    status: 'Reavaliação', sla: '3 dias', lastSession: 'Segunda, 16:00', since: 'Abril de 2026',
    scores: { identidade: 6, emocional: 5, cognitivo: 6, relacionamentos: 4, comportamental: 6, recursos: 7 },
    impact: 'moderado', resources: 'medio', safety: false,
    history: {
      infancia: 'Descreve uma família reservada e valorização da independência.',
      vinculos: 'Mantém proximidade com um irmão e amigos antigos.',
      adolescencia: 'Tinha facilidade em atividades de grupo.',
      adulta: 'Relata dificuldade de equilibrar responsabilidades e vida pessoal.',
      adversas: 'Passou por mudança importante de rotina familiar.',
      padroes: 'Evita conversas difíceis para não gerar conflito.',
      momento: 'Deseja se comunicar com mais clareza nos relacionamentos.',
    },
    formulation: 'Acompanhar a percepção sobre comunicação e limites; considerar também as mudanças de rotina relatadas.',
    pti: [{ dimension: 'Relacionamentos e vínculos', difficulty: 'Evita conversas difíceis.', objective: 'Expressar necessidades com clareza e respeito.', strategy: 'Preparar conversas com apoio do psicólogo.', action: 'Identificar uma necessidade antes de uma conversa importante.', indicator: 'Relatar maior clareza ao se posicionar.', review: 'Na próxima reavaliação.' }],
    diary: [{ date: 'Segunda, 18:30', mood: 4, note: 'Conversei com minha família sobre minha rotina.' }],
    aiSummary: 'Temas relatados: comunicação, limites e mudanças de rotina. A reavaliação pode orientar a próxima conversa clínica.',
  },
  {
    id: 'c9', name: 'Patrícia Alves', age: 36, company: 'Grupo Aurora', risk: 'baixo',
    status: 'Em acompanhamento', sla: 'Sem prazo', lastSession: 'Terça, 09:30', since: 'Fevereiro de 2026',
    scores: { identidade: 7, emocional: 7, cognitivo: 8, relacionamentos: 7, comportamental: 8, recursos: 8 },
    impact: 'baixo', resources: 'alto', safety: false,
    history: {
      infancia: 'Relata vínculos familiares que considera acolhedores.',
      vinculos: 'Consegue identificar pessoas de confiança para conversar.',
      adolescencia: 'Participava de atividades culturais e de grupo.',
      adulta: 'Construiu uma rotina que inclui trabalho e momentos de descanso.',
      adversas: 'Enfrentou mudanças profissionais com suporte da família.',
      padroes: 'Observa tendência a assumir muitas responsabilidades.',
      momento: 'Quer manter hábitos que favorecem o bem-estar.',
    },
    formulation: 'Acompanhar a manutenção dos recursos percebidos e o equilíbrio entre compromissos e descanso.',
    pti: [{ dimension: 'Funcionamento comportamental', difficulty: 'Tendência a assumir compromissos demais.', objective: 'Preservar uma rotina equilibrada.', strategy: 'Revisar prioridades e momentos de descanso.', action: 'Reservar dois horários semanais para uma atividade de cuidado.', indicator: 'Percepção de equilíbrio na rotina.', review: 'Em 60 dias.' }],
    diary: [{ date: 'Terça, 19:15', mood: 4, note: 'Mantive um horário para caminhar e conversar com uma amiga.' }],
    aiSummary: 'Temas relatados: equilíbrio da rotina e manutenção de hábitos. Recursos percebidos: apoio social e capacidade de planejamento.',
  },
  {
    id: 'c10', name: 'Rafael Moura', age: 40, company: 'TechBridge', risk: 'baixo',
    status: 'Reavaliação', sla: 'Sem prazo', lastSession: 'Quarta, 10:40', since: 'Maio de 2026',
    scores: { identidade: 8, emocional: 7, cognitivo: 7, relacionamentos: 8, comportamental: 7, recursos: 9 },
    impact: 'baixo', resources: 'alto', safety: false,
    history: {
      infancia: 'Recorda apoio familiar e incentivo a atividades criativas.',
      vinculos: 'Descreve relações de confiança com familiares e amigos.',
      adolescencia: 'Teve participação ativa em atividades esportivas.',
      adulta: 'Busca manter uma rotina de trabalho e autocuidado.',
      adversas: 'Passou por uma transição de carreira recente.',
      padroes: 'Às vezes posterga pausas em períodos de maior demanda.',
      momento: 'Deseja acompanhar a manutenção de seus hábitos.',
    },
    formulation: 'Revisar os objetivos construídos em conjunto e acompanhar hábitos durante a transição de carreira.',
    pti: [{ dimension: 'Recursos psicológicos e adaptação', difficulty: 'Manter pausas em períodos de maior demanda.', objective: 'Sustentar hábitos de cuidado.', strategy: 'Planejar pausas possíveis na rotina.', action: 'Revisar a agenda de pausas no início da semana.', indicator: 'Percepção de regularidade e disposição.', review: 'Em 90 dias.' }],
    diary: [{ date: 'Quarta, 21:00', mood: 5, note: 'Consegui manter minha pausa no meio do dia.' }],
    aiSummary: 'Temas relatados: transição de carreira, pausas e manutenção de recursos. Conversar sobre mudanças percebidas na reavaliação.',
  },
];

export const REPORT_PERIODS = [
  { id: '90d', label: 'Últimos 90 dias' },
  { id: '30d', label: 'Últimos 30 dias' },
];

export const COMPANY_REPORTS = {
  '90d': {
    aurora: { elegiveis: 420, iniciaram: 340, responderam: 291, riscoAlto: 36, atencao: 80, encaminhados: 28, ptiAtivo: 209, reavaliacao: 132, melhora: 61, nps: 74, scores: { identidade: 5.3, emocional: 4.9, cognitivo: 5.7, relacionamentos: 6.0, comportamental: 6.2, recursos: 6.7 } },
    nova: { elegiveis: 310, iniciaram: 244, responderam: 198, riscoAlto: 27, atencao: 52, encaminhados: 21, ptiAtivo: 143, reavaliacao: 91, melhora: 54, nps: 69, scores: { identidade: 5.2, emocional: 4.8, cognitivo: 5.5, relacionamentos: 5.8, comportamental: 6.0, recursos: 6.5 } },
    tech: { elegiveis: 280, iniciaram: 238, responderam: 191, riscoAlto: 19, atencao: 48, encaminhados: 15, ptiAtivo: 137, reavaliacao: 89, melhora: 66, nps: 76, scores: { identidade: 6.0, emocional: 5.5, cognitivo: 6.1, relacionamentos: 6.2, comportamental: 6.4, recursos: 7.0 } },
    viver: { elegiveis: 270, iniciaram: 212, responderam: 162, riscoAlto: 14, atencao: 47, encaminhados: 7, ptiAtivo: 114, reavaliacao: 76, melhora: 58, nps: 68, scores: { identidade: 6.0, emocional: 5.7, cognitivo: 6.3, relacionamentos: 6.5, comportamental: 6.5, recursos: 7.1 } },
  },
  '30d': {
    aurora: { elegiveis: 420, iniciaram: 150, responderam: 130, riscoAlto: 15, atencao: 34, encaminhados: 12, ptiAtivo: 92, reavaliacao: 52, melhora: 56, nps: 70, scores: { identidade: 5.2, emocional: 4.7, cognitivo: 5.6, relacionamentos: 5.8, comportamental: 6.1, recursos: 6.6 } },
    nova: { elegiveis: 310, iniciaram: 110, responderam: 90, riscoAlto: 12, atencao: 24, encaminhados: 9, ptiAtivo: 65, reavaliacao: 38, melhora: 50, nps: 67, scores: { identidade: 5.0, emocional: 4.6, cognitivo: 5.4, relacionamentos: 5.7, comportamental: 5.9, recursos: 6.3 } },
    tech: { elegiveis: 280, iniciaram: 125, responderam: 100, riscoAlto: 11, atencao: 26, encaminhados: 9, ptiAtivo: 70, reavaliacao: 42, melhora: 62, nps: 75, scores: { identidade: 5.8, emocional: 5.3, cognitivo: 5.9, relacionamentos: 6.0, comportamental: 6.3, recursos: 6.8 } },
    viver: { elegiveis: 270, iniciaram: 110, responderam: 85, riscoAlto: 9, atencao: 22, encaminhados: 6, ptiAtivo: 60, reavaliacao: 32, melhora: 55, nps: 70, scores: { identidade: 5.7, emocional: 5.5, cognitivo: 6.1, relacionamentos: 6.3, comportamental: 6.4, recursos: 6.9 } },
  },
};


const careText = (value) => {
  let text = String(value ?? '');
  text = text
    .replaceAll('antes da sessão', 'antes do encontro')
    .replaceAll('Sugestões para a sessão', 'Sugestões para o próximo encontro')
    .replaceAll('Na próxima sessão', 'No próximo encontro')
    .replaceAll('Após quatro sessões, conforme necessidade clínica.', 'Após quatro encontros, conforme necessidade.')
    .replaceAll('Após quatro sessões.', 'Após quatro encontros.')
    .replaceAll('Após três sessões.', 'Após três encontros.')
    .replaceAll('sessões', 'encontros')
    .replaceAll('sessão', 'encontro')
    .replaceAll('avaliação clínica', 'avaliação')
    .replaceAll('conversa clínica', 'conversa de cuidado')
    .replaceAll('plano terapêutico', 'plano de cuidado')
    .replaceAll('PTI', 'PDC')
    .replaceAll('psicólogo', 'profissional')
    .replaceAll('Psicólogo', 'Profissional')
    .replaceAll('paciente', 'pessoa')
    .replaceAll('Paciente', 'Pessoa');
  return text;
};

const transformCare = (value) => {
  if (Array.isArray(value)) return value.map(transformCare);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, transformCare(item)]));
  }
  return typeof value === 'string' ? careText(value) : value;
};

export const CASES = transformCare(BASE_CASES_V7);

import { BRAND as BASE_BRAND_V8, CONTENT as BASE_CONTENT_V8 } from './data-v0.007.js';

export const BRAND = {
  ...BASE_BRAND_V8,
  method: 'Mapeamento e acompanhamento de cuidado',
};

export const CONTENT = BASE_CONTENT_V8.map((item) => ({
  ...item,
  title: item.title.replace('MAP', 'mapeamento'),
}));
