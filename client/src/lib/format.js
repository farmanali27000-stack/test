// Prices are shown as e.g. "60 BHD" or "10.4 BHD" (no trailing zeros, at most 2 decimals)
const priceFormat = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export const formatPrice = (amount) => `${priceFormat.format(amount)} BHD`

// 'wedding' -> 'Wedding'
export const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1)
