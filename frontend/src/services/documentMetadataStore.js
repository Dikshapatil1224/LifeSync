import { DEFAULT_DOCUMENT_CATEGORY, DOCUMENT_CATEGORIES } from '../utils/fileUtils';

const STORAGE_PREFIX = 'lifesync_doc_meta_v1_';
export const MAX_HISTORY_ENTRIES = 30;
export const MAX_NOTE_LENGTH = 2000;

function getStorageKey(userId) {
  return `${STORAGE_PREFIX}${userId ?? 'anonymous'}`;
}

function createEmptyDocHistory() {
  return { entries: [], cursor: -1 };
}

function createEmptyStore() {
  return {
    categories: {},
    favorites: {},
    accessCounts: {},
    notes: {},
    history: {},
  };
}

function sanitizeHistoryRecord(record) {
  if (!record || typeof record !== 'object' || !Array.isArray(record.entries)) {
    return createEmptyDocHistory();
  }
  const entries = record.entries
    .filter(
      (entry) =>
        entry &&
        typeof entry === 'object' &&
        ['category', 'favorite', 'note'].includes(entry.field)
    )
    .slice(-MAX_HISTORY_ENTRIES);

  const rawCursor = Number.isInteger(record.cursor) ? record.cursor : entries.length - 1;
  const cursor = Math.max(-1, Math.min(rawCursor, entries.length - 1));
  return { entries, cursor };
}

function readRawStore(userId) {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw);

    const history = {};
    if (parsed?.history && typeof parsed.history === 'object') {
      Object.entries(parsed.history).forEach(([docKey, value]) => {
        history[docKey] = sanitizeHistoryRecord(value);
      });
    }

    return {
      categories:
        parsed?.categories && typeof parsed.categories === 'object' ? parsed.categories : {},
      favorites:
        parsed?.favorites && typeof parsed.favorites === 'object' ? parsed.favorites : {},
      accessCounts:
        parsed?.accessCounts && typeof parsed.accessCounts === 'object' ? parsed.accessCounts : {},
      notes: parsed?.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      history,
    };
  } catch {
    return createEmptyStore();
  }
}

function writeRawStore(userId, store) {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function normalizeNoteValue(note) {
  const normalized = String(note ?? '').replace(/\r\n/g, '\n');
  return normalized.trim() === '' ? '' : normalized;
}

function createHistoryEntry({ field, actionLabel, previousValue, newValue }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    field,
    actionLabel,
    previousValue,
    newValue,
    timestamp: new Date().toISOString(),
  };
}

function appendHistoryEntry(store, docKey, entry) {
  const current = sanitizeHistoryRecord(store.history[docKey]);
  // Discard redo branch when a new edit is committed after Undo
  const base = current.entries.slice(0, current.cursor + 1);
  base.push(entry);
  const trimmed =
    base.length > MAX_HISTORY_ENTRIES
      ? base.slice(base.length - MAX_HISTORY_ENTRIES)
      : base;

  store.history[docKey] = {
    entries: trimmed,
    cursor: trimmed.length - 1,
  };
}

function applyFieldValue(store, docKey, field, value) {
  if (field === 'category') {
    const safeCategory = DOCUMENT_CATEGORIES.includes(value) ? value : DEFAULT_DOCUMENT_CATEGORY;
    store.categories[docKey] = safeCategory;
  } else if (field === 'favorite') {
    store.favorites[docKey] = Boolean(value);
  } else if (field === 'note') {
    const safeNote = normalizeNoteValue(value);
    if (safeNote) {
      store.notes[docKey] = safeNote;
    } else {
      delete store.notes[docKey];
    }
  }
}

/**
 * Reads all browser-local metadata (categories, favorites, access counts, notes, history)
 * strictly scoped to the provided userId.
 */
export function getAllLocalDocumentMeta(userId) {
  return readRawStore(userId);
}

export function getDocumentCategory(metaStore, documentId) {
  const cat = metaStore?.categories?.[String(documentId)];
  return DOCUMENT_CATEGORIES.includes(cat) ? cat : DEFAULT_DOCUMENT_CATEGORY;
}

export function isDocumentFavorite(metaStore, documentId) {
  return Boolean(metaStore?.favorites?.[String(documentId)]);
}

export function getDocumentAccessCount(metaStore, documentId) {
  return Number(metaStore?.accessCounts?.[String(documentId)] || 0);
}

