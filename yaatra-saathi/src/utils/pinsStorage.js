/**
 * Pins Storage Utility
 * Handles localStorage operations for map pins
 * localStorage key: 'ys_pins_v1'
 */

export const PINS_KEY = 'ys_pins_v1';

/**
 * Load pins from localStorage
 * @returns {Array} Array of pin objects
 */
export function loadPins() {
  const raw = localStorage.getItem(PINS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading pins:', e);
    return [];
  }
}

/**
 * Save pins to localStorage
 * @param {Array} pins - Array of pin objects
 */
export function savePins(pins) {
  try {
    localStorage.setItem(PINS_KEY, JSON.stringify(pins));
  } catch (e) {
    console.error('Error saving pins:', e);
  }
}

/**
 * Export pins as JSON string
 * @param {Array} pins - Array of pin objects
 * @returns {string} JSON string
 */
export function exportPins(pins) {
  return JSON.stringify(pins, null, 2);
}

/**
 * Import pins from JSON string
 * @param {string} jsonString - JSON string of pins
 * @returns {Array} Array of pin objects or null if invalid
 */
export function importPins(jsonString) {
  try {
    const pins = JSON.parse(jsonString);
    if (Array.isArray(pins)) {
      return pins;
    }
    return null;
  } catch (e) {
    console.error('Error importing pins:', e);
    return null;
  }
}

