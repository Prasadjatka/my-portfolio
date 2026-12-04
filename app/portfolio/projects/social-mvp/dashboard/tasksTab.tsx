import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle,
  Pin,
  Lightbulb,
  Flame,
  Target,
  FileText,
  
  Sun,
  Dumbbell,
  Coffee,
  Utensils,
  Briefcase,
  Users,
  Droplet,
  ShoppingCart,
  Heart,
  BookOpen,
  Calendar,
  Plane,
  MapPin,
  Trophy,
  Gamepad2,
  Cake,
  Tv,
  Headphones,
  Wine,
  Bed
} from "lucide-react";
import { encryptData, decryptData } from "@/lib/encryptionUtils";

type Task = {
  text: string;
  done: boolean;
  icon: string;
};

type TasksTabProps = {
  isMobile: boolean;
  userId?: string;
};

export default function TasksTab({ isMobile, userId }: TasksTabProps) {
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const today = new Date();
  const ICONS = [
  { key: "MEDITATION", icon: Sun, label: "Meditation" },
  { key: "GYM", icon: Dumbbell, label: "Gym" },
  { key: "COFFEE", icon: Coffee, label: "Coffee" },
  { key: "EAT", icon: Utensils, label: "Eat" },

  { key: "WORK", icon: Briefcase, label: "Work" },
  { key: "MEETING", icon: Users, label: "Meeting" },
  { key: "LIQUID", icon: Droplet, label: "Water" },

  { key: "SHOPPING", icon: ShoppingCart, label: "Shopping" },
  { key: "FAVORITE", icon: Heart, label: "Favorite" },
  { key: "READING", icon: BookOpen, label: "Reading" },
  { key: "EVENT", icon: Calendar, label: "Event" },

  { key: "TRAVEL", icon: Plane, label: "Travel" },
  { key: "LOCATION", icon: MapPin, label: "Location" },

  { key: "SPORTS", icon: Trophy, label: "Sports" },
  { key: "GAMES", icon: Gamepad2, label: "Games" },
  { key: "BIRTHDAY", icon: Cake, label: "Birthday" },
  { key: "TV", icon: Tv, label: "TV" },
  { key: "MUSIC", icon: Headphones, label: "Music" },

  { key: "PARTY", icon: Wine, label: "Party" },
  { key: "SLEEP", icon: Bed, label: "Sleep" }
];
const ICON_MAP = Object.fromEntries(
  ICONS.map(i => [i.key, i.icon])
);
  const [currentMonthIndex, setCurrentMonthIndex] = useState(today.getMonth());
  const [dates, setDates] = useState<{ day: string, date: number, key: string }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [tasksState, setTasksState] = useState<Record<string, Task[]>>({});
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [newTaskText, setNewTaskText] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("COFFEE");
  const [taskDate, setTaskDate] = useState(today.toDateString());
  const [persistTasks, setPersistTasks] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  /* -------------------- PERSISTENCE LOGIC -------------------- */

  const tasksStorageKey = userId ? `social_mvp_tasks_${userId}` : null;
  const consentStorageKey = userId ? `social_mvp_tasks_storage_consent_${userId}` : null;

  useEffect(() => {
    if (typeof window === "undefined") { alert("some this went wrong "); return };
    if (!tasksStorageKey || !consentStorageKey || !userId) {
      setTasksState({});
      setPersistTasks(false);
      return;
    }

    const saved = localStorage.getItem(tasksStorageKey);
    const consent = localStorage.getItem(consentStorageKey);

    if (saved) {
      const parsed = decryptData(saved);
      if (parsed && parsed.ownerId === userId && parsed.tasks && typeof parsed.tasks === "object") {
        setTasksState(parsed.tasks);
        setPersistTasks(true);
      } else {
        setTasksState({});
        setPersistTasks(consent === "true");
      }
    } else {
      setTasksState({});
      setPersistTasks(consent === "true");
    }

    if (consent === "true") {
      setShowCookieConsent(false);
    } else {
      setShowCookieConsent(true);
    }
  }, [userId, tasksStorageKey, consentStorageKey]);

  const saveToLocalStorage = () => {
    if (!tasksStorageKey || !consentStorageKey || !userId) return;
    const payload = encryptData({ ownerId: userId, tasks: tasksState });
    if (!persistTasks) {
      if (confirm("Allow saving tasks in browser memory? This will persist your tasks across sessions.")) {
        setPersistTasks(true);
        localStorage.setItem(consentStorageKey, "true");
        localStorage.setItem(tasksStorageKey, payload);
      }
    } else {
      localStorage.setItem(tasksStorageKey, payload);
    }
  };

  useEffect(() => {
    if (persistTasks && tasksStorageKey && userId) {
      localStorage.setItem(tasksStorageKey, encryptData({ ownerId: userId, tasks: tasksState }));
    }
  }, [tasksState, persistTasks, tasksStorageKey, userId]);

  /* -------------------- DATE LOGIC -------------------- */

  useEffect(() => {
    const newDates = Array.from({ length: 7 }).map((_, i) => {
      const date = new Date();
      date.setMonth(currentMonthIndex);
      date.setDate(today.getDate() - 1 + i);
      return {
        day: DAYS[date.getDay()],
        date: date.getDate(),
        key: date.toDateString()
      };
    });

    setDates(newDates);

    setTasksState(prev => {
      const updated = { ...prev };
      newDates.forEach(d => {
        if (!updated[d.key]) updated[d.key] = [];
      });
      return updated;
    });

    const todayIndex = newDates.findIndex(d =>
      new Date(d.key).toDateString() === today.toDateString()
    );

    setSelectedIndex(todayIndex >= 0 ? todayIndex : 1);

    setTimeout(() => {
      if (scrollRef.current) {
        const container = scrollRef.current;
        const secondButton = container.children[1] as HTMLElement;

        if (secondButton) {
          // scroll so that second button aligns left
          const scrollTo = secondButton.offsetLeft - 65; // adjust 16–32 for how much yesterday shows
          container.scrollLeft = scrollTo;
        }
      }
    }, 80);
  }, [currentMonthIndex]);

  const selectedDate = dates[selectedIndex];
  const tasks = selectedDate ? tasksState[selectedDate.key] : [];

  /* -------------------- HANDLERS -------------------- */

  const toggleTask = (i: number) => {
    if (!selectedDate) return;
    const key = selectedDate.key;
    const updated = [...tasksState[key]];
    updated[i].done = !updated[i].done;
    setTasksState({ ...tasksState, [key]: updated });
  };

  const deleteTask = (i: number) => {
    if (!selectedDate) return;
    const key = selectedDate.key;
    const updated = tasksState[key].filter((_, idx) => idx !== i);
    setTasksState({ ...tasksState, [key]: updated });
  };

  const addTask = () => {
    if (!taskDate || newTaskText.trim() === "") return;
    const key = taskDate;
    const updated = [
      ...(tasksState[key] || []),
      { text: newTaskText, done: false, icon: selectedIcon }
    ];
    setTasksState({ ...tasksState, [key]: updated });
    setNewTaskText("");
    setSelectedIcon("COFFEE");
    setShowBottomSheet(false);
  };

  const openBottomSheet = () => {
    setTaskDate(selectedDate?.key || today.toDateString());
    setSelectedIcon("COFFEE");
    setNewTaskText("");
    setShowBottomSheet(true);
  };

  /* -------------------- LAYOUT -------------------- */

  const wrapperStyle: React.CSSProperties = {
    height: "100dvh",
    width: "100%",
    maxWidth: "100vw",   // 👈 prevents overflow
    overflowX: "hidden", // 👈 prevents horizontal scroll
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg)",
    position: "relative"
  };

  const desktopCard: React.CSSProperties = isMobile
    ? {
      height: "100%",
      width: "100%",
    } : {
      margin: "24px auto",
      width: "100%",
      maxWidth: "80%",
      height: "calc(100% - 48px)",
      background: "var(--bg)",
      borderRadius: "24px",
      boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden"
    };

  return (
    <div style={wrapperStyle}>
      <div style={desktopCard}>

        {/* HEADER */}
        <div style={{
          padding: isMobile ? "16px" : "28px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <h2 style={{
            fontSize: isMobile ? "20px" : "26px",
            fontWeight: 700,
            color: "#bdbdbd"
          }}>
            {MONTHS[currentMonthIndex]}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setCurrentMonthIndex((currentMonthIndex + 11) % 12)}
                style={navBtn}
              >◀</button>
              <button
                onClick={() => setCurrentMonthIndex((currentMonthIndex + 1) % 12)}
                style={navBtn}
              >▶</button>
            </div>            
		</div>
        </div>


        {/* DATE ROW */}
        <div
          ref={scrollRef}
          style={{
            display: "flex",
            gap: isMobile ? "14px" : "20px",
            padding: isMobile ? "0 16px" : "0 32px",
            overflowX: "auto",
            justifyContent: isMobile ? "flex-start" : "center",
            scrollBehavior: "smooth",
            WebkitOverflowScrolling: "touch",
            paddingBottom: "8px"
          }}
        >
          {dates.map((item, index) => {
            const active = selectedIndex === index;
            const isSunday = item.day === "Sun";
			const hasTasks = tasksState[item.key]?.length > 0;

            return (
              <button
                key={item.key}
                onClick={() => setSelectedIndex(index)}
                style={{
                  flex: "0 0 auto",
                  // ↓ slightly smaller width
                  minWidth: isMobile ? "70px" : "92px",

                  // ↓ slightly tighter padding
                  padding: isMobile ? "12px 8px" : "18px 14px",
                  borderRadius: "18px",
                  border: active ? "2px solid var(--accent-hover)" : "1px solid var(--accent)",
                  background: active ? 'var(--accent)' : "#ffffff",
                  color: active ? 'var(--text)' : isSunday ? "#dc2626" : "#0f172a",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  transition: "all 0.2s ease",
				  position: "relative"
                }}
              >
                <span style={{ fontSize: "13px", opacity: 0.85 }}>{item.day}</span>
                <span style={{ fontSize: isMobile ? "18px" : "22px", fontWeight: 700 }}>
                  {item.date}
                </span>
				

  {/* red dot if tasks */}
  {hasTasks && (
    <span
      style={{
        position: "absolute",
        top: "12px",
        right: "12px",
        width: "8px",
        height: "8px",
        background: "#ef4444",
        borderRadius: "50%",
        boxShadow: "0 0 0 2px white"
      }}
    />
  )}
              </button>
            );
          })}
        </div>



        {/* VOLATILE WARNING */}
        {!persistTasks && (
  <div
    style={{
      background: "var(--accent-soft)",
      padding: 20,
      borderRadius: 16,
      maxWidth: 420,
      margin: "16px auto"
    }}
  >
    <style>
      {`
        .save-btn {
          flex: 4;
          padding: 10px 16px;
          background: var(--accent);
          color: var(--text);
          border: none;
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 2px 12px rgba(0,0,0,0.4);
          transition: background 0.3s ease, transform 0.15s ease, box-shadow 0.15s ease;
        }

        .save-btn:hover {
          background: var(--accent-hover);
          box-shadow: 0 4px 16px rgba(0,0,0,0.45);
        }

        .save-btn:active {
          transform: scale(0.97);
          box-shadow: 0 2px 8px rgba(0,0,0,0.25);
        }

        .notnow-btn {
          flex: 1;
          padding: 10px 16px;
          background: transparent;
          border: 2px solid var(--accent);
          color: var(--text);
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
          margin-right: 10px;
          transition: background 0.2s ease, transform 0.1s ease;
        }

        .notnow-btn:hover {
          background: rgba(255,255,255,0.05);
        }

        .notnow-btn:active {
          transform: scale(0.97);
        }
      `}
    </style>

    {/* Heading */}
    <h3 style={{ marginTop: 0, color: "var(--text)" }}>
      Save Your Tasks?
    </h3>

    {/* Description */}
    <p
      style={{
        fontSize: 13,
        color: "var(--text)",
        lineHeight: 1.6
      }}
    >
      Your task list is currently stored in temporary memory.
      If you close this page, all tasks will be erased.
      <br /><br />
      You can save them locally in your browser so they persist between sessions.
      Your data will remain on this device only and is never sent to any server.
    </p>

    {/* Buttons */}
    <div style={{ display: "flex", marginTop: 16 }}>
      
      {/* Not Now */}
      <button
        onClick={() => {}}
        className="notnow-btn"
      >
        Not Now
      </button>

      {/* Save Tasks */}
      <button
        onClick={saveToLocalStorage}
        className="save-btn"
      >
        Save Tasks
      </button>

    </div>
  </div>
)}


        {/* TASK LIST */}
