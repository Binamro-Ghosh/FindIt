// ===================== INIT =====================

let activeTypeFilter     = 'all';
let activeCategoryFilter = 'all';
let searchQuery          = '';
let connectingItemId     = null;

// ===================== ELEMENT REFS =====================

const board           = document.getElementById('board');
const emptyState      = document.getElementById('emptyState');
const openPostBtn     = document.getElementById('openPostBtn');
const closePostBtn    = document.getElementById('closePostBtn');
const postModal       = document.getElementById('postModal');
const postForm        = document.getElementById('postForm');
const charCount       = document.getElementById('charCount');
const itemDesc        = document.getElementById('itemDesc');

const manageLinkModal    = document.getElementById('manageLinkModal');
const manageLinkDisplay  = document.getElementById('manageLinkDisplay');
const copyLinkBtn        = document.getElementById('copyLinkBtn');
const closeMangeLinkBtn  = document.getElementById('closeMangeLinkBtn');

const connectModal    = document.getElementById('connectModal');
const closeConnectBtn = document.getElementById('closeConnectBtn');
const connectForm     = document.getElementById('connectForm');
const connectTitle    = document.getElementById('connectTitle');
const verifyAnswerGroup = document.getElementById('verifyAnswerGroup');
const verifyQLabel    = document.getElementById('verifyQLabel');

const manageModal     = document.getElementById('manageModal');
const closeManageBtn  = document.getElementById('closeManageBtn');
const manageContent   = document.getElementById('manageContent');

const returnedTabBtn  = document.getElementById('returnedTabBtn');
const returnedModal   = document.getElementById('returnedModal');
const closeReturnedBtn= document.getElementById('closeReturnedBtn');
const returnedBoard   = document.getElementById('returnedBoard');
const returnedEmpty   = document.getElementById('returnedEmpty');

// ===================== FILTERS =====================

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTypeFilter = btn.dataset.type;
    renderBoard();
  });
});

document.getElementById('categoryFilter').addEventListener('change', e => {
  activeCategoryFilter = e.target.value;
  renderBoard();
});

document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderBoard();
});

// ===================== RENDER BOARD =====================

// TC-07: decode HTML entities for search comparison
function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'");
}

function renderBoard() {
  let items = getActiveItems();

  if (activeTypeFilter !== 'all') {
    items = items.filter(i => i.type === activeTypeFilter);
  }
  if (activeCategoryFilter !== 'all') {
    items = items.filter(i => i.category === activeCategoryFilter);
  }
  if (searchQuery) {
    items = items.filter(i => {
      const name = decodeEntities(i.name || '').toLowerCase();
      const desc = decodeEntities(i.description || '').toLowerCase();
      return name.includes(searchQuery) || desc.includes(searchQuery);
    });
  }

  board.innerHTML = '';
  if (items.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    items.forEach(item => board.appendChild(buildCard(item)));
  }
}

// ===================== BUILD CARD =====================

function buildCard(item) {
  const card = document.createElement('div');
  card.className = `card ${item.type}`;

  const connectLabel = item.type === 'found' ? 'This is mine' : 'I found this';

  card.innerHTML = `
    <div class="card-header">
      <span class="badge ${item.type}">${item.type}</span>
      <span class="card-category">${item.category}</span>
    </div>
    <div class="card-title">${item.name}</div>
    <div class="card-meta">
      <span>📍 ${item.location}</span>
      <span>📅 ${formatDate(item.date)}</span>
    </div>
    ${item.description ? `<div class="card-desc">${item.description}</div>` : ''}
    <div class="card-footer">
      <span class="card-poster">Posted by <strong>${item.posterName}</strong></span>
      <button class="btn btn-primary" style="font-size:12px;padding:7px 12px;"
        data-id="${item.id}">
        ${connectLabel}
      </button>
    </div>
  `;

  card.querySelector('button').addEventListener('click', () => openConnectModal(item));
  return card;
}

// ===================== POST MODAL =====================

openPostBtn.addEventListener('click', () => {
  postForm.reset();
  clearFormErrors();
  charCount.textContent = '0 / 200';

  // Show rate limit warning inside the form if limit is reached
  const rl = checkRateLimit();
  const submitBtn = postForm.querySelector('button[type="submit"]');
  const existing  = document.getElementById('rateLimitWarning');
  if (existing) existing.remove();

  if (!rl.allowed) {
    const warn = document.createElement('p');
    warn.id        = 'rateLimitWarning';
    warn.className = 'rate-limit-warning';
    warn.textContent = `⚠️ You've posted ${RATE_LIMIT_MAX} items this hour. Wait ${rl.waitMinutes} min to post again.`;
    submitBtn.insertAdjacentElement('beforebegin', warn);
    submitBtn.disabled = true;
  } else {
    submitBtn.disabled = false;
  }

  postModal.classList.remove('hidden');
});

