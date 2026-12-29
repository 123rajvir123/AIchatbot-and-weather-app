const USER_KEY = 'chatbot_user';
const SETTINGS_KEY = 'chatbot_settings';

export function loadUser() {
  try {
    const parsed = JSON.parse(localStorage.getItem(USER_KEY));
    if (parsed && typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return parsed;
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

export function saveUser(user) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* storage may be unavailable */
  }
}

export function clearUser() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
}

export function loadSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return {
      defaultCity: typeof parsed?.defaultCity === 'string' ? parsed.defaultCity : '',
    };
  } catch {
    return { defaultCity: '' };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}
