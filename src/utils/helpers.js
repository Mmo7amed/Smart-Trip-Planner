export const CATEGORIES = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Other']

export function formatMoney(amount, currency) {
  const symbols = { LE: 'L.E.', USD: '$', EUR: '€' }
  return `${symbols[currency] || currency} ${Number(amount || 0).toFixed(2)}`
}

export function getRollup(activities) {
  return activities.reduce((sum, item) => ({
    duration: sum.duration + Number(item.duration || 0),
    cost: sum.cost + Number(item.cost || 0),
  }), { duration: 0, cost: 0 })
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours ? `${hours}h ${mins}m` : `${mins}m`
}
