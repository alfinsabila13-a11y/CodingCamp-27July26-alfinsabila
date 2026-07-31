# Implementation Tasks: To-Do List Life Dashboard

## Overview

All implementation lives in three files: `index.html`, `css/style.css`, and `js/app.js`. No build tools, no package managers, no external dependencies. Tasks are ordered so each stage is buildable and testable before moving to the next.

---

## Tasks

- [x] 1. Scaffold project structure and HTML skeleton
  - Create `todo-life-dashboard/` with subdirectories `css/` and `js/`
  - Create `index.html` with semantic sections: `#greeting`, `#clock`, `#timer`, `#todo`, `#quicklinks`
  - Add `<link rel="stylesheet" href="css/style.css">` in `<head>`
  - Add `<script defer src="js/app.js"></script>` before `</body>`
  - Create empty `css/style.css` and `js/app.js` placeholder files
  - _References: Requirements 5.2, 5.3_

---

- [x] 2. Implement `StorageManager` and `Validator` in `js/app.js`
  - [x] 2.1 Implement `StorageManager` object literal
    - `load(key)`: `JSON.parse(localStorage.getItem(key))` wrapped in `try/catch`, returns `null` on error
    - `save(key, value)`: `localStorage.setItem(key, JSON.stringify(value))` wrapped in `try/catch`, logs warning on failure
    - `KEYS` constant: `{ TASKS: 'tld_tasks', LINKS: 'tld_links' }`
    - _References: Requirements 3.8, 3.9, 4.5, 4.6_
  - [x] 2.2 Implement `Validator` object literal
    - `isNonEmpty(str)`: returns `str.trim().length > 0`
    - `isValidUrl(str)`: returns `true` if `new URL(str)` succeeds, `false` if it throws
    - _References: Requirements 3.2, 3.6, 4.2_

---

- [x] 3. Implement `ClockModule` in `js/app.js`
  - [x] 3.1 Write `formatTime(date)`
    - Extract `hours`, `minutes`, `seconds` from the Date object
    - Pad each to 2 digits with `String.prototype.padStart(2, '0')`
    - Return `"HH:MM:SS"` string
    - _References: Requirement 1.1, Design Property 1_
  - [x] 3.2 Write `formatDate(date)`
    - Use `date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })`
    - Return the resulting string
    - _References: Requirement 1.2, Design Property 2_
  - [x] 3.3 Write `getGreeting(hour)`
    - `5–11` → `"Good Morning"`
    - `12–16` → `"Good Afternoon"`
    - `17–20` → `"Good Evening"`
    - `21–23` and `0–4` → `"Good Night"`
    - _References: Requirements 1.4–1.7, Design Property 3_
  - [x] 3.4 Wire `ClockModule.init()` and `update()`
    - `update()` calls `formatTime`, `formatDate`, `getGreeting` and writes results to `#clock-time`, `#clock-date`, `#greeting-text` DOM elements
    - `init()` calls `update()` immediately, then `setInterval(update.bind(this), 1000)`
    - _References: Requirements 1.1, 1.2, 1.3_

---

- [x] 4. Implement `TimerModule` in `js/app.js`
  - [x] 4.1 Define timer state and `formatDisplay(seconds)`
    - `state = { remaining: 1500, running: false, intervalId: null }`
    - `INITIAL_SECONDS = 1500`
    - `formatDisplay(seconds)`: split into `MM` and `SS`, pad both, return `"MM:SS"`
    - _References: Requirement 2.1, Design Property 4_
  - [x] 4.2 Implement `start()`, `stop()`, `tick()`, `complete()`
    - `start()`: guard if already running; set `running = true`; store `intervalId = setInterval(this.tick.bind(this), 1000)`; call `render()`
    - `tick()`: decrement `remaining`; if `remaining <= 0` call `complete()`; else call `render()`
    - `stop()`: `clearInterval(state.intervalId)`; set `running = false`; call `render()`
    - `complete()`: call `stop()`; set inner text of `#timer-notify` to `"Time's up! Great work 🎉"`; make it visible
    - _References: Requirements 2.2, 2.3, 2.4, 2.6_
  - [x] 4.3 Implement `reset()` and `render()`
    - `reset()`: call `stop()`; set `remaining = INITIAL_SECONDS`; clear `#timer-notify` text; call `render()`
    - `render()`: write `formatDisplay(remaining)` to `#timer-display`; set `startBtn.disabled = state.running`; set `stopBtn.disabled = !state.running`
    - _References: Requirements 2.5, 2.7, 2.8, Design Properties 4 and 5_
  - [x] 4.4 Wire button click handlers in `init()`
    - Bind Start → `start()`, Stop → `stop()`, Reset → `reset()`
    - Call `render()` on init to show initial `25:00` state
    - _References: Requirements 2.1, 2.2, 2.4, 2.5_