<div
  style={{
    flex: 1,
    overflowY: "auto",
    padding: isMobile ? "16px" : "32px",
    display: "flex",
    justifyContent: "center", // always center horizontally
    alignItems: tasks.length === 0 ? "center" : "flex-start",
  }}
>
  {tasks.length === 0 ? (
    <p
      style={{
        color: "var(--text)",
        fontStyle: "italic",
        fontSize: "16px",
        textAlign: "center",
      }}
    >
      No tasks 🎉
    </p>
  ) : (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        width: "100%",
        maxWidth: isMobile ? "100%" : "75%",
      }}
    >
      {tasks.map((task, i) => {
        const Icon = ICON_MAP[task.icon as keyof typeof ICON_MAP] || Coffee; // ✅ define Icon component here

        return (
          <li
            key={i}
            style={{
              ...taskItem,
              boxShadow: task.done
                ? "0 1px 4px rgba(0,0,0,0.03)"
                : "0 6px 16px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                flex: 1,
                cursor: "pointer",
              }}
              onClick={() => toggleTask(i)}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: task.done ? 0.4 : 1,
                  transition: "opacity 0.2s ease",
				  color: 'var(--accent)',
                }}
              >
                <Icon size={26} /> {/* ✅ render Lucide icon */}
              </div>

              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  border: `2px solid ${
                    task.done ? "var(--accent)" : "#cbd5e1"
                  }`,
                  background: task.done ? "var(--accent)" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                }}
              >
                {task.done && (
                  <span
                    style={{
                      color: "var(--text)",
                      fontSize: "14px",
                      fontWeight: 700,
                    }}
                  >
                    ✓
                  </span>
                )}
              </div>

              <span
                style={{
                  textDecoration: task.done ? "line-through" : "none",
                  color: task.done ? "#94a3b8" : "#0f172a",
                  fontSize: "18px",
                  transition: "all 0.2s ease",
                }}
              >
                {task.text}
              </span>
            </div>

            <span
              style={{ cursor: "pointer", fontSize: "14px", marginLeft: "12px" }}
              onClick={() => deleteTask(i)}
            >
              ❌
            </span>
          </li>
        );
      })}
    </ul>
  )}
