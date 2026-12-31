# Planify — Task Management Dashboard

A modern, responsive SaaS-style task management application built with **React**, **Vite**, **Context API**, **CSS Modules**, and browser **localStorage** persistence.

## Features

### Core Functionality
- **Add Tasks**: Create tasks with a title, optional due date, priority (`High`, `Medium`, `Low`), and category (`Work`, `Personal`, `Study`, `Other`). Form inputs reset automatically after submission.
- **Validation & Duplicate Prevention**: Blocks empty, whitespace-only, too-short (`< 2` chars), overly long (`> 120` chars), invalid calendar dates, and duplicate task titles (case-insensitive, whitespace-normalized) with clear inline error messages.
- **Display Tasks**: Clean task cards displaying four separate, color-coded badges:
  - **Status**: green `Completed`, red `Overdue` (plus red left border), or blue `Active`
  - **Priority**: red `High`, orange `Medium`, green `Low`
  - **Category**: `Work`, `Personal`, `Study`, `Other`
  - **Due Date**: relative labels (`Today`, `Yesterday`, `Tomorrow`), consistent local dates (`MMM D` / `MMM D, YYYY`), full-date hover tooltips, or a subtle `No due date` indicator
- **Complete & Undo**: Custom checkbox toggles task completion immediately with strikethrough styling, updated progress/stats, and a toast notification featuring an **Undo** action. Completed tasks are never marked overdue.
- **Inline Editing**: Edit title, due date (with quick clear button), priority, and category directly in place with **Save Changes** and **Cancel** buttons plus keyboard shortcuts (`Enter` to save, `Escape` to cancel).
- **Delete with Confirmation**: Accessible confirmation dialog (`Cancel` / `Delete`) prevents accidental single-task deletion and bulk **Clear completed** actions, with success toast feedback.
- **Search, Filter & Sort**:
  - Live case-insensitive title search with clear button (`Escape` clears)
  - Status filters (`All`, `Active`, `Completed`, plus `Overdue` view)
  - Category filters (`All Categories`, `Work`, `Personal`, `Study`, `Other`)
  - Combined filtering support and **Reset filters** button
  - Sorting by **Newest First**, **Oldest First**, **Due Date (Earliest / Latest)**, and **Priority (High → Low / Low → High)**
- **Dashboard Overview**: Interactive statistic cards (`Total Tasks`, `Completed`, `Active`, `Overdue`) and sidebar progress bar. `Total = Completed + Active`, with `Overdue` tracked as a subset of `Active`. Clicking any stat card filters the task list immediately.
- **Contextual Empty States**: Dedicated empty states for an empty board (with **Load sample tasks**), zero active tasks, zero completed tasks, zero overdue tasks, and unmatched search/filters.
- **Dark Mode**: Light/dark theme toggle persisted in `localStorage` and initialized from the system color-scheme preference.
- **Data Persistence**: Automatic `localStorage` saving/loading with safe JSON parsing, ID deduplication, cross-tab `storage` sync, and a dismissible error banner if stored data is corrupted or unavailable.
- **Responsive Design**: Collapsible slide-in sidebar drawer on tablet and mobile viewports (`<= 1024px`) with backdrop overlay, `Escape` dismissal, and zero horizontal overflow across desktop, laptop, tablet, and mobile.
- **Accessibility**: Semantic landmarks, ARIA labels, `role="alertdialog"` modal with focus trap and focus restoration, `role="tablist"` arrow-key navigation (`ArrowLeft` / `ArrowRight` / `Home` / `End`), and visible `:focus-visible` states.

## Tech Stack

- **React 18** (functional components & hooks: `useState`, `useEffect`, `useContext`, `useMemo`, `useCallback`, `useRef`, `React.memo`)
- **Vite 6**
- **JavaScript (ES6+)**
- **CSS Modules** + CSS custom properties for light/dark theming
- **Lucide React** for icons
- **Browser `localStorage`** for persistence

## Project Structure

```text
task-management-app/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── components/
    │   ├── ConfirmDialog.jsx
    │   ├── DashboardStats.jsx
    │   ├── Header.jsx
    │   ├── SearchBar.jsx
    │   ├── Sidebar.jsx
    │   ├── TaskFilters.jsx
    │   ├── TaskForm.jsx
    │   ├── TaskItem.jsx
    │   └── TaskList.jsx
    ├── context/
    │   └── TaskContext.jsx
    ├── hooks/
    │   └── useLocalStorage.js
    ├── pages/
    │   └── Dashboard.jsx
    ├── styles/
    │   ├── ConfirmDialog.module.css
    │   ├── Dashboard.module.css
    │   ├── DashboardStats.module.css
    │   ├── Header.module.css
    │   ├── SearchBar.module.css
    │   ├── Sidebar.module.css
    │   ├── TaskFilters.module.css
    │   ├── TaskForm.module.css
    │   ├── TaskItem.module.css
    │   ├── TaskList.module.css
    │   └── global.css
    ├── utils/
    │   └── taskUtils.js
    ├── App.jsx
    └── main.jsx
```

## Getting Started

### Prerequisites
- Node.js `18+` (tested with Node `v22.15.0`)
- npm `9+`

### Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

After running `npm run dev`, open the local URL printed by Vite (typically `http://localhost:5173/`).

## Storage Keys

Planify stores data locally in your browser under two keys:

| Key | Purpose |
| --- | --- |
| `planify_tasks` | JSON array of task objects (seeded with sample tasks only on first visit when the key does not exist) |
| `planify_theme` | Selected UI theme (`"light"` or `"dark"`) |

## Keyboard Shortcuts

- **Enter** in Add Task or Edit Task form: Submit / Save Changes
- **Escape** in Edit Task form: Cancel editing
- **Escape** in Search bar: Clear search query
- **Escape** in Delete / Clear Completed dialog: Close dialog (focus returns to trigger)
- **Escape** in Mobile sidebar drawer: Close drawer (focus returns to menu button)
- **Arrow Left / Right / Home / End** on status tabs: Move between `All`, `Active`, and `Completed`

## License

This project is intended for educational and personal use.