---

- [x] 5. Implement `TaskModule` in `js/app.js`
  - [x] 5.1 Implement `generateId()`, `save()`, and `init()`
    - `generateId()`: `Date.now().toString(36) + Math.random().toString(36).slice(2)`
    - `save()`: `StorageManager.save(StorageManager.KEYS.TASKS, this.tasks)`
    - `init()`: `this.tasks = StorageManager.load(StorageManager.KEYS.TASKS) || []`; call `render()`
    - _References: Requirements 3.9, 3.10_
  - [x] 5.2 Implement `addTask(description)`
    - Call `Validator.isNonEmpty(description)`; if false, show inline error on `#task-error` and return
    - Create `{ id: generateId(), description: description.trim(), completed: false, createdAt: Date.now() }`
    - Push to `this.tasks`; call `save()`; call `render()`; clear input field
    - _References: Requirements 3.1, 3.2_
  - [x] 5.3 Implement `toggleTask(id)`
    - Find task by `id`; flip `task.completed`; call `save()`; call `render()`
    - _References: Requirement 3.3, Design Property 8_
  - [x] 5.4 Implement `editTask(id, newDesc)`
    - Call `Validator.isNonEmpty(newDesc)`; if false, revert to previous description without saving
    - If valid, update `task.description = newDesc.trim()`; call `save()`; call `render()`
    - _References: Requirements 3.4, 3.5, 3.6_
  - [x] 5.5 Implement `deleteTask(id)`
    - `this.tasks = this.tasks.filter(t => t.id !== id)`; call `save()`; call `render()`
    - _References: Requirement 3.7_
  - [x] 5.6 Implement `render()` with inline edit support
    - Clear `#task-list`; for each task build an `<li>` containing:
      - A `<input type="checkbox">` checked if `completed`; clicking calls `toggleTask(id)`
      - A `<span>` with task description; add CSS class `task--done` if `completed` for strikethrough
      - An edit `<button>`; clicking replaces `<span>` with a pre-filled `<input>`; pressing Enter or clicking confirm calls `editTask(id, value)`; pressing Escape restores original text
      - A delete `<button>`; clicking calls `deleteTask(id)`
    - Bind the add-task form's `submit` event to call `addTask`
    - _References: Requirements 3.1, 3.3, 3.4, 3.5, 3.7_

---

- [x] 6. Implement `LinkModule` in `js/app.js`
  - [x] 6.1 Implement `generateId()`, `save()`, and `init()`
    - Same `generateId` pattern as TaskModule
    - `init()`: `this.links = StorageManager.load(StorageManager.KEYS.LINKS) || []`; call `render()`
    - _References: Requirements 4.6, 4.7_
  - [x] 6.2 Implement `addLink(label, url)`
    - Validate both `label` and `url` with `Validator.isNonEmpty`; if either fails, show inline error on `#link-error` and return
    - Push `{ id: generateId(), label: label.trim(), url: url.trim() }` to `this.links`; call `save()`; call `render()`; clear both input fields
    - _References: Requirements 4.1, 4.2_
  - [x] 6.3 Implement `deleteLink(id)`
    - `this.links = this.links.filter(l => l.id !== id)`; call `save()`; call `render()`
    - _References: Requirement 4.4_
  - [x] 6.4 Implement `render()`
    - Clear `#quicklinks-panel`; for each link build a wrapper `<div>` containing:
      - A `<button>` with `link.label` as text; clicking calls `window.open(link.url, '_blank', 'noopener,noreferrer')`
      - A delete `<button>`; clicking calls `deleteLink(id)`
    - Bind the add-link form's `submit` event to call `addLink`
    - _References: Requirements 4.1, 4.3, 4.4_

