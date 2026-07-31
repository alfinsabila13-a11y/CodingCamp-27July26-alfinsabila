# Design Document: To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a single-page web application (`index.html`) built with HTML5, CSS3, and Vanilla JavaScript. It has zero external dependencies and requires no build step. Four self-contained feature modules — Clock/Greeting, Focus Timer, To-Do List, and Quick Links — share a single JavaScript entry point (`js/app.js`) and a single stylesheet (`css/style.css`). All user data is persisted exclusively in the browser's `localStorage`.

The design deliberately avoids frameworks to keep the bundle size at zero and load time near-instant. Module separation is achieved through conventional namespacing in a single JS file.

---

## Architecture

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/app.js]

    C --> D[StorageManager]
    C --> E[ClockModule]
    C --> F[TimerModule]
    C --> G[TaskModule]
    C --> H[LinkModule]

    E --> D
    F --> D
    G --> D
    H --> D

    D --> I[(localStorage)]
```

The application follows a **module object pattern**: each functional area is an object literal with `init()`, internal state, and DOM-manipulation methods. `app.js` calls each module's `init()` in a `DOMContentLoaded` listener.

```mermaid
sequenceDiagram
    participant Browser
    participant app.js
    participant StorageManager
    participant Modules

    Browser->>app.js: DOMContentLoaded
    app.js->>StorageManager: init()
    app.js->>Modules: ClockModule.init()
    app.js->>Modules: TimerModule.init()
    app.js->>Modules: TaskModule.init()
    app.js->>Modules: LinkModule.init()
    Modules->>StorageManager: load(key)
    StorageManager-->>Modules: saved data or null
    Modules->>Browser: render initial UI
