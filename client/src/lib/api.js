// One place that knows how to talk to our API.
// Every page uses api('/something') instead of calling fetch() directly.

// In development this is the local server. In step 31 we will set VITE_API_URL for deployment.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const isForm = body instanceof FormData // used later for image uploads
  const hasJsonBody = body !== undefined && !isForm

  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      credentials: 'include', // send the login cookie with every request
      headers: { ...(hasJsonBody && { 'Content-Type': 'application/json' }), ...headers },
      body: hasJsonBody ? JSON.stringify(body) : body,
    })
  } catch {
    // fetch only fails like this when the server cannot be reached at all
    throw new Error('Cannot reach the server. Please try again.')
  }

  // Our API always answers in JSON. If something else comes back, use null instead of crashing
  const data = await response.json().catch(() => null)

  // 400, 401, 404 and so on: throw an error carrying the API's own message
  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong')
    error.status = response.status
    throw error
  }

  return data
}
