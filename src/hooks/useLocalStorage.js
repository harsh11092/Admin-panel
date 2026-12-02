

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_PREFERENCES,
  DEFAULT_PROFILE,
  readJSON,
  removeStoredValue,
  STORAGE_KEYS,
  subscribeToStorage,
  writeJSON,
} from "../utils/localStorage";

// Default values ek hi baar bani hui constants hain, taaki har render par
// naye reference na banein (warna useEffect baar-baar chalega)
const EMPTY_LIST = [];
const EMPTY_OBJECT = {};

// Basic hook: [value, setValue, removeValue] deta hai - bilkul useState jaisa
export function useLocalStorage(key, initialValue) {
  // pehli baar page khulte hi storage se data padh lete hain
  const [value, setValue] = useState(() => readJSON(key, initialValue));

  // jab bhi is key ka data kisi bhi page se badle, yahan value update kar do
  useEffect(() => {
    function handleChange(changedKey) {
      // null = poora storage clear hua tha
      if (changedKey !== null && changedKey !== key) return;
      setValue(readJSON(key, initialValue));
    }

    return subscribeToStorage(handleChange);
  }, [key, initialValue]);

  // save karne wala function - useState ki tarah function bhi le sakta hai
  const setStoredValue = useCallback(
    (next) => {
      const resolved =
        typeof next === "function" ? next(readJSON(key, initialValue)) : next;
      return writeJSON(key, resolved);
    },
    [key, initialValue]
  );

  // delete karne wala function
  const removeValue = useCallback(() => removeStoredValue(key), [key]);

  return [value, setStoredValue, removeValue];
}

// Saare students ka live data
export function useStudents() {
  return useLocalStorage(STORAGE_KEYS.STUDENTS, EMPTY_LIST);
}

// Saare courses ka live data
export function useCourses() {
  return useLocalStorage(STORAGE_KEYS.COURSES, EMPTY_LIST);
}

// Saare batches ka live data
export function useBatches() {
  return useLocalStorage(STORAGE_KEYS.BATCHES, EMPTY_LIST);
}

// Admin profile - defaults ke upar saved values
export function useProfile() {
  const [profile] = useLocalStorage(STORAGE_KEYS.PROFILE, EMPTY_OBJECT);
  return { ...DEFAULT_PROFILE, ...profile };
}

// Admin preferences - defaults ke upar saved values
export function usePreferences() {
  const [preferences] = useLocalStorage(STORAGE_KEYS.PREFERENCES, EMPTY_OBJECT);
  return { ...DEFAULT_PREFERENCES, ...preferences };
}

// Login hai ya nahi (true/false)
export function useAuth() {
  const [isLoggedIn] = useLocalStorage(STORAGE_KEYS.ADMIN_LOGGED_IN, false);
  return isLoggedIn === true;
}