</div>

        {/* FAB */}
        <button className="fab" onClick={openBottomSheet}>
          +
        </button>

        {/* SHEET / MODAL */}
        {showBottomSheet && (
  isMobile ? (
    <MobileSheet
      {...{
        newTaskText, setNewTaskText,
        selectedIcon, setSelectedIcon,
        ICONS, ICON_MAP, addTask,
        setShowBottomSheet,
        taskDate, setTaskDate
      }}
    />
  ) : (
    <DesktopModal
      {...{
        newTaskText, setNewTaskText,
        selectedIcon, setSelectedIcon,
        ICONS, ICON_MAP, addTask,
        setShowBottomSheet,
        taskDate, setTaskDate
      }}
    />
  )
)}
      </div>

      <style>{`
	    /* Universal button hover/active effect */
  button:hover:not(:disabled) {
    opacity: 0.85; /* slightly transparent */
    transition: opacity 0.2s ease;
  }
  
  button:active:not(:disabled) {
    transform: scale(0.95); /* scale down slightly */
    transition: transform 0.1s ease;
  }
  
  .fab {
    position: fixed;
    bottom: 110px;
    left: 50%;
    transform: translateX(-50%);
    width: 58px;
    height: 58px;
    border-radius: 50%;
    border: none;
    outline: none;
    background: var(--accent);
    color: var(--text);
    font-size: 26px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 16px 35px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }

.fab:hover {
  background: var(--accent-hover);
}

button.fab:active:not(:disabled) {
  transform: translateX(-50%) scale(0.95) !important;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
}
  @media (min-width: 768px) {
    .fab {
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
    }
  }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
		@keyframes popFromBottomCenter {
  from {
    transform: translate(0%, 80%) scale(0.1); /* start down and center */
    opacity: 0;
  }
  to {
    transform: translate(0, 0) scale(1); /* final position */
    opacity: 1;
  }
}

@keyframes popToBottomCenter {
  from {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  to {
    transform: translate(0%, 80%) scale(0.1); /* go back down-center */
    opacity: 0;
  }
}
      `}</style>
    </div>
  );
}

