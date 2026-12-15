export const COLORS = {
  navy: '#142C3E',
  navyDark: '#0C1E2B',
  forest: '#173E35',
  teal: '#087E83',
  tealLight: '#14B8A6',
  gold: '#D6B77A',
  goldDark: '#B8924C',
  terracotta: '#E8641F',
  ivory: '#F8F7F3',
  ivoryDeep: '#E8E2D4',
  white: '#FFFFFF',
  text: '#253443',
  muted: '#6C7570',
  success: '#0F7A52',
  successBg: '#EAF7F1',
  danger: '#B91C1C',
  dangerBg: '#FEECEC',
};

export function formatInr(amount?: number | null): string {
  if (!amount || amount <= 0) return 'Price on Request';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
