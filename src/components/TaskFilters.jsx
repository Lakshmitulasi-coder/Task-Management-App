import { useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, SORT_OPTIONS } from '../utils/taskUtils';
import { SearchBar } from './SearchBar';
import { ConfirmDialog } from './ConfirmDialog';
import styles from '../styles/TaskFilters.module.css';

export function TaskFilters() {
  const {
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    stats,
    hasActiveFilters,
    resetFilters,
    clearCompleted,
  } = useTasks();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const statusTabs = [
    { key: 'all', label: 'All', count: stats.total },
    { key: 'active', label: 'Active', count: stats.active },
    { key: 'completed', label: 'Completed', count: stats.completed },
  ];

  const handleTabKeyDown = (event, currentIndex) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % statusTabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + statusTabs.length) % statusTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = statusTabs.length - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      const nextKey = statusTabs[nextIndex].key;
      setStatusFilter(nextKey);
      const nextTab = document.getElementById(`status-tab-${nextKey}`);
      nextTab?.focus();
    }
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.topRow}>
        <SearchBar />

        <div className={styles.controls}>
          <div className={styles.selectGroup}>
            <Filter size={15} aria-hidden="true" />
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              className={styles.select}
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.selectGroup}>
            <ArrowUpDown size={15} aria-hidden="true" />
            <label htmlFor="sort-tasks" className="sr-only">
              Sort tasks
            </label>
            <select
              id="sort-tasks"
              className={styles.select}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.tabs} role="tablist" aria-label="Filter tasks by status">
          {statusTabs.map((tab, index) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                id={`status-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive || (statusFilter === 'overdue' && index === 0) ? 0 : -1}
                className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
                onClick={() => setStatusFilter(tab.key)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <span>{tab.label}</span>
                <span className={styles.tabCount}>{tab.count}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.controls}>
          {hasActiveFilters && (
            <button
              type="button"
              className={styles.utilityButton}
              onClick={resetFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}

          {stats.completed > 0 && (
            <button
              type="button"
              className={`${styles.utilityButton} ${styles.clearCompletedButton}`}
              onClick={() => setConfirmClearOpen(true)}
            >
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear completed</span>
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear completed tasks?"
        description={`This will permanently delete ${stats.completed} completed ${
          stats.completed === 1 ? 'task' : 'tasks'
        }. This action cannot be undone.`}
        confirmLabel="Clear completed"
        onConfirm={() => {
          clearCompleted();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
