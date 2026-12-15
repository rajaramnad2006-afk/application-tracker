const PERSISTENT_TOKEN_KEY = 'careertrack-access-token'
const SESSION_TOKEN_KEY = 'careertrack-session-token'

export function getAccessToken() {
  return localStorage.getItem(PERSISTENT_TOKEN_KEY) ?? sessionStorage.getItem(SESSION_TOKEN_KEY)
}

export function storeAccessToken(token: string, remember: boolean) {
  localStorage.removeItem(PERSISTENT_TOKEN_KEY)
  sessionStorage.removeItem(SESSION_TOKEN_KEY)
  if (remember) localStorage.setItem(PERSISTENT_TOKEN_KEY, token)
  else sessionStorage.setItem(SESSION_TOKEN_KEY, token)
}

export function clearAccessToken() {
  localStorage.removeItem(PERSISTENT_TOKEN_KEY)
  sessionStorage.removeItem(SESSION_TOKEN_KEY)
}