/* ---------- STYLES ---------- */

const navBtn: React.CSSProperties = {
  border: "none",
  background: '#bfbfbf',
  color: 'var(--bg)',
  borderRadius: "50%",
  width: "34px",
  height: "34px",
  cursor: "pointer"
};

const taskItem: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "14px 16px",
  marginBottom: "12px",
  borderRadius: "16px",
  background: "#ffffff",
  border:"1px solid var(--accent-soft)",
  transition: "all 0.2s ease"
};


/* ---------- MOBILE SHEET ---------- */

function MobileSheet(props: any) {
  const { setShowBottomSheet } = props;
  const [closing, setClosing] = React.useState(false);

  const handleClose = () => {
    setClosing(true); // trigger exit animation
  };

  const handleAnimationEnd = () => {
    if (closing) setShowBottomSheet(false); // actually remove sheet
  };

  return (
    <div
      onClick={handleClose} // click outside closes sheet
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.2)", // darken background
        backdropFilter: "blur(1px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        zIndex: 100,
        transition: "background 0.3s ease"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside sheet
        style={{
          width: "100%",
          maxHeight: "70%",
          background: "var(--bg)",
		  color:"var(--text)",
          padding: "20px",
          paddingBottom: "100px",
          borderTopLeftRadius: "20px",
          borderTopRightRadius: "20px",
          boxShadow: "0 -10px 30px rgba(0,0,0,0.15)",
          animation: closing
            ? "popToBottomCenter 0.25s ease-out forwards"
            : "popFromBottomCenter 0.25s ease-out forwards"
        }}
        onAnimationEnd={handleAnimationEnd}
      >
        <TaskForm {...props} />
      </div>
    </div>
  );
}

