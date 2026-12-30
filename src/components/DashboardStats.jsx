import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListTodo,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import styles from '../styles/DashboardStats.module.css';

export function DashboardStats() {
  const { stats, statusFilter, setStatusFilter, categoryFilter, setCategoryFilter } =
    useTasks();

  const cards = [
    {
      key: 'all',
      label: 'Total Tasks',
      value: stats.total,
      hint: `${stats.completionRate}% done`,
      icon: ListTodo,
      iconClass: styles.iconTotal,
      hintClass: '',
    },
    {
      key: 'completed',
      label: 'Completed',
      value: stats.completed,
      hint: stats.completed === 1 ? '1 finished' : `${stats.completed} finished`,
      icon: CheckCircle2,
      iconClass: styles.iconCompleted,
      hintClass: stats.completed > 0 ? styles.hintSuccess : '',
    },
    {
      key: 'active',
      label: 'Active',
      value: stats.active,
      hint:
        stats.active === 0
          ? 'All clear'
          : stats.overdue > 0
          ? `incl. ${stats.overdue} overdue`
          : 'In progress',
      icon: Clock,
      iconClass: styles.iconPending,
      hintClass: '',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      value: stats.overdue,
      hint: stats.overdue > 0 ? 'Needs attention' : 'On schedule',
      icon: AlertTriangle,
      iconClass: styles.iconOverdue,
      hintClass: stats.overdue > 0 ? styles.hintDanger : styles.hintSuccess,
    },
  ];

  return (
    <section className={styles.grid} aria-label="Task overview statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = statusFilter === card.key && categoryFilter === 'all';
        return (
          <button
            key={card.key}
            type="button"
            className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
            onClick={() => {
              setCategoryFilter('all');
              setStatusFilter(card.key);
            }}
            aria-pressed={isActive}
            aria-label={`${card.label}: ${card.value}. Filter tasks by ${card.label.toLowerCase()}.`}
          >
            <div className={styles.topRow}>
              <span className={styles.label}>{card.label}</span>
              <span className={`${styles.iconBox} ${card.iconClass}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className={styles.valueRow}>
              <span className={styles.value}>{card.value}</span>
              <span className={`${styles.hint} ${card.hintClass}`}>
                {card.hint}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
