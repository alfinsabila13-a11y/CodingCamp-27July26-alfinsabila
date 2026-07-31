// js/app.js — implementation

// --- StorageManager -----------------------------------------------------------
const StorageManager = {
  KEYS: {
    TASKS: 'tld_tasks',
    LINKS: 'tld_links',
  },

  /**
   * Load and parse a value from localStorage.
   * @param {string} key
   * @returns {*} Parsed value, or null on missing key or parse error.
   */
  load(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      console.warn(`StorageManager.load: failed to parse key "${key}"`, e);
      return null;
    }
  },

  /**
   * Serialize and save a value to localStorage.
   * @param {string} key
   * @param {*} value
   */
  save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`StorageManager.save: failed to save key "${key}"`, e);
    }
  },
};

// ---------------------------------------------------------------------------
// Validator — input validation helpers
// References: Requirements 3.2, 3.6, 4.2
// ---------------------------------------------------------------------------
const Validator = {
  /**
   * Returns true if the string contains at least one non-whitespace character.
   * @param {string} str
   * @returns {boolean}
   */
  isNonEmpty(str) {
    return str.trim().length > 0;
  },

  /**
   * Returns true if str is a syntactically valid URL, false otherwise.
   * Uses the URL constructor — throws on invalid input.
   * @param {string} str
   * @returns {boolean}
   */
  isValidUrl(str) {
    try {
      new URL(str);
      return true;
    } catch {
      return false;
    }
  },
};

// ---------------------------------------------------------------------------
// ClockModule — clock, date, and greeting logic
// References: Requirements 1.1â€“1.7
// ---------------------------------------------------------------------------
const ClockModule = {
  /**
   * Format a Date object as a "HH:MM:SS" string.
   * References: Requirement 1.1, Design Property 1
   * @param {Date} date
   * @returns {string}  e.g. "09:05:03"
   */
  formatTime(date) {
    const hours   = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  },

  /**
   * Format a Date as a human-readable date string.
   * References: Requirement 1.2, Design Property 2
   * @param {Date} date
   * @returns {string} e.g. "Monday, July 28, 2025"
   */
  formatDate(date) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  /**
   * Returns a greeting string based on the current hour (0â€“23).
   * References: Requirements 1.4â€“1.7, Design Property 3
   * @param {number} hour - Integer 0â€“23
   * @returns {string}
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 16) return 'Good Afternoon';
    if (hour >= 17 && hour <= 20) return 'Good Evening';
    return 'Good Night'; // 21â€“23 and 0â€“4
  },

  /**
   * Read the current time and push formatted values into the DOM.
   * References: Requirements 1.1, 1.2, 1.3
   */
  update() {
    const now = new Date();
    document.getElementById('clock-time').textContent  = this.formatTime(now);
    document.getElementById('clock-date').textContent  = this.formatDate(now);
    // Build greeting with optional name suffix
    const base = this.getGreeting(now.getHours());
    const name = (typeof NameModule !== 'undefined') ? NameModule.getName() : '';
    document.getElementById('greeting-text').textContent = name
      ? `${base}, ${name}!`
      : base;
  },

  /**
   * Perform an immediate update then schedule updates every second.
   * References: Requirements 1.1, 1.2, 1.3
   */
  init() {
    this.update();
    setInterval(this.update.bind(this), 1000);
  },
};