function closePostModal() {
  postModal.classList.add('hidden');
  // TC-12: always remove rate limit warning so it can't duplicate
  const existing = document.getElementById('rateLimitWarning');
  if (existing) existing.remove();
  // TC-11: reset char count
  charCount.textContent = '0 / 200';
  postForm.querySelector('button[type="submit"]').disabled = false;
}

closePostBtn.addEventListener('click', closePostModal);
postModal.addEventListener('click', e => { if (e.target === postModal) closePostModal(); });

itemDesc.addEventListener('input', () => {
  charCount.textContent = `${itemDesc.value.length} / 200`;
});

// ===================== POST FORM SUBMIT =====================

postForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!validatePostForm()) return;

  // Rate limit check
  const rl = checkRateLimit();
  if (!rl.allowed) {
    showToast(`Too many posts. Please wait ${rl.waitMinutes} min before posting again.`);
    return;
  }

  const typeEl = postForm.querySelector('input[name="type"]:checked');

  const item = addItem({
    type:        typeEl.value,
    name:        document.getElementById('itemName').value.trim(),
    category:    document.getElementById('itemCategory').value,
    location:    document.getElementById('itemWhere').value.trim(),
    date:        document.getElementById('itemWhen').value,
    description: document.getElementById('itemDesc').value.trim(),
    posterName:  document.getElementById('posterName').value.trim(),
    verifyQ:     document.getElementById('verifyQ').value.trim(),
  });

  postModal.classList.add('hidden');
  renderBoard();
  showManageLinkModal(item.manageCode);
});

// ===================== POST FORM VALIDATION =====================

function validatePostForm() {
  clearFormErrors();
  let valid = true;

  // Type
  const typeEl = postForm.querySelector('input[name="type"]:checked');
  if (!typeEl) {
    showError('err-type', 'Please select Lost or Found.');
    valid = false;
  }

  // Item name — required, no whitespace-only, max 100 chars
  const name = document.getElementById('itemName').value.trim();
  if (!name) {
    showError('err-name', 'Item name is required.');
    document.getElementById('itemName').classList.add('invalid');
    valid = false;
  } else if (name.length > 100) {
    showError('err-name', 'Item name must be 100 characters or less.');
    document.getElementById('itemName').classList.add('invalid');
    valid = false;
  }

  // Category
  const category = document.getElementById('itemCategory').value;
  if (!category) {
    showError('err-category', 'Please select a category.');
    document.getElementById('itemCategory').classList.add('invalid');
    valid = false;
  }

  // Where — required, no whitespace-only, max 150 chars
  const where = document.getElementById('itemWhere').value.trim();
  if (!where) {
    showError('err-where', 'Location is required.');
    document.getElementById('itemWhere').classList.add('invalid');
    valid = false;
  } else if (where.length > 150) {
    showError('err-where', 'Location must be 150 characters or less.');
    document.getElementById('itemWhere').classList.add('invalid');
    valid = false;
  }

  // When — required, no future dates, not before year 2000
  const when = document.getElementById('itemWhen').value;
  if (!when) {
    showError('err-when', 'Date is required.');
    document.getElementById('itemWhen').classList.add('invalid');
    valid = false;
  } else {
    const chosen = new Date(when);
    const today  = new Date();
    today.setHours(23, 59, 59, 999); // allow today
    if (chosen > today) {
      showError('err-when', 'Date cannot be in the future.');
      document.getElementById('itemWhen').classList.add('invalid');
      valid = false;
    } else if (chosen.getFullYear() < 2000) {
      showError('err-when', 'Please enter a realistic date.');
      document.getElementById('itemWhen').classList.add('invalid');
      valid = false;
    }
  }

  // Description — already enforced by maxlength=200, but double-check
  const desc = document.getElementById('itemDesc').value;
  if (desc.length > 200) {
    // Should never reach here due to maxlength, but guard anyway
    document.getElementById('itemDesc').classList.add('invalid');
    valid = false;
  }

  // Poster nickname — required, no whitespace-only, max 50 chars
  const poster = document.getElementById('posterName').value.trim();
  if (!poster) {
    showError('err-poster', 'Nickname is required.');
    document.getElementById('posterName').classList.add('invalid');
    valid = false;
  } else if (poster.length > 50) {
    showError('err-poster', 'Nickname must be 50 characters or less.');
    document.getElementById('posterName').classList.add('invalid');
    valid = false;
  }

  // Verification question — optional, but cap length
  const verifyQ = document.getElementById('verifyQ').value.trim();
  if (verifyQ.length > 150) {
    showError('err-type', 'Verification question must be 150 characters or less.');
    valid = false;
  }

  return valid;
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearFormErrors() {
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
}

// ===================== MANAGE LINK MODAL =====================

function showManageLinkModal(code) {
  // TC-01: location.origin is "null" on file:// — build a safe URL
  let base = location.origin;
  if (!base || base === 'null') {
    base = location.href.replace(/\?.*$/, '').replace(/#.*$/, '');
    manageLinkDisplay.value = base + '?manage=' + code;
  } else {
    manageLinkDisplay.value = base + location.pathname + '?manage=' + code;
  }
  manageLinkModal.classList.remove('hidden');
}

copyLinkBtn.addEventListener('click', () => {
  const text = manageLinkDisplay.value;
  // TC-02: clipboard API fails on file://, fall back to execCommand
  if (navigator.clipboard && location.protocol !== 'file:') {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Link copied!'))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
});

function fallbackCopy(text) {
  manageLinkDisplay.select();
  try {
    document.execCommand('copy');
    showToast('Link copied!');
  } catch {
    showToast('Select the link above and copy it manually.');
  }
}

closeMangeLinkBtn.addEventListener('click', () => manageLinkModal.classList.add('hidden'));

// ===================== CONNECT MODAL =====================

function openConnectModal(item) {
  connectingItemId = item.id;
  connectTitle.textContent = item.type === 'found' ? 'Claim This Item' : 'Send a Tip';
  connectForm.reset();
  clearFormErrors();

  if (item.verifyQ) {
    verifyAnswerGroup.classList.remove('hidden');
    verifyQLabel.textContent = item.verifyQ;
  } else {
    verifyAnswerGroup.classList.add('hidden');
  }

  connectModal.classList.remove('hidden');
}

closeConnectBtn.addEventListener('click', () => connectModal.classList.add('hidden'));
connectModal.addEventListener('click', e => { if (e.target === connectModal) connectModal.classList.add('hidden'); });

connectForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateConnectForm()) return;

  const result = addMessage({
    itemId:        connectingItemId,
    senderName:    document.getElementById('senderName').value.trim(),
    senderContact: document.getElementById('senderContact').value.trim(),
    text:          document.getElementById('senderMsg').value.trim(),
    verifyAnswer:  document.getElementById('verifyAnswer').value.trim(),
  });

  // TC-04: addMessage returns null if data is invalid
  if (!result) {
    showToast('Something went wrong. Please try again.');
    return;
  }

  connectModal.classList.add('hidden');
  showToast('Message sent! Only the poster can read it.');
});

