# FindIt — Lost & Found Board

## Overview

A web app that replaces WhatsApp group posts and notice boards for lost and found items. Anyone can post, browse, and filter listings, contact a poster without seeing their personal details, and mark items as returned.

**Core goal:** Reunite items with owners quickly, with no personal contact details on any public page.

---

## Users

| Role | What they do |
|------|-------------|
| Owner | Lost something — posts it or searches Found listings |
| Finder | Found something — posts it and waits for the owner |
| Browser | Scans the board for anything familiar |

---

## Features

### F1 · Post an Item

| Field | Details |
|-------|---------|
| Type | Lost / Found (required) |
| Item name | Text, required |
| Category | Bottle, ID Card, Electronics, Keys, Stationery, Clothing, Bag, Other (required) |
| Where | Text, required |
| When | Date, required, no future dates |
| Description | Max 200 characters |
| Poster nickname | Required, shown on card |

- Inline validation blocks submission if required fields are missing.
- On submit, the poster receives a **secret manage link** (unique code), shown once with a copy button and a clear warning.

---

### F2 · Browse and Filter

- Shows active listings only, newest first, as cards.
- Filters: **All / Lost / Found** and **Category** — work together.
- Optional keyword search on item name and description.
- Empty state message: *"No items match your filters."*

---

### F3 · Connect Without Exposing Contacts

- Found item cards show **"This is mine"**; Lost item cards show **"I found this"**.
- Clicking opens a short form: sender name, message, optional contact detail.
- The message is stored against that item and is **only visible via the poster's manage link**.
- Nothing from the message form appears on any public page.
- Optional: poster sets a **verification question** (e.g. *"What sticker is under the bottle?"*) that claimants must answer.

---

### F4 · Mark as Returned

- On the manage page, the poster can read all messages and click **Mark as Returned**.
- Status changes **Active → Returned**. The record is not deleted.
- Returned items disappear from the main board.
- Optional: a **"Returned" tab** showing recovered items.

---

## Data Model

```
Item
  id            unique identifier
  type          "lost" | "found"
  name          string
  category      enum (Bottle | ID Card | Electronics | Keys | Stationery | Clothing | Bag | Other)
  location      string
  date          date (no future)
  description   string (max 200 chars)
  posterName    string
  manageCode    string (long, random, unguessable)
  status        "active" | "returned"
  createdAt     timestamp

Message
  id            unique identifier
  itemId        → Item.id
  senderName    string
  senderContact string (optional, private)
  text          string
  createdAt     timestamp
```

---

## User Flow

1. Finder posts an item and saves the manage link.
2. Owner filters by Found, spots the item, clicks "This is mine", and sends a message.
3. Finder opens the manage link, reads the message, and arranges handover using the contact the owner shared.
4. Finder clicks **Mark as Returned** — item leaves the board.

---

## Non-Functional Requirements

| Concern | Requirement |
|---------|------------|
| Privacy | No phone or email on any public view |
| Responsiveness | Mobile-first; usable on small screens |
| Auth | No sign-up; manage link replaces accounts |
| Performance | Board loads fast; filters apply instantly |
| Safety | Sanitize all text input; manage codes must be long and random |

---

## Out of Scope (v1)

User accounts, image uploads, push/email notifications, admin moderation panel.

---

## Acceptance Criteria

- [x] Lost and Found items can both be posted, with inline validation.
- [x] Type and category filters work individually and together.
- [x] No public page exposes phone numbers or emails.
- [x] Messages are visible only via the item's manage link.
- [x] Returned items no longer appear on the active board.
- [x] Layout works on a phone screen.

---

## Risks and Mitigations

| Risk | Mitigation |
|------|-----------|
| Fake claims on found items | Optional verification question |
| Lost manage link | Show clearly once, with copy button and warning |
| Spam posts | Character limits; basic rate limiting (moderation later) |

---

## Build Order

1. Data model and sample listings
2. Browse cards
3. Filters
4. Post form
5. Connect messages
6. Manage link and Returned status
7. Polish and testing
