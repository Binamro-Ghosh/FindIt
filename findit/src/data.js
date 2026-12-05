// ===================== STORAGE HELPERS =====================

const ITEMS_KEY       = 'findit_items';
const MESSAGES_KEY    = 'findit_messages';
const RATE_LIMIT_KEY  = 'findit_post_times';

const RATE_LIMIT_MAX    = 3;    // max posts allowed
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in ms

function getItems() {
  return JSON.parse(localStorage.getItem(ITEMS_KEY) || '[]');
}

function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

function getMessages() {
  return JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
}

function saveMessages(messages) {
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
}

// ===================== UNIQUE ID & CODE =====================

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function generateManageCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let code = '';
  for (let i = 0; i < 20; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ===================== RATE LIMITING =====================

/**
 * Returns { allowed: true } or { allowed: false, waitMinutes: N }
 * Tracks post timestamps in localStorage. Keeps only entries within
 * the last hour so the array never grows unboundedly.
 */
function checkRateLimit() {
  const now   = Date.now();
  const times = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '[]');

  // Drop entries older than the window
  const recent = times.filter(t => now - t < RATE_LIMIT_WINDOW);

  if (recent.length >= RATE_LIMIT_MAX) {
    // Oldest entry in the window — user can post again after this expires
    const oldest      = Math.min(...recent);
    const waitMs      = RATE_LIMIT_WINDOW - (now - oldest);
    const waitMinutes = Math.ceil(waitMs / 60000);
    return { allowed: false, waitMinutes };
  }

  return { allowed: true };
}

function recordPost() {
  const now   = Date.now();
  const times = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || '[]');
  const recent = times.filter(t => now - t < RATE_LIMIT_WINDOW);
  recent.push(now);
  localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
}

// ===================== ITEM OPERATIONS =====================

function addItem(data) {
  const items = getItems();
  const item = {
    id:           generateId(),
    type:         data.type,
    name:         sanitize(data.name),
    category:     data.category,
    location:     sanitize(data.location),
    date:         data.date,
    description:  sanitize(data.description),
    posterName:   sanitize(data.posterName),
    verifyQ:      sanitize(data.verifyQ || ''),
    manageCode:   generateManageCode(),
    status:       'active',
    createdAt:    new Date().toISOString(),
  };
  items.unshift(item);
  saveItems(items);
  recordPost();   // track for rate limiting
  return item;
}

function getActiveItems() {
  return getItems().filter(i => i.status === 'active');
}

function getReturnedItems() {
  return getItems().filter(i => i.status === 'returned');
}

function markReturned(id) {
  if (!id) return false;
  const items = getItems();
  const idx = items.findIndex(i => i.id === id);
  // TC-09: guard against invalid id or already returned
  if (idx === -1) return false;
  if (items[idx].status === 'returned') return false;
  items[idx].status = 'returned';
  saveItems(items);
  return true;
}

function getItemByCode(code) {
  if (!code || typeof code !== 'string') return null;
  // Decode URL-encoded characters (TC-06)
  const decoded = decodeURIComponent(code).trim();
  return getItems().find(i => i.manageCode === decoded) || null;
}

// ===================== MESSAGE OPERATIONS =====================

function addMessage(data) {
  const messages = getMessages();

  // Edge case: itemId must exist
  if (!data.itemId) return null;

  const msg = {
    id:            generateId(),
    itemId:        data.itemId,
    senderName:    sanitize(data.senderName   || ''),
    senderContact: sanitize(data.senderContact || ''),
    text:          sanitize(data.text          || ''),
    verifyAnswer:  sanitize(data.verifyAnswer  || ''),
    createdAt:     new Date().toISOString(),
  };

  // Edge case: don't save a message with no text or no sender
  if (!msg.senderName || !msg.text) return null;

  messages.push(msg);
  saveMessages(messages);
  return msg;
}

function getMessagesForItem(itemId) {
  if (!itemId) return [];
  return getMessages().filter(m => m.itemId === itemId);
}

// ===================== SANITIZE =====================

function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// ===================== SEED SAMPLE DATA =====================

function seedSampleData() {
  if (getItems().length > 0) return;

  const samples = [
    {
      type: 'lost', name: 'Blue Water Bottle', category: 'Bottle',
      location: 'Near the library entrance', date: '2026-12-01',
      description: 'Steel bottle with a sticker of a mountain on it.',
      posterName: 'Riya', verifyQ: 'What sticker is on the bottle?',
    },
    {
      type: 'found', name: 'College ID Card', category: 'ID Card',
      location: 'Canteen table', date: '2026-12-03',
      description: 'Found on the corner table near the window.',
      posterName: 'Arjun', verifyQ: '',
    },
    {
      type: 'lost', name: 'Black Keys', category: 'Keys',
      location: 'Ground floor corridor', date: '2026-12-02',
      description: 'Set of 3 keys on a red keyring.',
      posterName: 'Meena', verifyQ: 'What colour is the keyring?',
    },
    {
      type: 'found', name: 'Earphones', category: 'Electronics',
      location: 'Seminar hall, row 4', date: '2026-12-04',
      description: 'White wired earphones, brand not visible.',
      posterName: 'Dev', verifyQ: '',
    },
    {
      type: 'lost', name: 'Geometry Box', category: 'Stationery',
      location: 'Classroom 204', date: '2026-11-30',
      description: 'Blue Camlin geometry box with name written inside.',
      posterName: 'Priya', verifyQ: '',
    },
  ];

  const items = getItems();
  samples.forEach(s => {
    const item = {
      id:          generateId(),
      type:        s.type,
      name:        sanitize(s.name),
      category:    s.category,
      location:    sanitize(s.location),
      date:        s.date,
      description: sanitize(s.description),
      posterName:  sanitize(s.posterName),
      verifyQ:     sanitize(s.verifyQ),
      manageCode:  generateManageCode(),
      status:      'active',
      createdAt:   new Date().toISOString(),
    };
    items.push(item);
  });
  saveItems(items);
}
