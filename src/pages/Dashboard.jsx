import { useCallback, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { DashboardStats } from '../components/DashboardStats';
import { TaskForm } from '../components/TaskForm';
import { TaskFilters } from '../components/TaskFilters';
import { TaskList } from '../components/TaskList';
import styles from '../styles/Dashboard.module.css';

export function Dashboard() {
  const {
    filteredTasks,
    stats,
    storageError,
    clearStorageError,
    toast,
    dismissToast,
  } = useTasks();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
    if (menuButtonRef.current && window.innerWidth <= 1024) {
      menuButtonRef.current.focus();
    }
  }, []);

  return (
    <div className={styles.appShell}>
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      <div className={styles.mainArea}>
        <Header
          isSidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <main className={styles.content}>
          {storageError && (
            <div className={styles.errorBanner} role="alert">
              <div className={styles.errorBannerText}>
                <AlertTriangle size={17} />
                <span>{storageError}</span>
              </div>
              <button
                type="button"
                className={styles.errorDismiss}
                onClick={clearStorageError}
                aria-label="Dismiss storage error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <DashboardStats />

          <TaskForm />

          <section className={styles.taskSection} aria-label="Tasks">
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitleGroup}>
                <h2 className={styles.sectionTitle}>Your Tasks</h2>
                <span className={styles.resultCount}>
                  Showing {filteredTasks.length} of {stats.total}
                </span>
              </div>
            </div>

            <TaskFilters />

            <TaskList />
          </section>
        </main>
      </div>

      {toast && (
        <div
          key={toast.id}
          className={`${styles.toast} ${
            toast.tone === 'success' ? styles.toastSuccess : styles.toastInfo
          }`}
          role="status"
          aria-live="polite"
        >
          <span className={styles.toastMessage}>
            {toast.tone === 'success' ? (
              <CheckCircle2 size={17} aria-hidden="true" />
            ) : (
              <Info size={17} aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </span>
          <div className={styles.toastActions}>
            {toast.action && (
              <button
                type="button"
                className={styles.toastUndo}
                onClick={toast.action.onClick}
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              className={styles.toastClose}
              onClick={dismissToast}
              aria-label="Dismiss notification"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
