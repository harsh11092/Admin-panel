// localStorage ka asli kaam yahin hota hai.
// Hooks (src/hooks/useLocalStorage.js) aur pages yahan se data lete hain.

// Ye listeners wo functions hain jinhe batana hai ki data badal gaya
const listeners = new Set();

// Saari keys ek jagah
export const STORAGE_KEYS = {
  STUDENTS: "students",
  COURSES: "courses",
  BATCHES: "batches",
  PROFILE: "profile",
  PREFERENCES: "preferences",
  ADMIN_LOGGED_IN: "adminLoggedIn",
};

// Default admin profile (Settings page ke defaults se match karta hai)
export const DEFAULT_PROFILE = {
  fullName: "Harsh",
  email: "harsh@eduhub.com",
  phone: "",
  institution: "EduHub",
  role: "Administrator",
  bio: "",
  updatedAt: null,
};

// Default preferences (Settings page ke toggles se match karte hain)
export const DEFAULT_PREFERENCES = {
  emailNotifications: true,
  weeklyDigest: true,
  smsAlerts: false,
  autoSave: true,
};

// Demo login credentials. Ye sirf frontend check hai, real security nahi.
export const ADMIN_CREDENTIALS = {
  email: "harsh@gmail.com",
  password: "harsh1234",
};

// Sab listeners ko batao ki ye key badli hai (null = poora storage clear)
function notify(changedKey) {
  listeners.forEach((callback) => callback(changedKey));
}

// Storage se JSON padho. Kuch na mile ya kharab ho to fallback do.
export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Storage me JSON save karo aur listeners ko batao
export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  notify(key);
  return value;
}

// Storage se key delete karo aur listeners ko batao
export function removeStoredValue(key) {
  localStorage.removeItem(key);
  notify(key);
}

// Change hone par callback chalao. Doosre browser tab ke change bhi pakdta hai.
// Return value unsubscribe function hai.
export function subscribeToStorage(callback) {
  listeners.add(callback);

  const onStorage = (event) => callback(event.key);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

// Login/logout. Login hone par flag save hota hai, jisse useAuth() update ho jata hai.
export const authAPI = {
  login: (email, password) => {
    const isValid =
      String(email ?? "").trim().toLowerCase() === ADMIN_CREDENTIALS.email &&
      String(password ?? "") === ADMIN_CREDENTIALS.password;

    if (isValid) {
      writeJSON(STORAGE_KEYS.ADMIN_LOGGED_IN, true);
    }
    return isValid;
  },

  logout: () => {
    removeStoredValue(STORAGE_KEYS.ADMIN_LOGGED_IN);
  },

  isLoggedIn: () => readJSON(STORAGE_KEYS.ADMIN_LOGGED_IN, false) === true,
};

// Purane naam - doosri files ke liye, taaki ye na tootein
export const get = (key, defaultValue = []) => readJSON(key, defaultValue);
export const set = (key, data) => writeJSON(key, data);