---

- [x] 7. Wire all modules in `DOMContentLoaded` handler in `js/app.js`
  - Add `document.addEventListener('DOMContentLoaded', () => { ... })` at the bottom of `app.js`
  - Inside the handler call in order: `ClockModule.init()`, `TimerModule.init()`, `TaskModule.init()`, `LinkModule.init()`
  - `StorageManager` and `Validator` require no `init()` — they are ready as object literals
  - _References: Requirements 1.3, 2.1, 3.9, 4.6_

---

- [x] 8. Write `css/style.css`
  - [x] 8.1 Base reset and CSS custom properties
    - `box-sizing: border-box` reset on `*`
    - Define on `:root`: color palette (background, surface, text, accent, danger), font stack, spacing scale, border-radius scale
    - Set `body` background color and default font
    - _References: Requirement 5.4, NFR-3_
  - [x] 8.2 Layout — dashboard grid
    - `body` uses CSS Grid with a responsive two-column layout (clock+timer left | todo+quicklinks right)
    - Each section is a `<section>` card with consistent `padding`, `border-radius`, and subtle `box-shadow`
    - Responsive breakpoint at `768px`: collapse to single-column, full-width cards
    - _References: Requirements 5.4, NFR-2_
  - [x] 8.3 Clock and greeting styles
    - Greeting text: large, bold; clock time: monospace, prominent; date: smaller, muted
    - _References: Requirement 1.1, NFR-3_
  - [x] 8.4 Timer styles
    - Timer display: large monospace font (≥ 3rem), high contrast
    - Three control buttons: consistent padding, clear hover and focus states, accessible `focus-visible` ring
    - Notification banner (`#timer-notify`): hidden by default (`display: none`), shown on completion
    - _References: Requirement 2.1, NFR-3_
  - [x] 8.5 To-do list styles
    - Task items: flex row with checkbox, text, and action buttons; clear vertical spacing
    - Completed tasks: `text-decoration: line-through`, reduced opacity via `.task--done`
    - Inline error message (`#task-error`): red accent, hidden by default
    - _References: Requirements 3.3, NFR-3_
  - [x] 8.6 Quick links styles
    - Link buttons: pill-shaped (`border-radius: 999px`), accent background, white text
    - Hover: slightly darker background; accessible `focus-visible` ring
    - Inline error message (`#link-error`): red accent, hidden by default
    - _References: Requirement 4.3, NFR-3_

---

- [x] 9. Final verification checklist
  - Open `index.html` directly in Chrome, Firefox, and Edge — confirm no console errors on load
  - Add two tasks, reload the page — confirm tasks persist from LocalStorage
  - Add a quick link, click it — confirm it opens in a new tab with `noopener,noreferrer`
  - Start the timer, click Stop — confirm the display freezes at the correct remaining time
  - Reset the timer — confirm it returns to `25:00`
  - Attempt to add a task with only spaces — confirm no task is created
  - Attempt to add a quick link with an empty label — confirm no link is created
  - Resize viewport to 375px width — confirm layout stacks to single column without overflow
  - _References: Requirements 1–5_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "4.1", "8.1"] },
    { "id": 3, "tasks": ["3.4", "4.2", "4.3", "5.1", "6.1", "8.2", "8.3", "8.4"] },
    { "id": 4, "tasks": ["4.4", "5.2", "5.3", "5.4", "5.5", "6.2", "6.3", "8.5", "8.6"] },
    { "id": 5, "tasks": ["5.6", "6.4"] },
    { "id": 6, "tasks": ["7"] },
    { "id": 7, "tasks": ["9"] }
  ]
}
```