// ---------------------------------------------------------------------------
// TimerModule — Pomodoro countdown timer
// References: Requirement 2.1, Design Property 4
// ---------------------------------------------------------------------------
const TimerModule = {
  /** Default Pomodoro duration in seconds (25 minutes). */
  INITIAL_SECONDS: 1500,

  /** Mutable timer state. */
  state: {
    remaining: 1500,
    running: false,
    intervalId: null,
  },

  /**
   * Convert a raw second count into a padded "MM:SS" display string.
   * References: Requirement 2.1, Design Property 4
   * @param {number} seconds - Total seconds remaining (non-negative integer).
   * @returns {string} e.g. "25:00", "04:07"
   */
  formatDisplay(seconds) {
    const mm = Math.floor(seconds / 60);
    const ss = seconds % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  },

  /**
   * Start the countdown timer.
   * Guard against double-starting; sets a 1-second interval calling tick().
   * References: Requirements 2.2, 2.3
   */
  start() {
    if (this.state.running) return;
    this.state.running = true;
    this.state.intervalId = setInterval(this.tick.bind(this), 1000);
    this.render();
  },

  /**
   * Decrement remaining time by one second each interval tick.
   * Calls complete() when time runs out, otherwise calls render().
   * References: Requirement 2.3
   */
  tick() {
    this.state.remaining -= 1;
    if (this.state.remaining <= 0) {
      this.complete();
    } else {
      this.render();
    }
  },

  /**
   * Stop the countdown timer and clear the interval.
   * References: Requirement 2.4
   */
  stop() {
    clearInterval(this.state.intervalId);
    this.state.running = false;
    this.render();
  },

  /**
   * Called when the timer reaches zero.
   * Stops the timer and displays the completion notification.
   * References: Requirements 2.6
   */
  complete() {
    this.stop();
    const notify = document.getElementById('timer-notify');
    if (notify) {
      notify.textContent = "Time's up! Great work 🎉";
      notify.style.display = 'block';
    }
  },

  /**
   * Reset the timer back to its initial 25:00 state.
   * Stops any running interval, restores remaining to INITIAL_SECONDS,
   * clears and hides the notification banner, then re-renders.
   * References: Requirements 2.5, 2.7
   */
  reset() {
    this.stop();
    this.state.remaining = this.INITIAL_SECONDS;
    const notify = document.getElementById('timer-notify');
    if (notify) {
      notify.textContent = '';
      notify.style.display = 'none';
    }
    this.render();
  },

  /**
   * Update the DOM to reflect the current timer state.
   * Writes the formatted countdown to #timer-display and toggles the
   * disabled attribute on the Start and Stop buttons.
   * References: Requirements 2.8, Design Properties 4 and 5
   */
  render() {
    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = this.formatDisplay(this.state.remaining);
    }
    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = this.state.running;
    if (stopBtn)  stopBtn.disabled  = !this.state.running;
  },

  /**
   * Bind button click handlers and render the initial timer state.
   * References: Requirements 2.1, 2.2, 2.4, 2.5
   */
  init() {
    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');
    if (startBtn) startBtn.addEventListener('click', this.start.bind(this));
    if (stopBtn)  stopBtn.addEventListener('click', this.stop.bind(this));
    if (resetBtn) resetBtn.addEventListener('click', this.reset.bind(this));
    this.render();
  },
};

// ---------------------------------------------------------------------------
// TaskModule — to-do task management
// References: Requirements 3.9, 3.10
// ---------------------------------------------------------------------------
const TaskModule = {
  /** In-memory task list, loaded from localStorage on init. */
  tasks: [],

  /**
   * Generate a unique ID using timestamp + random suffix.
   * @returns {string}
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  },

  /**
   * Persist the current task list to localStorage.
   * References: Requirement 3.9
   */
  save() {
    StorageManager.save(StorageManager.KEYS.TASKS, this.tasks);
  },

  /**
   * Load persisted tasks from localStorage and render the list.
   * References: Requirements 3.9, 3.10
   */
  init() {
    this.tasks = StorageManager.load(StorageManager.KEYS.TASKS) || [];
    this.render();
  },

  /**
   * Add a new task after validating the description.
   * Shows an inline error on #task-error if the description is empty/whitespace.
   * References: Requirements 3.1, 3.2
   * @param {string} description
   */
  addTask(description) {
    const errorEl = document.getElementById('task-error');

    if (!Validator.isNonEmpty(description)) {
      if (errorEl) errorEl.textContent = 'Task description cannot be empty.';
      return;
    }

    if (errorEl) errorEl.textContent = '';

    const task = {
      id: this.generateId(),
      description: description.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    this.tasks.push(task);
    this.save();
    this.render();

    const inputEl = document.getElementById('task-input');
    if (inputEl) inputEl.value = '';
  },

  /**
   * Toggle the completed state of a task by its ID.
   * Finds the task, flips its `completed` boolean, then persists and re-renders.
   * References: Requirement 3.3, Design Property 8
   * @param {string} id - The unique task ID to toggle.
   */
  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.save();
      this.render();
    }
  },

  /**
   * Remove a task by ID, then persist and re-render the list.
   * References: Requirement 3.7
   * @param {string} id - The unique ID of the task to delete.
   */
  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.save();
    this.render();
  },

  /**
   * Edit the description of an existing task.
   * If newDesc is blank (whitespace-only), revert the UI without saving.
   * If valid, update the task description, persist, and re-render.
   * References: Requirements 3.4, 3.5, 3.6
   * @param {string} id - The task ID to update.
   * @param {string} newDesc - The new description text.
   */
  editTask(id, newDesc) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    if (!Validator.isNonEmpty(newDesc)) {
      // Revert the UI to the stored description without saving
      this.render();
      return;
    }

    task.description = newDesc.trim();
    this.save();
    this.render();
  },

  /**
   * Render the task list into #task-list and bind the add-task form.
   * Each task gets a checkbox, description span, edit button, and delete button.
   * The edit button replaces the span with a text input for inline editing.
   * References: Requirements 3.1, 3.3, 3.4, 3.5, 3.7
   */
  render() {
    const listEl = document.getElementById('task-list');
    if (!listEl) return;

    // Clear existing items
    listEl.innerHTML = '';

    const displayTasks = (typeof SortModule !== 'undefined') ? SortModule.sort(this.tasks) : this.tasks;
    displayTasks.forEach(task => {
      // --- <li> ---
      const li = document.createElement('li');
      if (task.completed) {
        li.classList.add('task--done');
      }

      // --- checkbox ---
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('click', this.toggleTask.bind(this, task.id));

      // --- description span ---
      const span = document.createElement('span');
      span.textContent = task.description;

      // --- edit button ---
      const editBtn = document.createElement('button');
      editBtn.className = 'task-edit-btn';
      editBtn.textContent = '✏️';
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.addEventListener('click', () => {
        // Replace the span with a pre-filled text input
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = task.description;
        editInput.style.flex = '1';

        li.replaceChild(editInput, span);
        editInput.focus();
        editInput.select();

        editInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            this.editTask(task.id, editInput.value);
          } else if (e.key === 'Escape') {
            this.render();
          }
        });
      });

      // --- delete button ---
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'task-delete-btn';
      deleteBtn.textContent = '🗑️';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.addEventListener('click', this.deleteTask.bind(this, task.id));

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(editBtn);
      li.appendChild(deleteBtn);
      listEl.appendChild(li);
    });

    // --- Bind the add-task form submit (only once) ---
    if (!this._formBound) {
      const form = document.getElementById('task-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const inputEl = document.getElementById('task-input');
          if (inputEl) {
            this.addTask(inputEl.value);
          }
        });
        this._formBound = true;
      }
    }
  },
};

