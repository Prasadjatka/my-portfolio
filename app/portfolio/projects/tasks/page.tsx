'use client';

import React, { useState, useEffect } from 'react';

// Define strict types for our State Pipeline Engine
interface Task {
  id: number;
  text: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
}

type FilterType = 'all' | 'active' | 'completed';

export default function TaskFlowPro() {
  // Application State Hub
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [currentDate, setCurrentDate] = useState('Fetching schedule...');
  const [isMounted, setIsMounted] = useState(false);

  // Load from LocalStorage safely on client mount
  useEffect(() => {
    setIsMounted(true);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
    document.head.appendChild(link);

    const savedTasks = localStorage.getItem('tasks_pro');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error("Error parsing tasks database", e);
      }
    }

    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('en-US', options));
  }, []);

  // Sync with Database whenever State Pipeline alters
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('tasks_pro', JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  // Operational Metrics Computations
  const totalCount = tasks.length;
  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // SVG Progress Ring Circle Math Properties
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Filter Pipeline Logic Execution
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  // Submission handler
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanValue = taskInput.trim();
    if (!cleanValue) return;

    const newTask: Task = {
      id: Date.now(),
      text: cleanValue,
      priority: priority,
      completed: false,
    };

    setTasks((prev) => [newTask, ...prev]);
    setTaskInput('');
    setPriority('medium');
  };

  // Toggle State Modification Layer
  const handleToggleState = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  // Action Panel Row Removal Handler
  const handleDeleteTask = (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      <div className="app-container">
        {/* Dashboard Top Interface */}
        <div className="header">
          <div>
            <h1>TaskFlow Pro</h1>
            <p id="current-date">{currentDate}</p>
          </div>
          {/* Progress Circle Structure */}
          <div className="progress-dashboard">
            <svg>
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent-purple)" />
                  <stop offset="100%" stopColor="var(--accent-pink)" />
                </linearGradient>
              </defs>
              <circle className="progress-bg" cx="34" cy="34" r={radius}></circle>
              <circle
                className="progress-bar"
                id="progress-ring"
                cx="34"
                cy="34"
                r={radius}
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: strokeDashoffset,
                }}
              ></circle>
            </svg>
            <div className="progress-percentage" id="progress-text">
              {percentage}%
            </div>
          </div>
        </div>

        {/* Integrated Creator Engine Block */}
        <form className="task-form" id="task-form" onSubmit={handleCreateTask}>
          <div className="form-row-top">
            <div className="input-wrapper">
              <i className="fa-solid fa-wand-magic-sparkles"></i>
              <input
                type="text"
                id="task-input"
                className="task-input"
                placeholder="Plan your next achievement..."
                autoComplete="off"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                required
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 0.5rem 0.25rem 0.5rem' }}>
            <div className="priority-select-wrapper">
              <select
                id="task-priority"
                className="priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <i className="fa-solid fa-chevron-down"></i>
            </div>
            <button type="submit" className="add-btn">
              <span>Create</span>
              <i className="fa-solid fa-plus"></i>
            </button>
          </div>
        </form>

        {/* Dynamic Sort Filters */}
        <div className="filters">
          <button
            className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('all')}
          >
            All <span className="count-badge" id="count-all">{totalCount}</span>
          </button>
          <button
            className={`filter-btn ${currentFilter === 'active' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('active')}
          >
            Active <span className="count-badge" id="count-active">{activeCount}</span>
          </button>
          <button
            className={`filter-btn ${currentFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('completed')}
          >
            Done <span className="count-badge" id="count-completed">{completedCount}</span>
          </button>
        </div>

        {/* Core Stack Deck Container */}
        <ul className="task-list" id="task-list">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <i className="fa-solid fa-cube"></i>
              <p>No objectives logged in this view.</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <li
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
                data-id={task.id}
              >
                <div className="task-left">
                  <label className="checkbox-container">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleState(task.id)}
                    />
                    <span className="checkmark"></span>
                  </label>
                  <div className="task-details">
                    <span className="task-text">{task.text}</span>
                    <span className={`prio-badge ${task.priority}`}>{task.priority}</span>
                  </div>
                </div>
                <div className="action-btns">
                  <button
                    className="delete-btn"
                    aria-label="Purge Task item row"
                    onClick={() => handleDeleteTask(task.id)}
                    type="button"
                  >
                    <i className="fa-regular fa-trash-can"></i>
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>


      {/* NEW: Premium Signature Footer Interface */}
      <footer className="app-footer">
        <p>
          Crafted with <i className="fa-solid fa-heart pulse-icon"></i> by{' '}
          <span className="signature-name">Prasad Jatkar</span>
        </p>
        <div className="footer-links">
          <span>© 2026</span>
          <span className="divider">•</span>
          <a href="#docs" aria-label="System Documentation">All Rights Reserved.</a>
        </div>
      </footer>


      {/* Styled JSX Layer */}
      <style jsx global>{`
        :root {
          --bg-gradient: linear-gradient(135deg, #090d16 0%, #111026 100%);
          --card-bg: rgba(22, 28, 45, 0.65);
          --border-color: rgba(255, 255, 255, 0.07);
          --text-primary: #f8fafc;
          --text-secondary: #94a3b8;

          --accent-purple: #818cf8;
          --accent-pink: #c084fc;

          /* Priority Colors */
          --prio-high: #f87171;
          --prio-med: #fbbf24;
          --prio-low: #38bdf8;
          --success: #34d399;
        }

        body {
          background: var(--bg-gradient);
          color: var(--text-primary);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem 1rem;
          overflow-x: hidden;
          margin: 0;
        }

        .app-container {
          width: 100%;
          max-width: 560px;
          background: var(--card-bg);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid var(--border-color);
          border-radius: 28px;
          padding: 2.5rem;
          margin-top: 2.5rem;
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0px rgba(255, 255, 255, 0.1);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
        }

        .header h1 {
          font-size: 2rem;
          font-weight: 700;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #fff 30%, var(--accent-purple) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .header p {
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin-top: 0.35rem;
          font-weight: 500;
        }

        .progress-dashboard {
          position: relative;
          width: 68px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .progress-dashboard svg {
          transform: rotate(-90deg);
          width: 100%;
          height: 100%;
        }

        .progress-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.05);
          stroke-width: 5;
        }

        .progress-bar {
          fill: none;
          stroke: url(#progressGradient);
          stroke-width: 5;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .progress-percentage {
          position: absolute;
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .task-form {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 2rem;
          background: rgba(15, 23, 42, 0.4);
          padding: 0.75rem;
          border-radius: 18px;
          border: 1px solid var(--border-color);
        }

        .form-row-top {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .input-wrapper {
          position: relative;
          flex: 1;
        }

        .input-wrapper i {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
          font-size: 1rem;
        }

        .task-input {
          width: 100%;
          padding: 1rem 1rem 1rem 2.75rem;
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 1rem;
        }

        .task-input:focus {
          outline: none;
        }

        /* Upgraded Wrapper layout structure */
.priority-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.priority-select-wrapper:hover {
  transform: translateY(-1px);
}

/* Master Option Select Box Refinement */
.priority-select {
  appearance: none;
  -webkit-appearance: none;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
  
  /* Increased sizing layout footprint for premium feel */
  height: 42px; 
  padding: 0 2.5rem 0 1.1rem;
  border-radius: 14px; /* Matches the curve profile of the create button */
  
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.2px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.priority-select:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
}

/* Dynamic active focus state with an elegant color glow */
.priority-select:focus {
  outline: none;
  border-color: var(--accent-purple);
  background: rgba(15, 23, 42, 0.6);
  box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.2), 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* Perfecting drop indicator chevron arrow spacing */
.priority-select-wrapper i {
  position: absolute;
  right: 1.1rem;
  color: var(--text-secondary);
  pointer-events: none;
  font-size: 0.8rem;
  transition: transform 0.2s ease;
}

.priority-select-wrapper:focus-within i {
  color: var(--accent-purple);
  transform: rotate(180deg); /* Playful UI twist: spins arrow on selection open */
}

/* High contrast options dropdown wrapper layer styling */
.priority-select option {
  background-color: #121324;
  color: #f8fafc;
  font-weight: 500;
  padding: 12px;
}

        .add-btn {
          background: linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-pink) 100%);
          color: white;
          border: none;
          padding: 0 1.5rem;
          height: 42px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-shadow: 0 4px 12px rgba(129, 140, 248, 0.3);
          margin-left: auto;
        }

        .add-btn:hover {
          opacity: 0.95;
          transform: translateY(-1.5px);
          box-shadow: 0 6px 20px rgba(129, 140, 248, 0.4);
        }

        .filters {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 1rem;
        }

        .filter-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 0.5rem 0.85rem;
          border-radius: 10px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }

        .filter-btn:hover {
          color: var(--text-primary);
        }

        .filter-btn.active {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-primary);
        }

        .count-badge {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-secondary);
          padding: 0.15rem 0.5rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .filter-btn.active .count-badge {
          background: var(--accent-purple);
          color: white;
        }

        .task-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          max-height: 400px;
          overflow-y: auto;
          padding-right: 0.25rem;
          margin: 0;
        }

        .task-list::-webkit-scrollbar {
          width: 5px;
        }
        .task-list::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .task-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          padding: 1.1rem;
          border-radius: 16px;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          animation: slideUpIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          gap: 1rem;
        }

        @keyframes slideUpIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .task-item:hover {
          background: rgba(255, 255, 255, 0.03);
          border-color: rgba(255, 255, 255, 0.14);
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
        }

        .task-left {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
          min-width: 0;
        }

        .checkbox-container {
          position: relative;
          width: 24px;
          height: 24px;
          cursor: pointer;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .checkbox-container input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .checkmark {
          position: absolute;
          top: 0;
          left: 0;
          width: 24px;
          height: 24px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          transition: all 0.25s ease;
        }

        .checkbox-container:hover input ~ .checkmark {
          border-color: var(--accent-purple);
        }

        .checkbox-container input:checked ~ .checkmark {
          background: var(--success);
          border-color: var(--success);
          transform: scale(0.95);
          box-shadow: 0 0 12px rgba(52, 211, 153, 0.4);
        }

        .checkmark:after {
          content: '';
          position: absolute;
          display: none;
          left: 8px;
          top: 4px;
          width: 5px;
          height: 10px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        .checkbox-container input:checked ~ .checkmark:after {
          display: block;
        }

        .task-details {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          min-width: 0;
          flex: 1;
        }

        .task-text {
          font-size: 1rem;
          font-weight: 500;
          color: var(--text-primary);
          transition: all 0.3s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }

        .prio-badge {
          display: inline-flex;
          align-items: center;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 0.15rem 0.5rem;
          border-radius: 6px;
          width: fit-content;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .prio-badge.high {
          background: rgba(248, 113, 113, 0.12);
          color: var(--prio-high);
        }
        .prio-badge.medium {
          background: rgba(251, 191, 36, 0.12);
          color: var(--prio-med);
        }
        .prio-badge.low {
          background: rgba(56, 189, 248, 0.12);
          color: var(--prio-low);
        }

        .task-item.completed {
          border-color: rgba(255, 255, 255, 0.03);
        }

        .task-item.completed .task-text {
          color: var(--text-secondary);
          text-decoration: line-through;
          opacity: 0.5;
        }

        .task-item.completed .prio-badge {
          background: rgba(255, 255, 255, 0.05) !important;
          color: var(--text-secondary) !important;
          opacity: 0.5;
        }

        .action-btns {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }

        .delete-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 0.6rem;
          border-radius: 10px;
          transition: all 0.2s ease;
          opacity: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .task-item:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          color: var(--prio-high);
          background: rgba(248, 113, 113, 0.1);
        }

        .empty-state {
          text-align: center;
          padding: 3rem 1rem;
          color: var(--text-secondary);
        }

        .empty-state i {
          font-size: 2.75rem;
          margin-bottom: 1rem;
          display: block;
          background: linear-gradient(to bottom, var(--text-secondary), rgba(255, 255, 255, 0.02));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
		
		/* Signature Footer Layout Engine */
.app-footer {
  margin-top: 2rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  animation: fadeIn 1s ease-in-out;
}

.app-footer p {
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0.3px;
  margin: 0;
}

/* Micro-interaction Highlight Name styling */
.app-footer .signature-name {
  color: var(--text-primary);
  font-weight: 600;
  position: relative;
  background: linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-pink) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.app-footer .footer-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  color: rgba(148, 163, 184, 0.45); /* Muted subtext tone */
}

.app-footer .footer-links a {
  color: rgba(148, 163, 184, 0.6);
  text-decoration: none;
  transition: color 0.2s ease;
}

.app-footer .footer-links a:hover {
  color: var(--accent-purple);
}

.app-footer .divider {
  user-select: none;
}

/* Heartbeat Icon Animation loop */
.pulse-icon {
  color: #f87171;
  margin: 0 2px;
  display: inline-block;
  animation: heartBeat 1.4s infinite cubic-bezier(0.215, 0.610, 0.355, 1);
}

@keyframes heartBeat {
  0% { transform: scale(1); }
  14% { transform: scale(1.18); }
  28% { transform: scale(1); }
  42% { transform: scale(1.18); }
  70% { transform: scale(1); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

button, .filter-btn, .add-btn, .delete-btn, .checkbox-btn {
  transition: transform 0.14s ease, filter 0.18s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

button:active, .filter-btn:active, .add-btn:active, .delete-btn:active, .checkbox-btn:active {
  transform: scale(0.95);
}

@media (max-width: 640px) {
  body {
    padding: 1rem 0.75rem;
    align-items: flex-start;
  }
  .app-container {
    padding: 1.4rem;
    margin-top: 0.75rem;
    border-radius: 22px;
  }
  .header {
    margin-bottom: 1.5rem;
    gap: 0.75rem;
  }
  .header h1 {
    font-size: 1.55rem;
  }
  .input-group, .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  .filters {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .stats-row {
    gap: 0.5rem;
  }
}
      `}</style>
    </>
  );
}