```

---

## Components and Interfaces

### StorageManager

Responsible for all `localStorage` reads and writes. Provides a typed façade so other modules never call `localStorage` directly.

```js
const StorageManager = {
  // Returns parsed JSON value for key, or null if missing/corrupted
  load(key) { /* JSON.parse(localStorage.getItem(key)) */ },
  // Serialises value to JSON and writes to key
  save(key, value) { /* localStorage.setItem(key, JSON.stringify(value)) */ },
  KEYS: {
    TASKS: 'tld_tasks',
    LINKS: 'tld_links',
  }
};
```

### Validator

Pure-function utility with no side effects. Centralises all input validation.

```js
const Validator = {
  isNonEmpty(str)  { /* str.trim().length > 0 */ },
  isValidUrl(str)  { /* attempts new URL(str), catches on invalid */ },
};
```

### ClockModule

Owns the clock/greeting section of the DOM.

```js
const ClockModule = {
  init()          { /* start setInterval(update, 1000) */ },
  update()        { /* write formatted time/date/greeting to DOM */ },
  formatTime(d)   { /* returns "HH:MM:SS" string */ },
  formatDate(d)   { /* returns "Weekday, D Month YYYY" string */ },
  getGreeting(h)  { /* returns greeting string for hour 0-23 */ },
};
```

### TimerModule

Owns the focus-timer section.

```js
const TimerModule = {
  INITIAL_SECONDS: 1500,  // 25 * 60
  state: { remaining: 1500, running: false, intervalId: null },
  init()    { /* bind buttons, render */ },
  start()   { /* set running=true, setInterval tick */ },
  stop()    { /* clearInterval, running=false */ },
  reset()   { /* stop, restore remaining to INITIAL_SECONDS */ },
  tick()    { /* decrement remaining; if 0 → complete() */ },
  complete(){ /* stop, notify user */ },
  render()  { /* update DOM display and button disabled states */ },
  formatDisplay(seconds) { /* returns "MM:SS" */ },
};
```

### TaskModule

Owns the to-do list section.

```js
const TaskModule = {
  tasks: [],   // Array of { id, description, completed, createdAt }
  init()               { /* load from storage, render */ },
  addTask(description) { /* validate, create task object, push, save, render */ },
  toggleTask(id)       { /* flip completed flag, save, render */ },
  editTask(id, newDesc){ /* validate, update description, save, render */ },
  deleteTask(id)       { /* filter out by id, save, render */ },
  generateId()         { /* returns Date.now() + Math.random() string */ },
  save()               { /* StorageManager.save(TASKS, this.tasks) */ },
  render()             { /* clear list DOM, render each task item */ },
};
```

### LinkModule

Owns the quick-links panel.

```js
const LinkModule = {
  links: [],   // Array of { id, label, url }
  init()              { /* load from storage, render */ },
  addLink(label, url) { /* validate both fields, push, save, render */ },
  deleteLink(id)      { /* filter out by id, save, render */ },
  save()              { /* StorageManager.save(LINKS, this.links) */ },
  render()            { /* clear panel DOM, render each link button */ },
};
```

---

## Data Models

### Task Object

```js
{
  id:          String,   // unique identifier (timestamp + random)
  description: String,   // non-empty, user-provided text
  completed:   Boolean,  // false = pending, true = done
  createdAt:   Number,   // Unix timestamp (Date.now())
}
```

### Quick Link Object

```js
{
  id:    String,   // unique identifier
  label: String,   // non-empty display text
  url:   String,   // non-empty URL string
}
```

### LocalStorage Schema

| Key          | Type             | Description                          |
|--------------|------------------|--------------------------------------|
| `tld_tasks`  | `JSON Array`     | Serialised array of Task objects     |
| `tld_links`  | `JSON Array`     | Serialised array of Quick Link objects |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Formatting Correctness

*For any* valid `Date` object, `ClockModule.formatTime(date)` SHALL return a string matching the pattern `HH:MM:SS` where HH ∈ [00..23], MM ∈ [00..59], SS ∈ [00..59].

**Validates: Requirements 1.1**

---

### Property 2: Date Formatting Completeness

*For any* valid `Date` object, `ClockModule.formatDate(date)` SHALL return a string that contains the full weekday name, the numeric day, the month name, and the four-digit year.

**Validates: Requirements 1.2**

---

### Property 3: Greeting Correctness for All Hours

*For any* integer hour in the range [0..23], `ClockModule.getGreeting(hour)` SHALL return exactly one of `"Good Morning"`, `"Good Afternoon"`, `"Good Evening"`, or `"Good Night"`, and every valid hour SHALL map to precisely one greeting as defined in requirements 1.4–1.7.

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

---

### Property 4: Focus Timer Reset Invariant

*For any* `TimerModule` state (running, paused, or stopped with any remaining seconds value), calling `TimerModule.reset()` SHALL result in `state.remaining === 1500` and `state.running === false`.

**Validates: Requirements 2.5**

---

### Property 5: Timer Button State Machine

*For any* `TimerModule` state where `state.running === true`, the Start button SHALL be disabled and the Stop button SHALL be enabled. *For any* state where `state.running === false`, the Stop button SHALL be disabled and the Start button SHALL be enabled.

**Validates: Requirements 2.7, 2.8**

---

### Property 6: Task Addition Grows the List

*For any* task list containing N tasks and *for any* non-empty string description, calling `TaskModule.addTask(description)` SHALL result in a task list containing N+1 tasks where the new task has `completed === false` and `description` equal to the provided input.

**Validates: Requirements 3.1**

---

### Property 7: Whitespace Input Is Rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), both `TaskModule.addTask(str)` and `TaskModule.editTask(id, str)` SHALL leave the task list unchanged, and `LinkModule.addLink(label, url)` SHALL leave the links collection unchanged when either argument is whitespace-only.

**Validates: Requirements 3.2, 3.6, 4.2**

---

### Property 8: Task Completion Toggle Is Idempotent Over Two Calls

*For any* task with any completion state `s`, calling `TaskModule.toggleTask(id)` twice SHALL result in `completed === s` (the original value is restored).

**Validates: Requirements 3.3**

---

### Property 9: Storage Round-Trip Consistency

*For any* array of Task objects or Quick Link objects, serialising via `StorageManager.save(key, data)` and then deserialising via `StorageManager.load(key)` SHALL produce a deeply equal array to the original.

**Validates: Requirements 3.8, 3.9, 4.5, 4.6**

---

## Error Handling

| Scenario | Handling Strategy |
|---|---|
| `localStorage` unavailable (private mode, quota exceeded) | `StorageManager.save` wraps in `try/catch`; logs warning to console; UI continues in-memory without crashing |
| `localStorage` contains malformed JSON | `StorageManager.load` returns `null` on parse error; calling module initialises with empty array |
| Task/Link creation with empty input | `Validator.isNonEmpty` returns false; module shows inline validation message and takes no further action |
| Focus Timer reaches zero | `TimerModule.complete()` clears the interval, displays an on-page notification banner, does not call `alert()` (to avoid blocking the page) |
| URL opening blocked by browser | `window.open` call is made; if blocked, browser will show its own pop-up notification; no additional handling needed |

---

## Testing Strategy

This feature is a pure-frontend Vanilla JS application. It uses no build system, so tests will be written as plain JS test scripts runnable in a browser console or with a minimal test runner like [Jest](https://jestjs.io/) configured for jsdom.

### Unit Tests

Unit tests cover specific examples and edge cases for each module:

- **ClockModule**: specific known Date values → expected formatted strings
- **TimerModule**: state transitions (start → running, stop → paused, reset → initial)
- **TaskModule**: add/edit/delete/toggle with representative inputs; empty LocalStorage initialization
- **LinkModule**: add/delete with valid and invalid inputs
- **Validator**: boundary inputs (empty string `""`, single space `" "`, tab `"\t"`, valid non-empty string)

### Property-Based Tests

Property-based testing is appropriate here because the core modules are pure functions or near-pure logic with well-defined input/output contracts. The library chosen is **[fast-check](https://fast-check.dev/)** (JavaScript PBT library).

Each property test runs a minimum of **100 iterations** with randomly generated inputs.

| Property | Test Strategy |
|---|---|
| Property 1: Time formatting | Generate random Date objects; assert regex `/^\d{2}:\d{2}:\d{2}$/` |
| Property 2: Date formatting | Generate random Date objects; assert all four components present |
| Property 3: Greeting for all hours | Generate integers 0–23; assert exactly one of four greeting strings |
| Property 4: Reset invariant | Generate random timer states; call reset(); assert remaining===1500, running===false |
| Property 5: Button state machine | Generate running/paused states; assert correct button disabled states |
| Property 6: Task addition grows list | Generate random non-empty strings and existing task arrays; assert length N+1 |
| Property 7: Whitespace rejection | Generate whitespace-only strings; assert list unchanged |
| Property 8: Toggle idempotence | Generate tasks with random completion states; double-toggle; assert original state restored |
| Property 9: Storage round-trip | Generate random task/link arrays; save then load; assert deep equality |

**Tag format**: Each property test is annotated with:
`// Feature: todo-life-dashboard, Property N: <property_text>`

### Integration Tests

- Dashboard loads with pre-populated LocalStorage → all items render correctly
- Empty LocalStorage → all sections render empty without errors
- Full user flow: add task → mark complete → edit → delete → verify final state