// ---------------------------------------------------------------------------
// LinkModule — quick links management
// References: Requirements 4.6, 4.7
// ---------------------------------------------------------------------------
const LinkModule = {
  /** In-memory array of link objects loaded from / persisted to localStorage. */
  links: [],

  /**
   * Generate a short unique ID using timestamp and random components.
   * @returns {string}
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  },

  /**
   * Persist the current links array to localStorage.
   * References: Requirement 4.6
   */
  save() {
    StorageManager.save(StorageManager.KEYS.LINKS, this.links);
  },

  /**
   * Load links from localStorage and render the list.
   * References: Requirements 4.6, 4.7
   */
  init() {
    this.links = StorageManager.load(StorageManager.KEYS.LINKS) || [];
    this.render();
  },

  /**
   * Add a new quick link after validating label and url.
   * Shows an inline error on #link-error if either field is empty/whitespace.
   * References: Requirements 4.1, 4.2
   * @param {string} label
   * @param {string} url
   */
  addLink(label, url) {
    const errorEl = document.getElementById('link-error');

    if (!Validator.isNonEmpty(label)) {
      if (errorEl) errorEl.textContent = 'Link label cannot be empty.';
      return;
    }

    if (!Validator.isNonEmpty(url)) {
      if (errorEl) errorEl.textContent = 'Link URL cannot be empty.';
      return;
    }

    if (errorEl) errorEl.textContent = '';

    this.links.push({
      id: this.generateId(),
      label: label.trim(),
      url: url.trim(),
    });

    this.save();
    this.render();

    const labelInput = document.getElementById('link-label-input');
    const urlInput   = document.getElementById('link-url-input');
    if (labelInput) labelInput.value = '';
    if (urlInput)   urlInput.value   = '';
  },

  /**
   * Remove a link by ID, then persist and re-render the list.
   * References: Requirement 4.4
   * @param {string} id - The unique ID of the link to delete.
   */
  deleteLink(id) {
    this.links = this.links.filter(l => l.id !== id);
    this.save();
    this.render();
  },

  /**
   * Render the current links list into #quicklinks-panel and bind the
   * add-link form submit event (guarded against double-binding).
   * References: Requirements 4.1, 4.3, 4.4
   */
  render() {
    const panel = document.getElementById('quicklinks-panel');
    if (panel) {
      panel.innerHTML = '';

      this.links.forEach(link => {
        const wrapper = document.createElement('div');

        // Open-link button
        const openBtn = document.createElement('button');
        openBtn.className = 'link-open-btn';
        openBtn.textContent = link.label;
        openBtn.addEventListener('click', () => {
          window.open(link.url, '_blank', 'noopener,noreferrer');
        });

        // Delete-link button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'link-delete-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.addEventListener('click', this.deleteLink.bind(this, link.id));

        wrapper.appendChild(openBtn);
        wrapper.appendChild(deleteBtn);
        panel.appendChild(wrapper);
      });
    }

    // Bind form submit — guard against double-binding with _formBound flag
    if (!this._formBound) {
      const form = document.getElementById('link-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const label = (document.getElementById('link-label-input')?.value ?? '');
          const url   = (document.getElementById('link-url-input')?.value ?? '');
          this.addLink(label, url);
        });
        this._formBound = true;
      }
    }
  },
};

