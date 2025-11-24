const STORAGE_KEY = 'nexus_pms_rooms_v1';

export function loadRooms() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    // don't block app if storage fails
    // eslint-disable-next-line no-console
    console.error('loadRooms error', err);
    return null;
  }
}

export function saveRooms(rooms) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('saveRooms error', err);
  }
}

export function clearRooms() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('clearRooms error', err);
  }
}