function validateConnectForm() {
  clearFormErrors();
  let valid = true;

  // Sender name — required, no whitespace-only, max 50 chars
  const name = document.getElementById('senderName').value.trim();
  if (!name) {
    showError('err-sender', 'Your name is required.');
    document.getElementById('senderName').classList.add('invalid');
    valid = false;
  } else if (name.length > 50) {
    showError('err-sender', 'Name must be 50 characters or less.');
    document.getElementById('senderName').classList.add('invalid');
    valid = false;
  }

  // Message — required, no whitespace-only, max 500 chars
  const msg = document.getElementById('senderMsg').value.trim();
  if (!msg) {
    showError('err-msg', 'Message is required.');
    document.getElementById('senderMsg').classList.add('invalid');
    valid = false;
  } else if (msg.length > 500) {
    showError('err-msg', 'Message must be 500 characters or less.');
    document.getElementById('senderMsg').classList.add('invalid');
    valid = false;
  }

  // Contact — optional, but cap length
  const contact = document.getElementById('senderContact').value.trim();
  if (contact.length > 100) {
    showError('err-msg', 'Contact detail must be 100 characters or less.');
    document.getElementById('senderContact').classList.add('invalid');
    valid = false;
  }

  // TC-05: verify answer — required if the question field is visible
  const verifyGroup = document.getElementById('verifyAnswerGroup');
  if (verifyGroup && !verifyGroup.classList.contains('hidden')) {
    const answer = document.getElementById('verifyAnswer').value.trim();
    if (!answer) {
      showError('err-verify', 'Please answer the verification question.');
      document.getElementById('verifyAnswer').classList.add('invalid');
      valid = false;
    }
  }

  return valid;
}

// ===================== MANAGE PAGE =====================

closeManageBtn.addEventListener('click', () => {
  manageModal.classList.add('hidden');
  history.replaceState(null, '', location.pathname);
});
manageModal.addEventListener('click', e => {
  if (e.target === manageModal) {
    manageModal.classList.add('hidden');
    history.replaceState(null, '', location.pathname);
  }
});