// ---------------------------------------------------------------------------
// ThemeModule — light/dark theme toggle with localStorage persistence
// ---------------------------------------------------------------------------
const ThemeModule = {
  STORAGE_KEY: 'tld_theme',

  /** Returns the currently active theme: 'light' | 'dark' */
  getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'light';
  },

  /** Apply a theme and persist it. */
  apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    StorageManager.save(this.STORAGE_KEY, theme);
    this._updateToggleButton(theme);
  },

  /** Toggle between light and dark. */
  toggle() {
    this.apply(this.getTheme() === 'light' ? 'dark' : 'light');
  },

  /** Sync button label/icon to current theme. */
  _updateToggleButton(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    if (theme === 'dark') {
      btn.textContent = '☀️';
      btn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      btn.textContent = '🌙';
      btn.setAttribute('aria-label', 'Switch to dark mode');
    }
  },

  init() {
    // Theme already applied by inline script in <head> before first paint.
    // Just sync the button state.
    this._updateToggleButton(this.getTheme());
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', this.toggle.bind(this));
  },
};

// ---------------------------------------------------------------------------
// SortModule — task list sort order with localStorage persistence
// ---------------------------------------------------------------------------
const SortModule = {
  STORAGE_KEY: 'tld_sort_order',
  DEFAULT: 'date',
  _order: 'date',

  /** Returns the active sort order string. */
  getOrder() {
    return this._order;
  },

  /**
   * Sort a shallow copy of the tasks array according to the active order.
   * Does NOT mutate the original array.
   * @param {Array} tasks
   * @returns {Array} sorted copy
   */
  sort(tasks) {
    const copy = tasks.slice();
    switch (this._order) {
      case 'alpha':
        copy.sort((a, b) =>
          a.description.localeCompare(b.description, undefined, { sensitivity: 'base' })
        );
        break;
      case 'completed-last':
        copy.sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          return a.createdAt - b.createdAt;
        });
        break;
      case 'date':
      default:
        copy.sort((a, b) => a.createdAt - b.createdAt);
        break;
    }
    return copy;
  },

  /** Set a new sort order, persist it, and re-render the task list. */
  setOrder(order) {
    this._order = order;
    StorageManager.save(this.STORAGE_KEY, order);
    // Sync <select> visual state
    const sel = document.getElementById('sort-select');
    if (sel) sel.value = order;
    TaskModule.render();
  },

  init() {
    const saved = StorageManager.load(this.STORAGE_KEY);
    this._order = (saved === 'alpha' || saved === 'completed-last') ? saved : this.DEFAULT;
    const sel = document.getElementById('sort-select');
    if (sel) {
      sel.value = this._order;
      sel.addEventListener('change', (e) => this.setOrder(e.target.value));
    }
  },
};

// ---------------------------------------------------------------------------
// NameModule — custom name in greeting with localStorage persistence
// ---------------------------------------------------------------------------
const NameModule = {
  STORAGE_KEY: 'tld_user_name',
  _name: '',

  /** Returns the stored name, or empty string if none. */
  getName() {
    return this._name;
  },

  /** Save a name. Trims whitespace; ignores empty strings. */
  setName(raw) {
    const trimmed = raw.trim();
    if (!Validator.isNonEmpty(trimmed)) return;
    this._name = trimmed;
    StorageManager.save(this.STORAGE_KEY, trimmed);
    // Sync input field
    const input = document.getElementById('name-input');
    if (input) input.value = trimmed;
    ClockModule.update();
  },

  /** Clear the stored name and revert the greeting. */
  clearName() {
    this._name = '';
    try { localStorage.removeItem(this.STORAGE_KEY); } catch(e) {}
    const input = document.getElementById('name-input');
    if (input) input.value = '';
    ClockModule.update();
  },

  init() {
    const saved = StorageManager.load(this.STORAGE_KEY);
    if (saved && Validator.isNonEmpty(saved)) {
      this._name = saved.trim();
      const input = document.getElementById('name-input');
      if (input) input.value = this._name;
    }

    // Bind form submit
    const form = document.getElementById('name-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('name-input')?.value ?? '';
        this.setName(val);
      });
    }

    // Bind clear button
    const clearBtn = document.getElementById('name-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearName());
    }
  },
};

// ---------------------------------------------------------------------------
// Bootstrap — wire all modules on DOMContentLoaded
// References: Requirements 1.3, 2.1, 3.9, 4.6
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  ThemeModule.init();   // init theme first (button sync)
  NameModule.init();    // init name before clock so first update includes name
  ClockModule.init();
  TimerModule.init();
  SortModule.init();    // init sort before TaskModule so first render uses saved order
  TaskModule.init();
  LinkModule.init();
});
