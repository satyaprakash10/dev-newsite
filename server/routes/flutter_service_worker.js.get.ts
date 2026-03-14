// Respond to requests for /flutter_service_worker.js (e.g. from extensions/PWAs) so Vue Router doesn't log "No match"
export default defineEventHandler((event) => {
  setResponseStatus(event, 204)
  return null
})
