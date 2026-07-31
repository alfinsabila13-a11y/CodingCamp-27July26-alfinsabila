# Requirements Document

## Introduction

The **To-Do List Life Dashboard** is a single-page, browser-based productivity hub built with HTML, CSS, and Vanilla JavaScript. It consolidates four core utilities — a live clock with contextual greeting, a Pomodoro-style focus timer, a full-featured to-do list, and a quick-link launcher — into one clean, minimal interface. All data is persisted exclusively via the browser's LocalStorage API with no backend server required.

---

## Glossary

- **Dashboard**: The single-page HTML application users interact with in their browser.
- **Clock**: The live display component showing the current time and date, updated every second.
- **Greeting**: A contextual salutation derived from the current hour of the day.
- **Focus_Timer**: The countdown timer component implementing a 25-minute Pomodoro cycle.
- **Task**: A user-defined to-do item with a description, completion state, and unique identifier.
- **Task_List**: The collection of all Task items rendered in the Dashboard.
- **Quick_Link**: A user-defined shortcut record composed of a label and a URL.
- **Quick_Links_Panel**: The rendered collection of all Quick_Link items.
- **LocalStorage**: The browser's `localStorage` Web API used for client-side data persistence.
- **Storage_Manager**: The JavaScript module responsible for reading and writing data to LocalStorage.
- **Validator**: The JavaScript module responsible for validating user input before it is processed.

---

## Requirements

### Requirement 1: Live Clock and Greeting

**User Story:** As a user, I want to see the current time, date, and a contextual greeting on the Dashboard, so that I have at-a-glance awareness of the current moment when I open the app.

#### Acceptance Criteria

1. THE Clock SHALL display the current time in HH:MM:SS format.
2. THE Clock SHALL display the current date including the full weekday name, day, month, and year (e.g., "Friday, 1 August 2025").
3. WHEN the Dashboard is loaded, THE Clock SHALL begin updating the displayed time every 1000 milliseconds.
4. WHEN the current hour is between 05:00 and 11:59, THE Greeting SHALL display "Good Morning".
5. WHEN the current hour is between 12:00 and 16:59, THE Greeting SHALL display "Good Afternoon".
6. WHEN the current hour is between 17:00 and 20:59, THE Greeting SHALL display "Good Evening".
7. WHEN the current hour is between 21:00 and 04:59, THE Greeting SHALL display "Good Night".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer, so that I can use the Pomodoro technique to stay focused during work sessions.

#### Acceptance Criteria

1. WHEN the Dashboard is loaded, THE Focus_Timer SHALL display an initial countdown of 25:00 (twenty-five minutes and zero seconds).
2. WHEN a user clicks the Start button, THE Focus_Timer SHALL begin counting down one second at a time.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every 1000 milliseconds.
4. WHEN a user clicks the Stop button, THE Focus_Timer SHALL pause the countdown and retain the current remaining time.
5. WHEN a user clicks the Reset button, THE Focus_Timer SHALL stop counting and restore the display to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and notify the user via a browser alert or visible on-page message.
7. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL disable the Start button to prevent duplicate intervals.
8. WHILE the Focus_Timer is paused or stopped, THE Focus_Timer SHALL disable the Stop button.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to add, edit, complete, and delete tasks in a persistent list, so that I can track and manage my daily responsibilities.

#### Acceptance Criteria

1. WHEN a user submits a non-empty task description, THE Task_List SHALL create a new Task with a unique identifier and add it to the list.
2. WHEN a user attempts to submit an empty or whitespace-only task description, THE Validator SHALL prevent the Task from being created and maintain the current Task_List state.
3. WHEN a user toggles the completion control on a Task, THE Task_List SHALL update that Task's completion state to the opposite of its current state.
4. WHEN a user activates the edit control on a Task, THE Dashboard SHALL display an editable input field pre-filled with the Task's current description.
5. WHEN a user confirms an edit with a non-empty description, THE Task_List SHALL update the Task's description and exit the edit mode.
6. WHEN a user confirms an edit with an empty or whitespace-only description, THE Validator SHALL prevent the update and retain the Task's previous description.
7. WHEN a user activates the delete control on a Task, THE Task_List SHALL permanently remove that Task from the list.
8. WHEN any Task is created, updated, or deleted, THE Storage_Manager SHALL immediately write the updated Task_List to LocalStorage.
9. WHEN the Dashboard is loaded, THE Storage_Manager SHALL read and restore all previously saved Tasks from LocalStorage.
10. IF LocalStorage contains no saved Task data, THE Task_List SHALL render an empty list without error.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and launch custom URL shortcuts, so that I can access my frequently-used websites directly from the Dashboard without typing URLs.

#### Acceptance Criteria

1. WHEN a user submits a Quick_Link with a non-empty label and a non-empty URL, THE Quick_Links_Panel SHALL add the new Quick_Link to the collection.
2. WHEN a user attempts to submit a Quick_Link with an empty label or an empty URL, THE Validator SHALL prevent the Quick_Link from being created.
3. WHEN a user clicks a Quick_Link button, THE Dashboard SHALL open the associated URL in a new browser tab.
4. WHEN a user activates the delete control on a Quick_Link, THE Quick_Links_Panel SHALL permanently remove that Quick_Link from the collection.
5. WHEN any Quick_Link is added or deleted, THE Storage_Manager SHALL immediately write the updated Quick_Links collection to LocalStorage.
6. WHEN the Dashboard is loaded, THE Storage_Manager SHALL read and restore all previously saved Quick_Links from LocalStorage.
7. IF LocalStorage contains no saved Quick_Links data, THE Quick_Links_Panel SHALL render an empty panel without error.

---

### Requirement 5: Cross-Browser Compatibility and Performance

**User Story:** As a user, I want the Dashboard to work reliably across modern browsers and load quickly, so that I can use it as my everyday start page regardless of my browser choice.

#### Acceptance Criteria

1. THE Dashboard SHALL function correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari.
2. THE Dashboard SHALL use only one CSS file located at `css/style.css` and only one JavaScript file located at `js/app.js`.
3. THE Dashboard SHALL be structured as a single HTML file (`index.html`) that references the CSS and JS files above.
4. THE Dashboard SHALL render a responsive layout that adapts to viewport widths from 320px to 1920px.
5. WHEN the Dashboard is loaded, THE Dashboard SHALL display content and become interactive within 2 seconds on a standard broadband connection.