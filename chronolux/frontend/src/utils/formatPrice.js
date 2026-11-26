/**
 * Format a number as Indian Rupee price
 * @param {number} price
 * @returns {string} e.g. ₹1,25,000
 */
export const formatPrice = (price) => {
  if (price === null || price === undefined || isNaN(price)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Calculate discount percentage
 */
export const discountPercent = (original, sale) => {
  if (!original || !sale || original <= sale) return 0;
  return Math.round(((original - sale) / original) * 100);
};
