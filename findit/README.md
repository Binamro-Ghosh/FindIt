<div align="center">

# 🔍 FindIt — Lost & Found Board

**Stop burying lost item posts in WhatsApp groups.**
**FindIt puts them on a searchable board — no accounts, no exposed contacts, no nonsense.**

[![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No Backend](https://img.shields.io/badge/Backend-None%20Needed-brightgreen?style=for-the-badge)](.)
[![PRD Complete](https://img.shields.io/badge/PRD-100%25%20Complete-blue?style=for-the-badge)](./project.md)

[Live Demo](#) · [Report a Bug](https://github.com/Binamro-Ghosh/FindIt/issues) · [Request a Feature](https://github.com/Binamro-Ghosh/FindIt/issues)

---

<img src="https://raw.githubusercontent.com/Binamro-Ghosh/FindIt/main/preview.png" alt="FindIt Preview" width="800" />

</div>

---

## 🧠 The Problem

Someone loses their college ID card. They post it on the WhatsApp group. It gets buried under 300 "okay" and "noted" replies in 10 minutes. The finder never sees it. The card sits in a drawer forever.

**FindIt fixes this.**

---

## ✨ What It Does

| Feature | Description |
|---|---|
| 📋 **Post Lost or Found** | Anyone posts an item in seconds — no account needed |
| 🔎 **Filter & Search** | Filter by Lost/Found, by category, or search by keyword |
| 🔒 **Private Messaging** | Contact the poster without exposing your phone or email publicly |
| 🔑 **Verification Questions** | Posters can set a secret question to filter fake claims |
| 🔗 **Manage Link** | A secret link replaces accounts — use it to read messages and close the case |
| ✅ **Mark as Returned** | Close the loop when the item is reunited with its owner |
| 🎉 **Returned Tab** | A hall of fame for every item that made it home |

---

## 🚀 Getting Started

Zero setup. No install. No server.

```bash
# Clone the repo
git clone https://github.com/Binamro-Ghosh/FindIt.git

# Open in browser
# Just double-click index.html — that's it.
```

Or open it directly in VS Code → right-click `index.html` → **Open with Live Server**.

---

## 🗂️ Project Structure

```
FindIt/
│
├── index.html          ← Entire app — all pages are modals
│
├── src/
│   ├── style.css       ← All styling, mobile-first, CSS variables
│   ├── data.js         ← localStorage CRUD, sanitization, rate limiting
│   └── app.js          ← All UI logic, validation, event handling
│
├── project.md          ← Full PRD and feature spec
└── README.md           ← You are here
```

---

## 🎯 How It Works — The Full Flow

```
┌─────────────┐     posts item      ┌──────────────────┐
│   Finder    │ ─────────────────▶  │   Active Board   │
│             │ ◀─ manage link ───  │                  │
└─────────────┘                     └──────────────────┘
                                            │
                                    Owner searches board
                                            │
                                            ▼
                                  clicks "This is mine"
                                            │
                                            ▼
                                  ┌─────────────────────┐
                                  │  Private Message    │
                                  │  (not public ever)  │
                                  └─────────────────────┘
                                            │
                                   Finder opens manage link
                                            │
                                            ▼
                                  reads message + contact
                                            │
                                   arranges handover
                                            │
                                            ▼
                                  clicks Mark as Returned
                                            │
                                            ▼
                                  ┌──────────────────────┐
                                  │   Item leaves board  │
                                  │   Record kept ✅     │
                                  └──────────────────────┘
```

---

## 📋 Features In Detail

### F1 · Post an Item
- Type: **Lost** or **Found** (required)
- Item name, category (8 options), location, date (no future dates), description (200 chars max), poster nickname
- **Inline validation** — every required field checked before submit
- On success → a **secret manage link** is shown once with a copy button and a warning
- Rate limited to **3 posts per hour** per browser to prevent spam

### F2 · Browse & Filter
- Active listings only, newest first
- Filter by **All / Lost / Found** + **Category** — both work together
- **Keyword search** across item name and description
- Clean empty state when nothing matches

### F3 · Connect Without Exposing Contacts
- Found items → **"This is mine"** button
- Lost items → **"I found this"** button
- Opens a form: your name, message, optional contact
- **Nothing from this form ever appears on the public board**
- Optional **verification question** set by the poster — claimants must answer it

### F4 · Manage & Close
- Secret manage link → read all messages privately
- See sender contact details (only here, nowhere else)
- **Mark as Returned** → item disappears from board, record stays
- **Returned tab** → browse all recovered items

---

## 🛡️ Security & Privacy

| Concern | How it's handled |
|---|---|
| Phone/email exposure | Contact details stored only against item, visible only via manage link |
| XSS attacks | All text input runs through `sanitize()` before storage and display |
| Fake claims | Optional verification question on every post |
| Spam posts | Rate limit: 3 posts per hour per browser |
| Manage code guessing | 20-character random alphanumeric code from a 55-char alphabet (~10³⁵ combinations) |
| URL-encoded attacks | Manage code is `decodeURIComponent`'d before lookup |

---

## 🧪 Test Coverage

14 bugs were found and fixed through systematic code review:

| ID | What was tested | Result |
|---|---|---|
| TC-01 | Manage link on `file://` protocol | Fixed — URL built from `location.href` |
| TC-02 | Copy button on `file://` protocol | Fixed — fallback to `execCommand` |
| TC-03 | Returned board card footer duplication | Fixed — full footer rebuild |
| TC-04 | Silent message drop showing success toast | Fixed — null check on `addMessage` |
| TC-05 | Verification answer bypass | Fixed — moved into form validation |
| TC-06 | URL-encoded manage code breaking lookup | Fixed — `decodeURIComponent` |
| TC-07 | Search failing on sanitized special chars | Fixed — `decodeEntities` before compare |
| TC-08 | Seed data bypassing sanitization | Fixed — all seed fields sanitized |
| TC-09 | Double-marking item as returned | Fixed — guard returns false |
| TC-10 | ISO date string breaking `formatDate` | Fixed — checks for existing `T` |
| TC-11 | Char count not resetting on modal reopen | Fixed — reset in `closePostModal` |
| TC-12 | Rate limit warning duplicating | Fixed — removed in `closePostModal` |
| TC-13 | Disabled button invisible | Fixed — `.btn:disabled` CSS style |
| TC-14 | No Escape key to close modals | Fixed — global `keydown` handler |

---

## 📱 Mobile First

Built for phones. Every layout, modal, form, and card works on a 320px screen. Tested breakpoints at 480px and below.

---

## 🗃️ Data Model

All data lives in the browser's `localStorage` — no server, no database, no account.

```
Item {
  id, type, name, category, location,
  date, description, posterName,
  verifyQ, manageCode, status, createdAt
}

Message {
  id, itemId, senderName,
  senderContact, text, verifyAnswer, createdAt
}
```

---

## 🔭 Out of Scope (v1)

These are explicitly not in this version:

- User accounts or login
- Image uploads
- Push or email notifications
- Admin moderation panel

---

## 🤝 Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT — do whatever you want with it.

---

<div align="center">

Built with 🔍 by [Binamro Ghosh](https://github.com/Binamro-Ghosh)

*Because your water bottle deserves to come home.*

</div>
