/**
 * Format Utilities
 * Common helper functions for formatting data throughout the app.
 */

/**
 * Format a number as Vietnamese currency (VND)
 */
export const formatCurrency = (amount) =>
  amount != null ? `${Number(amount).toLocaleString('vi-VN')} ₫` : '—';

/**
 * Format an ISO date string to Vietnamese date format
 */
export const formatDate = (dateStr) =>
  dateStr ? new Date(dateStr).toLocaleDateString('vi-VN') : '—';

/**
 * Format an ISO datetime string to Vietnamese datetime format
 */
export const formatDateTime = (dateStr) =>
  dateStr ? new Date(dateStr).toLocaleString('vi-VN') : '—';

/**
 * Get initials from a full name (last 2 words)
 */
export const getInitials = (fullName) =>
  fullName
    ? fullName.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase()
    : '?';

/**
 * Get greeting based on current hour
 */
export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Chào buổi sáng', emoji: '🌅' };
  if (h < 18) return { text: 'Chào buổi chiều', emoji: '☀️' };
  return { text: 'Chào buổi tối', emoji: '🌙' };
};
