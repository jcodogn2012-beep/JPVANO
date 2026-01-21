
export const APP_NAME = "JPvano";
export const PLATFORM_FEE_PERCENT = 5; // 5% fee on patient payments

export const PLANS = [
  {
    id: 'price_basic',
    name: 'Essencial',
    price: 99,
    features: ['Agendamentos Ilimitados', 'Stripe Connect', 'Relatórios Básicos']
  },
  {
    id: 'price_pro',
    name: 'Profissional',
    price: 199,
    features: ['Tudo do Essencial', 'Gestão de Múltiplos Profissionais', 'Dashboard IA', 'Suporte Prioritário']
  }
];

export const MOCK_ADMIN_EMAIL = "jcodogn@gmail.com";
export const MOCK_ADMIN_PASSWORD = "Pedro12@";
