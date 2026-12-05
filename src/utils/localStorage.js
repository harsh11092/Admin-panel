// localStorage ka asli kaam yahin hota hai.
// Hooks (src/hooks/useLocalStorage.js) aur pages yahan se data lete hain.

// Ye listeners wo functions hain jinhe batana hai ki data badal gaya
const listeners = new Set();

// Saari keys ek jagah
export const STORAGE_KEYS = {
  STUDENTS: "students",
  COURSES: "courses",
  BATCHES: "batches",
  ATTENDANCE: "attendance",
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
  photo: "",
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
  email: "hs310211@gmail.com",
  password: "Harsh@1109@",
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

// Naya admission sirf 3 din tak "New Admission" label dikhata hai
export const NEW_ADMISSION_DAYS = 3;

// Student ka admission recent hai ya nahi
export function isRecentAdmission(student) {
  if (!student || student.admissionType === "Old") return false;

  // admissionDate ho to wahi, warna purane students ki id hi timestamp hai
  const time = student.admissionDate
    ? new Date(student.admissionDate).getTime()
    : Number(student.id);

  if (!time) return false;

  return Date.now() - time <= NEW_ADMISSION_DAYS * 24 * 60 * 60 * 1000;
}

// Batch ka enrolled students count actual students se sync karo
// (student add / edit / delete ke baad call hota hai)
export function syncBatchCount(batchId) {
  if (!batchId) return;

  const students = readJSON(STORAGE_KEYS.STUDENTS, []);
  const batches = readJSON(STORAGE_KEYS.BATCHES, []);
  const index = batches.findIndex((batch) => batch.id === batchId);

  if (index === -1) return;

  const enrolled = students.filter(
    (student) => student.batchId === batchId
  ).length;

  const updatedBatches = batches.map((batch, i) =>
    i === index ? { ...batch, students: enrolled } : batch
  );

  writeJSON(STORAGE_KEYS.BATCHES, updatedBatches);
}

// Image ko chhota karke data URL me badlo (localStorage me fit ho jaye)
export function readImageFile(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };

      image.onerror = () => reject(new Error("Invalid image"));
      image.src = reader.result;
    };

    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

// Purane naam - doosri files ke liye, taaki ye na tootein
export const get = (key, defaultValue = []) => readJSON(key, defaultValue);
export const set = (key, data) => writeJSON(key, data);