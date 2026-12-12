export function validateActivity(activity) {
  if (!activity.title?.trim()) return 'Please enter an activity title.'
  if (Number(activity.duration) < 1) return 'Duration must be at least one minute.'
  if (Number(activity.cost) < 0) return 'Cost cannot be negative.'
  return ''
}