function openManagePage(code) {
  const item = getItemByCode(code);
  if (!item) {
    manageContent.innerHTML = `<p style="color:var(--clr-error)">Invalid or expired manage link.</p>`;
    manageModal.classList.remove('hidden');
    return;
  }

  const messages = getMessagesForItem(item.id);

  let msgsHtml = '';
  if (messages.length === 0) {
    msgsHtml = `<p class="no-messages">No messages yet. Share the item link to get responses.</p>`;
  } else {
    msgsHtml = messages.map(m => `
      <div class="message-card">
        <div class="msg-sender">${m.senderName || 'Anonymous'}</div>
        <div class="msg-text">${m.text || '<em>No message text.</em>'}</div>
        ${m.senderContact ? `<div class="msg-contact">📞 ${m.senderContact}</div>` : '<div class="msg-contact" style="color:var(--clr-muted);font-size:12px;">No contact provided</div>'}
        ${m.verifyAnswer  ? `<div class="msg-verify">🔑 Answer: "${m.verifyAnswer}"</div>` : ''}
        <div class="msg-time">${m.createdAt ? formatDateTime(m.createdAt) : 'Unknown time'}</div>
      </div>
    `).join('');
  }

  const returnedBtn = item.status === 'active'
    ? `<button class="btn btn-danger" id="markReturnedBtn">✔ Mark as Returned</button>`
    : `<span style="color:var(--clr-returned);font-weight:600;">✔ Already marked as returned</span>`;

  manageContent.innerHTML = `
    <div class="manage-item-info">
      <span class="badge ${item.type}">${item.type}</span>
      <h3>${item.name}</h3>
      <p>📍 ${item.location} &nbsp;·&nbsp; 📅 ${formatDate(item.date)}</p>
      <p>Category: ${item.category}</p>
      ${item.description ? `<p>${item.description}</p>` : ''}
      ${item.verifyQ ? `<p><em>Verification Q: ${item.verifyQ}</em></p>` : ''}
    </div>

    <div class="messages-section">
      <h4>Messages (${messages.length})</h4>
      ${msgsHtml}
    </div>

    <div class="manage-actions">
      ${returnedBtn}
    </div>
  `;

  manageModal.classList.remove('hidden');

  const markBtn = document.getElementById('markReturnedBtn');
  if (markBtn) {
    markBtn.addEventListener('click', () => {
      markReturned(item.id);
      renderBoard();
      manageModal.classList.add('hidden');
      history.replaceState(null, '', location.pathname);
      showToast('Item marked as returned 🎉');
    });
  }
}

// ===================== RETURNED ITEMS =====================

returnedTabBtn.addEventListener('click', () => {
  const items = getReturnedItems();
  returnedBoard.innerHTML = '';

  if (items.length === 0) {
    returnedEmpty.classList.remove('hidden');
  } else {
    returnedEmpty.classList.add('hidden');
    items.forEach(item => {
      const card = buildCard(item);
      card.className = 'card returned';
      // TC-03: replace entire footer cleanly, don't mutate innerHTML mid-flight
      const footer = card.querySelector('.card-footer');
      footer.innerHTML = `
        <span class="card-poster">Posted by <strong>${item.posterName}</strong></span>
        <span class="badge returned">Returned</span>
      `;
      returnedBoard.appendChild(card);
    });
  }

  returnedModal.classList.remove('hidden');
});

closeReturnedBtn.addEventListener('click', () => returnedModal.classList.add('hidden'));
returnedModal.addEventListener('click', e => { if (e.target === returnedModal) returnedModal.classList.add('hidden'); });

// ===================== MANAGE LINK FROM URL =====================

function checkManageLinkInUrl() {
  const params = new URLSearchParams(location.search);
  const code = params.get('manage');
  if (code) openManagePage(code);
}

// ===================== TOAST =====================

function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ===================== ESCAPE KEY — TC-14 =====================

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!postModal.classList.contains('hidden'))         { closePostModal(); return; }
  if (!manageLinkModal.classList.contains('hidden'))   { manageLinkModal.classList.add('hidden'); return; }
  if (!connectModal.classList.contains('hidden'))      { connectModal.classList.add('hidden'); return; }
  if (!manageModal.classList.contains('hidden'))       {
    manageModal.classList.add('hidden');
    history.replaceState(null, '', location.pathname);
    return;
  }
  if (!returnedModal.classList.contains('hidden'))     { returnedModal.classList.add('hidden'); return; }
});

// ===================== STARTUP =====================

seedSampleData();
renderBoard();
checkManageLinkInUrl();

// ===================== DATE HELPERS =====================

function formatDate(dateStr) {
  if (!dateStr) return '';
  // TC-10: if already ISO (contains T), use as-is; otherwise append time to fix timezone shift
  const d = dateStr.includes('T') ? new Date(dateStr) : new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return 'Unknown date';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(isoStr) {
  if (!isoStr) return 'Unknown time';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return 'Unknown time';
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
