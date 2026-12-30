import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Layers,
  LayoutGrid,
  X,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES } from '../utils/taskUtils';
import styles from '../styles/Sidebar.module.css';

const CATEGORY_DOT_CLASS = {
  Work: styles.dotWork,
  Personal: styles.dotPersonal,
  Study: styles.dotStudy,
  Other: styles.dotOther,
};

export function Sidebar({ isOpen, onClose }) {
  const {
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    stats,
  } = useTasks();

  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const viewItems = [
    { key: 'all', label: 'All Tasks', icon: LayoutGrid, count: stats.total },
    { key: 'active', label: 'Active', icon: Circle, count: stats.active },
    {
      key: 'completed',
      label: 'Completed',
      icon: CheckCircle2,
      count: stats.completed,
    },
    {
      key: 'overdue',
      label: 'Overdue',
      icon: AlertCircle,
      count: stats.overdue,
      isDanger: stats.overdue > 0,
    },
  ];

  const handleSelectView = (viewKey) => {
    setStatusFilter(viewKey);
    onClose();
  };

  const handleSelectCategory = (categoryKey) => {
    setCategoryFilter(categoryKey);
    onClose();
  };

  return (
    <>
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropVisible : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="planify-sidebar"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className={styles.brandRow}>
          <div className={styles.brand}>
            <div className={styles.logoMark} aria-hidden="true">
              <Layers size={19} strokeWidth={2.4} />
            </div>
            <div>
              <span className={styles.brandName}>Planify</span>
              <span className={styles.brandTag}>Workspace</span>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.navGroup} aria-label="Task views">
          <div className={styles.groupLabel}>Views</div>
          {viewItems.map((item) => {
            const Icon = item.icon;
            const isActive = statusFilter === item.key && categoryFilter === 'all';
            return (
              <button
                key={item.key}
                type="button"
                className={`${styles.navItem} ${
                  isActive ? styles.navItemActive : ''
                }`}
                onClick={() => {
                  setCategoryFilter('all');
                  handleSelectView(item.key);
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={styles.navItemLeft}>
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`${styles.badge} ${
                    item.isDanger ? styles.badgeDanger : ''
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <nav className={styles.navGroup} aria-label="Task categories">
          <div className={styles.groupLabel}>Categories</div>
          <button
            type="button"
            className={`${styles.navItem} ${
              categoryFilter === 'all' ? styles.navItemActive : ''
            }`}
            onClick={() => handleSelectCategory('all')}
            aria-pressed={categoryFilter === 'all'}
          >
            <span className={styles.navItemLeft}>
              <span
                className={styles.categoryDot}
                style={{ background: 'var(--primary)' }}
                aria-hidden="true"
              />
              <span>All Categories</span>
            </span>
            <span className={styles.badge}>{stats.categoryCounts.all}</span>
          </button>

          {CATEGORIES.map((category) => {
            const isActive = categoryFilter === category;
            return (
              <button
                key={category}
                type="button"
                className={`${styles.navItem} ${
                  isActive ? styles.navItemActive : ''
                }`}
                onClick={() => handleSelectCategory(category)}
                aria-pressed={isActive}
              >
                <span className={styles.navItemLeft}>
                  <span
                    className={`${styles.categoryDot} ${
                      CATEGORY_DOT_CLASS[category] || ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>{category}</span>
                </span>
                <span className={styles.badge}>
                  {stats.categoryCounts[category] ?? 0}
                </span>
              </button>
            );
          })}
        </nav>

        <div className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <span className={styles.progressTitle}>Overall Progress</span>
            <span className={styles.progressValue}>{stats.completionRate}%</span>
          </div>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Task completion progress"
          >
            <div
              className={styles.progressFill}
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
          <p className={styles.progressCaption}>
            {stats.completed} of {stats.total}{' '}
            {stats.total === 1 ? 'task' : 'tasks'} completed
          </p>
        </div>
      </aside>
    </>
  );
}