/* ---------- DESKTOP MODAL ---------- */

function DesktopModal(props: any) {
  const { setShowBottomSheet } = props;
  const [closing, setClosing] = React.useState(false);

  const handleClose = () => {
    setClosing(true); // trigger exit animation
  };

  const handleAnimationEnd = () => {
    if (closing) setShowBottomSheet(false); // actually remove modal
  };

  return (
    <div
      onClick={handleClose} // click outside closes modal
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.45)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        transition: "background 0.3s ease"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
        style={{
          width: "480px",
          background: "var(--bg)",
		  color:"var(--text)",
          padding: "28px",
          borderRadius: "20px",
          boxShadow: "0 30px 80px rgba(0,0,0,0.2)",
          animation: closing
            ? "popToBottomCenter 0.25s ease-out forwards"
            : "popFromBottomCenter 0.25s ease-out forwards"
        }}
        onAnimationEnd={handleAnimationEnd}
      >
        <TaskForm {...props} />
      </div>
    </div>
  );
}

/* ---------- FORM ---------- */



const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid #e2e8f0",
  marginBottom: "16px"
};

function formatDateLocal(dateString: string) {
  const d = new Date(dateString);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function TaskForm({
  newTaskText,
  setNewTaskText,
  selectedIcon,
  setSelectedIcon,
  ICONS,
  ICON_MAP,
  addTask,
  setShowBottomSheet,
  taskDate,
  setTaskDate
}: any) {
  return (
    <>
      <input
        value={newTaskText}
        onChange={(e) => setNewTaskText(e.target.value)}
        placeholder="Enter new task"
        style={inputStyle}
      />

      <div style={{ marginBottom: "16px" }}>
        <label style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
          Select Date
        </label>
        <input
          type="date"
          value={formatDateLocal(taskDate)}
          onChange={(e) => {
  const selected = new Date(e.target.value + "T00:00:00");
  setTaskDate(selected.toDateString());
}}
          style={inputStyle}
        />
      </div>

      <div
  style={{
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    overflowX: "auto",
    overflowY: "hidden",
    paddingBottom: "6px",
    WebkitOverflowScrolling: "touch",
    scrollSnapType: "x mandatory"
  }}
>
  {Object.entries(ICON_MAP).map(([name, Icon]) => {
  const LucideIcon = Icon as React.ComponentType<{ size?: number }>;

  return (
    <button
      key={name}
      onClick={() => setSelectedIcon(name)}
      style={{
        flex: "0 0 auto",
        scrollSnapAlign: "start",
        padding: "10px",
        borderRadius: "10px",
        border:
          selectedIcon === name
            ? "2px solid var(--accent)"
            : "1px solid var(--accent-hover)",
        background:
          selectedIcon === name
            ? "var(--accent-hover)"
            : "var(--accent-soft)",
        cursor: "pointer",
      }}
    >
      <LucideIcon size={selectedIcon === name ? 28 : 22} />
    </button>
  );
})}
      </div>

      {/* BUTTONS ROW */}
{/* BUTTONS ROW */}
<div
  style={{
    display: "flex",
    gap: "4px",
    width: "100%",
    marginTop: "20px"
  }}
>
  {/* Cancel Button */}
  <button
    onClick={() => setShowBottomSheet(false)}
    style={{
      width: "20%",               // Cancel = 15%
      padding: "12px 0",
      background: "rgba(0,0,0,0)",    // keep background as --bg
      border: "2px solid #ccc", // accent border
      borderRadius: "10px",
      color: "var(--text)",
      fontWeight: 500,
      textAlign: "center",
      cursor: "pointer",
      transition: "all 0.2s ease"
    }}
  >
    Cancel
  </button>

  {/* Add Button */}
  <button
    onClick={addTask}
    style={{
      width: "80%",               // Add = 75%
      padding: "12px 0",
      background: "var(--accent)", // keep accent background
      border: "none",
      borderRadius: "10px",
      color: "var(--text)",
      fontWeight: 500,
      textAlign: "center",
      cursor: "pointer",
      transition: "all 0.2s ease"
    }}
  >
    Add
  </button>

</div>
    </>
  );
}