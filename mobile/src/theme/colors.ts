export const COLORS = {
  navy: '#0F172A',
  navyDark: '#09111E',
  royalBlue: '#0B5ED7',
  royalBlueDark: '#094BB0',
  royalBlueSoft: '#EBF3FE',
  skyBg: '#F4F7FC',
  forest: '#173E35',
  teal: '#0B5ED7',
  tealLight: '#3B82F6',
  gold: '#F59E0B',
  goldDark: '#D97706',
  terracotta: '#0B5ED7',
  ivory: '#F4F7FC',
  ivoryDeep: '#E2E8F0',
  white: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  success: '#059669',
  successBg: '#ECFDF5',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
};

export function formatInr(amount?: number | null): string {
  if (!amount || amount <= 0) return 'Price on Request';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
