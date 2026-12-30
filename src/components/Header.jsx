import { CalendarDays, Menu, Moon, Sun } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import styles from '../styles/Header.module.css';

const STATUS_TITLES = {
  all: 'All Tasks',
  active: 'Active Tasks',
  completed: 'Completed Tasks',
  overdue: 'Overdue Tasks',
};

function getHeaderHeading(statusFilter, categoryFilter) {
  if (categoryFilter !== 'all' && statusFilter !== 'all') {
    return `${categoryFilter} · ${STATUS_TITLES[statusFilter] || 'Tasks'}`;
  }
  if (categoryFilter !== 'all') {
    return `${categoryFilter} Tasks`;
  }
  return STATUS_TITLES[statusFilter] || 'Dashboard';
}

export function Header({ onOpenSidebar, isSidebarOpen = false, menuButtonRef }) {
  const { theme, toggleTheme, statusFilter, categoryFilter, stats } = useTasks();

  const heading = getHeaderHeading(statusFilter, categoryFilter);
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const subtitle =
    stats.active === 0 && stats.total > 0
      ? 'All caught up! Great work today.'
      : stats.overdue > 0
      ? `${stats.active} active · ${stats.overdue} overdue`
      : `${stats.active} active ${stats.active === 1 ? 'task' : 'tasks'}`;

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.left}>
          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            aria-expanded={isSidebarOpen}
            aria-controls="planify-sidebar"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className={styles.headingGroup}>
            <h1 className={styles.title}>{heading}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>
        </div>

        <div className={styles.actions}>
          <div className={styles.datePill} aria-label={`Today is ${formattedDate}`}>
            <CalendarDays size={15} aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>

          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun size={17} aria-hidden="true" />
            ) : (
              <Moon size={17} aria-hidden="true" />
            )}
            <span className={styles.themeLabel}>
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
