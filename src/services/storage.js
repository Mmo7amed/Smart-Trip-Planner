const KEY = 'trip-planner-data'

export async function loadTrip() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function saveTrip(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Could not persist trip data:', error)
  }
}
