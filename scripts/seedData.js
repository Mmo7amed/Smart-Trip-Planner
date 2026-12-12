// Run with: npm run seed. This writes 520 realistic activities to browser localStorage
// when imported from the browser console or used as a development helper.
const categories = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Other']
const places = ['Museum visit', 'Local lunch', 'Walking tour', 'Train transfer', 'Hotel check-in', 'Beach afternoon', 'Market visit']
export function createSeedActivities(dayIds = []) {
  return Array.from({ length: 520 }, (_, index) => ({
    id: crypto.randomUUID(),
    dayId: dayIds[index % Math.max(dayIds.length, 1)] || null,
    title: `${places[index % places.length]} ${index + 1}`,
    notes: 'Sample activity created for performance testing.',
    duration: 30 + (index % 8) * 15,
    cost: 10 + (index % 20) * 5,
    category: categories[index % categories.length],
    lastModifiedAt: Date.now(),
    version: 1,
  }))
}