export function getDocumentNote(metaStore, documentId) {
  const raw = metaStore?.notes?.[String(documentId)];
  return typeof raw === 'string' ? raw : '';
}

export function getDocumentHistory(metaStore, documentId) {
  return sanitizeHistoryRecord(metaStore?.history?.[String(documentId)]);
}

export function setDocumentCategory(userId, documentId, category, { recordHistory = true } = {}) {
  const key = String(documentId);
  const safeCategory = DOCUMENT_CATEGORIES.includes(category) ? category : DEFAULT_DOCUMENT_CATEGORY;
  const store = readRawStore(userId);
  const previousCategory = getDocumentCategory(store, key);

  if (previousCategory === safeCategory && Object.prototype.hasOwnProperty.call(store.categories, key)) {
    return store;
  }

  store.categories[key] = safeCategory;

  if (recordHistory && previousCategory !== safeCategory) {
    appendHistoryEntry(
      store,
      key,
      createHistoryEntry({
        field: 'category',
        actionLabel: 'Category changed',
        previousValue: previousCategory,
        newValue: safeCategory,
      })
    );
  }

  writeRawStore(userId, store);
  return store;
}

export function toggleDocumentFavorite(userId, documentId) {
  const key = String(documentId);
  const store = readRawStore(userId);
  const previousValue = Boolean(store.favorites[key]);
  const newValue = !previousValue;

  store.favorites[key] = newValue;
  appendHistoryEntry(
    store,
    key,
    createHistoryEntry({
      field: 'favorite',
      actionLabel: newValue ? 'Added to favorites' : 'Removed from favorites',
      previousValue,
      newValue,
    })
  );

  writeRawStore(userId, store);
  return store;
}

export function setDocumentNote(userId, documentId, noteText) {
  const key = String(documentId);
  const store = readRawStore(userId);
  const previousValue = getDocumentNote(store, key);
  const newValue = normalizeNoteValue(noteText).slice(0, MAX_NOTE_LENGTH);

  if (previousValue === newValue) {
    return { store, changed: false };
  }

  applyFieldValue(store, key, 'note', newValue);

  let actionLabel = 'Note edited';
  if (!previousValue && newValue) actionLabel = 'Note added';
  else if (previousValue && !newValue) actionLabel = 'Note cleared';

  appendHistoryEntry(
    store,
    key,
    createHistoryEntry({
      field: 'note',
      actionLabel,
      previousValue,
      newValue,
    })
  );

  writeRawStore(userId, store);
  return { store, changed: true, actionLabel };
}

export function undoDocumentMetaChange(userId, documentId) {
  const key = String(documentId);
  const store = readRawStore(userId);
  const docHistory = sanitizeHistoryRecord(store.history[key]);

  if (docHistory.cursor < 0) {
    return { store, entry: null };
  }

  const entry = docHistory.entries[docHistory.cursor];
  applyFieldValue(store, key, entry.field, entry.previousValue);
  store.history[key] = {
    entries: docHistory.entries,
    cursor: docHistory.cursor - 1,
  };

  writeRawStore(userId, store);
  return { store, entry };
}

export function redoDocumentMetaChange(userId, documentId) {
  const key = String(documentId);
  const store = readRawStore(userId);
  const docHistory = sanitizeHistoryRecord(store.history[key]);

  if (docHistory.cursor >= docHistory.entries.length - 1) {
    return { store, entry: null };
  }

  const nextCursor = docHistory.cursor + 1;
  const entry = docHistory.entries[nextCursor];
  applyFieldValue(store, key, entry.field, entry.newValue);
  store.history[key] = {
    entries: docHistory.entries,
    cursor: nextCursor,
  };

  writeRawStore(userId, store);
  return { store, entry };
}

export function incrementDocumentAccess(userId, documentId) {
  const key = String(documentId);
  const store = readRawStore(userId);
  store.accessCounts[key] = Number(store.accessCounts[key] || 0) + 1;
  writeRawStore(userId, store);
  return store;
}

export function removeLocalDocumentMeta(userId, documentId) {
  const key = String(documentId);
  const store = readRawStore(userId);
  delete store.categories[key];
  delete store.favorites[key];
  delete store.accessCounts[key];
  delete store.notes[key];
  delete store.history[key];
  writeRawStore(userId, store);
  return store;
}
