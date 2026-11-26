export * from './data-v0.008.js';

import { PROFESSIONALS as BASE_PROFESSIONALS, CONTENT as BASE_CONTENT } from './data-v0.008.js';

export const PROFESSIONALS = [
  ...BASE_PROFESSIONALS,
  {
    id: 'p6',
    name: 'Dr. André Lopes',
    role: 'Clínico geral',
    credential: 'CRM 123456-SP',
    specialty: 'clinico',
    tags: ['Prevenção', 'Check-up', 'Saúde geral'],
    mode: 'Online e presencial',
    next: 'Amanhã, 8h',
    bio: 'Acompanhamento preventivo e orientação para consultas, exames e cuidado contínuo.',
    whatsapp: '5511999990006',
    calendar: true,
  },
];

export const CONTENT = [
  {
    id: 'ct1',
    title: 'Sono que restaura',
    minutes: 6,
    theme: 'Sono',
    description: 'Ajustes simples para melhorar a qualidade do sono e acordar com mais energia.',
  },
  {
    id: 'ct2',
    title: 'Alimentação e energia',
    minutes: 7,
    theme: 'Alimentação',
    description: 'Como a rotina alimentar influencia energia, foco e estabilidade no dia.',
  },
  {
    id: 'ct3',
    title: 'Movimento possível',
    minutes: 6,
    theme: 'Movimento',
    description: 'Como começar a se movimentar sem transformar isso em mais uma cobrança.',
  },
  {
    id: 'ct4',
    title: 'Prevenção no dia a dia',
    minutes: 6,
    theme: 'Prevenção',
    description: 'Consultas, exames e pequenos cuidados que ajudam a prevenir problemas.',
  },
  {
    id: 'ct5',
    title: 'Respiração para momentos difíceis',
    minutes: 5,
    theme: 'Regulação',
    description: 'Uma prática de dois minutos para usar antes de conversas difíceis.',
  },
  {
    id: 'ct6',
    title: 'Nomear o que você sente',
    minutes: 7,
    theme: 'Emoções',
    description: 'Uma prática simples para ampliar o vocabulário emocional no dia a dia.',
  },
];

export const CARE_QUESTIONS = [
  {
    key: 'sono',
    title: 'Sono',
    question: 'Como está a qualidade do seu sono nas últimas duas semanas?',
    low: 'Muito ruim',
    high: 'Muito bom',
  },
  {
    key: 'alimentacao',
    title: 'Alimentação',
    question: 'Como está sua alimentação no dia a dia?',
    low: 'Muito difícil',
    high: 'Tranquila e equilibrada',
  },
  {
    key: 'movimento',
    title: 'Movimento',
    question: 'Quanto você tem conseguido se movimentar?',
    low: 'Nada',
    high: 'Com constância',
  },
];

export const DEMO_CARE_ANSWERS = {
  sono: 4,
  alimentacao: 5,
  movimento: 3,
};

export const CARE_PRIORITY_OPTIONS = [
  { key: 'sono', label: 'Dormir melhor' },
  { key: 'alimentacao', label: 'Alimentar melhor' },
  { key: 'movimento', label: 'Movimentar o corpo' },
  { key: 'saude-mental', label: 'Cuidar da mente' },
  { key: 'prevencao', label: 'Prevenir e acompanhar' },
  { key: 'praticas', label: 'Práticas integrativas' },
];
