"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Database,
  FileCode2,
  Folder,
  FolderOpen,
  GitBranch,
  Layers,
  Lock,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";

type SectionId = "grid" | "structure" | "roles" | "database" | "api" | "rules";
type RoleTab = "all" | "admin" | "faculty" | "student";

interface TreeNode {
  name: string;
  type: "folder" | "file";
  desc?: string;
  children?: TreeNode[];
}

const TREE_DATA: TreeNode[] = [
  {
    name: "college-time-management-system/",
    type: "folder",
    desc: "Root scheduling blueprint",
    children: [
      {
        name: "client/",
        type: "folder",
        desc: "Frontend (HTML, CSS, JS / React, Next.js)",
        children: [
          { name: "public/", type: "folder" },
          {
            name: "src/",
            type: "folder",
            children: [
              { name: "api/", type: "folder", desc: "Timetable, course, room & conflict clients" },
              { name: "assets/", type: "folder" },
              {
                name: "components/",
                type: "folder",
                children: [
                  { name: "ui/", type: "folder", desc: "Grid cells, modals, filters, badges" },
                  { name: "layout/", type: "folder", desc: "Sidebar, semester selector, topbar" },
                  { name: "calendar/", type: "folder", desc: "Weekly grid, room occupancy, iCal export" },
                ],
              },
              { name: "context/ or store/", type: "folder", desc: "Auth, role, selected term/dept" },
              { name: "hooks/", type: "folder", desc: "useTimetable, useConflicts, useFilters" },
              {
                name: "pages/ or app/",
                type: "folder",
                children: [
                  { name: "public/", type: "folder", desc: "Login, public room/exam lookup" },
                  { name: "admin/", type: "folder", desc: "Master scheduler, rooms, rules, analytics" },
                  { name: "faculty/", type: "folder", desc: "Teaching load, availability, swaps" },
                  { name: "student/", type: "folder", desc: "Enrolled courses, clash-free timetable" },
                ],
              },
              { name: "routes/", type: "folder", desc: "ProtectedRoute & RoleGuard" },
              { name: "utils/", type: "folder", desc: "Overlap checks, CSV/PDF/iCal exporters" },
              { name: "App.jsx / layout.tsx", type: "file" },
            ],
          },
          { name: "package.json", type: "file" },
        ],
      },
      {
        name: "server/",
        type: "folder",
        desc: "Backend (PHP + MySQL in MIT build; REST API blueprint)",
        children: [
          {
            name: "src/",
            type: "folder",
            children: [
              { name: "config/", type: "folder", desc: "DB connection, env, scheduler settings" },
              { name: "middleware/", type: "folder", desc: "Auth, RBAC, dept scope, validation" },
              {
                name: "modules/",
                type: "folder",
                children: [
                  { name: "auth/", type: "folder", desc: "Login, refresh, SSO/LDAP" },
                  { name: "users/", type: "folder", desc: "Admin, faculty, student profiles" },
                  { name: "academic-terms/", type: "folder", desc: "Semesters, working days, slot templates" },
                  { name: "courses-sections/", type: "folder", desc: "Courses, credits, lecture/lab hours" },
                  { name: "rooms/", type: "folder", desc: "Halls, labs, capacity, equipment" },
                  { name: "faculty-prefs/", type: "folder", desc: "Availability, max weekly hours" },
                  { name: "enrollments/", type: "folder", desc: "Core + elective registrations" },
                  { name: "timetables/", type: "folder", desc: "Slot assignments, clash detector, solver" },
                  { name: "swaps-bookings/", type: "folder", desc: "Rescheduling, ad-hoc room bookings" },
                  { name: "notifications/", type: "folder", desc: "Schedule change & exam alerts" },
                ],
              },
              { name: "scheduler/", type: "folder", desc: "Constraint checker & optimizer" },
              { name: "server.js / main.py / index.php", type: "file" },
            ],
          },
        ],
      },
      { name: "shared/", type: "folder", desc: "Schemas, day/slot enums, clash types" },
      { name: "docs/", type: "folder", desc: "Hard/soft constraints, ER diagram, API docs" },
      { name: ".env.example", type: "file" },
      { name: "README.md", type: "file" },
    ],
  },
];

const ROLE_ROWS = [
  {
    module: "Terms & Time Slots",
    admin: "Define semester dates, days, slot durations, breaks",
    faculty: "View active term & slot grid",
    student: "View active term & slot grid",
  },
  {
    module: "Courses, Batches & Electives",
    admin: "Configure courses, credit weights, lecture/lab splits, electives",
    faculty: "View assigned courses & lab batches",
    student: "Register courses/electives, view enrolled load",
  },
  {
    module: "Rooms & Resources",
    admin: "Manage rooms, seating capacity, projectors/lab PCs",
    faculty: "Request room change / special equipment",
    student: "View assigned classroom/lab location",
  },
  {
    module: "Faculty Availability & Load",
    admin: "Set workload caps, enforce rules, approve overrides",
    faculty: "Submit preferred/blocked slots, view hours",
    student: "—",
  },
  {
    module: "Timetable Generation & Clashes",
    admin: "Run/edit master schedule, resolve clashes, publish",
    faculty: "View personal schedule & detect issues",
    student: "View personalized clash-free timetable",
  },
  {
    module: "Swaps, Makeups & Ad-Hoc Bookings",
    admin: "Approve reschedules & temporary room bookings",
    faculty: "Propose slot swap / makeup class / room request",
    student: "Receive instant alerts on changes/cancellations",
  },
  {
    module: "Exports & Personal Tasks",
    admin: "Export dept/room/master timetables (PDF/CSV/iCal)",
    faculty: "Export teaching schedule & sync calendar",
    student: "Export class schedule, add study/exam blocks",
  },
];

const ENTITIES = [
  { name: "users", fields: ["id", "email", "password_hash", "role", "department_id", "full_name", "status"] },
  { name: "departments", fields: ["id", "code (CS/ME/BA)", "name", "head_user_id"] },
  { name: "semesters", fields: ["id", "name", "start_date", "end_date", "is_active"] },
  { name: "time_slots", fields: ["id", "semester_id", "day_of_week", "start_time", "end_time", "slot_label", "is_break"] },
  { name: "rooms", fields: ["id", "code", "building", "capacity", "room_type", "amenities"] },
  { name: "courses", fields: ["id", "code", "title", "department_id", "credits", "lecture_hours", "lab_hours"] },
  { name: "course_offerings", fields: ["id", "course_id", "semester_id", "section_name", "delivery_type", "faculty_id", "max_students"] },
  { name: "student_enrollments", fields: ["id", "student_id", "course_offering_id", "semester_id", "status"] },
  { name: "faculty_availability", fields: ["id", "faculty_id", "semester_id", "time_slot_id", "preference", "max_weekly_slots"] },
  { name: "timetable_entries", fields: ["id", "semester_id", "course_offering_id", "room_id", "time_slot_id", "status", "effective_from", "effective_to"] },
  { name: "schedule_requests", fields: ["id", "requested_by", "timetable_entry_id", "target_time_slot_id", "target_room_id", "reason", "status"] },
];

const API_GROUPS = [
  {
    title: "Auth",
    items: [
      { m: "POST", p: "/api/auth/login" },
      { m: "POST", p: "/api/auth/refresh" },
      { m: "POST", p: "/api/auth/logout" },
    ],
  },
  {
    title: "Terms & Slots",
    items: [
      { m: "GET/POST", p: "/api/semesters" },
      { m: "GET/POST", p: "/api/time-slots" },
    ],
  },
  {
    title: "Courses & Rooms",
    items: [
      { m: "GET/POST", p: "/api/courses" },
      { m: "GET/POST", p: "/api/course-offerings" },
      { m: "GET/POST", p: "/api/rooms" },
      { m: "GET", p: "/api/rooms/available?semesterId=...&slotId=..." },
    ],
  },
  {
    title: "Faculty & Enrollments",
    items: [
      { m: "GET/PUT", p: "/api/faculty/:id/availability" },
      { m: "POST", p: "/api/enrollments" },
    ],
  },
  {
    title: "Timetables & Solver",
    items: [
      { m: "GET", p: "/api/timetables" },
      { m: "POST", p: "/api/timetables/entries" },
      { m: "POST", p: "/api/timetables/validate-clash" },
      { m: "POST", p: "/api/timetables/generate" },
    ],
  },
  {
    title: "Requests & Exports",
    items: [
      { m: "POST", p: "/api/schedule-requests" },
      { m: "PATCH", p: "/api/schedule-requests/:id/decision" },
      { m: "GET", p: "/api/timetables/export?format=csv|ical|pdf" },
    ],
  },
];

const SAMPLE_GRID = [
  {
    time: "09:00 – 10:00",
    mon: { code: "CS301", room: "LH-101", type: "lecture" },
    tue: { code: "CS305", room: "LH-102", type: "lecture" },
    wed: { code: "CS301", room: "LH-101", type: "lecture" },
    thu: { code: "ME210", room: "LH-204", type: "elective" },
    fri: { code: "CS305", room: "LH-102", type: "lecture" },
  },
  {
    time: "10:15 – 12:15",
    mon: { code: "CS301 Lab", room: "LAB-3", type: "lab" },
    tue: { code: "Free / Study", room: "—", type: "free" },
    wed: { code: "CS309 Lab", room: "LAB-1", type: "lab" },
    thu: { code: "CS305 Tut", room: "SR-04", type: "lecture" },
    fri: { code: "Seminar", room: "AUD-1", type: "elective" },
  },
  {
    time: "01:30 – 02:30",
    mon: { code: "ME210", room: "LH-204", type: "elective" },
    tue: { code: "CS309", room: "LH-101", type: "lecture" },
    wed: { code: "Free / Study", room: "—", type: "free" },
    thu: { code: "CS309", room: "LH-101", type: "lecture" },
    fri: { code: "Swap Pending", room: "LH-103", type: "lab" },
  },
];

function DarkTree({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isDir = node.type === "folder";

  return (
    <div>
      <button
        type="button"
        onClick={() => isDir && setOpen((v) => !v)}
        className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
          isDir ? "hover:bg-white/5 cursor-pointer" : "cursor-default"
        }`}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {isDir ? (
          <span className="mt-0.5 text-slate-500 shrink-0">
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </span>
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        {isDir ? (
          open ? (
            <FolderOpen className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          ) : (
            <Folder className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          )
        ) : (
          <FileCode2 className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
        )}
        <span className="font-mono font-medium text-slate-100 shrink-0">{node.name}</span>
        {node.desc && (
          <span className="hidden md:inline text-slate-400 truncate">— {node.desc}</span>
        )}
      </button>
      {isDir && open && node.children && (
        <div>
          {node.children.map((c) => (
            <DarkTree key={c.name} node={c} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TimetableManagementBlueprintPage() {
  const [section, setSection] = useState<SectionId>("grid");
  const [roleTab, setRoleTab] = useState<RoleTab>("all");
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const navItems: { id: SectionId; label: string; icon: React.ElementType }[] = [
    { id: "grid", label: "Live Preview", icon: CalendarDays },
    { id: "structure", label: "Folder Tree", icon: Layers },
    { id: "roles", label: "Roles & Access", icon: Users },
    { id: "database", label: "DB Schema", icon: Database },
    { id: "api", label: "Routes & API", icon: Server },
    { id: "rules", label: "Constraints", icon: ShieldCheck },
  ];

  const cellStyle = (type: string) => {
    if (type === "lab") return "border-cyan-500/30 bg-cyan-500/10 text-cyan-200";
    if (type === "elective") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-200";
    if (type === "free") return "border-slate-700/60 bg-slate-800/40 text-slate-500";
    return "border-sky-500/30 bg-sky-500/10 text-sky-200";
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 antialiased">
      {/* Compact Dark Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/portfolio#projects"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </Link>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500 text-base shadow-sm shrink-0">
                🗓️
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-sm sm:text-base font-bold leading-tight text-white">
                  Timetable Management System
                </h1>
                <p className="truncate text-[11px] text-slate-400">
                  Scheduler Architecture Blueprint · MIT Staff Project
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            {["HTML", "CSS", "PHP", "MySQL"].map((t) => (
              <span
                key={t}
                className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[230px_1fr] lg:gap-6">
        {/* Sidebar Navigation Rail (Desktop) / Horizontal Pills (Mobile) */}
        <aside className="mb-5 lg:mb-0">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:sticky lg:top-20 pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-cyan-300 border border-cyan-500/40"
                      : "text-slate-400 border border-transparent hover:bg-slate-800/70 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Stats Box (Desktop) */}
          <div className="hidden lg:block mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Blueprint Scope
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-center">
              {[
                { k: "Roles", v: "3" },
                { k: "Modules", v: "10" },
                { k: "Tables", v: "11" },
                { k: "API Sets", v: "6" },
              ].map((s) => (
                <div key={s.k} className="rounded-lg bg-slate-800/70 py-2">
                  <p className="text-lg font-bold text-white leading-none">{s.v}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{s.k}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="space-y-6 min-w-0">
          {/* Header Banner */}
          <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/50 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Clash-Free Scheduling Blueprint
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                <Clock className="h-3 w-3" />
                Practically Used by MIT Staff
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              College Timetable Management — Interactive System Blueprint
            </h2>
            <p className="mt-1.5 text-sm text-slate-400 max-w-3xl">
              Visual walkthrough of the scheduling engine, elective clash detection, lab batch
              splits, room occupancy, database schema, and role-based workflows.
            </p>
          </div>

          {/* SECTION: LIVE TIMETABLE PREVIEW */}
          {section === "grid" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Sample Weekly Schedule Grid
                  </h3>
                  <p className="text-xs text-slate-400">
                    Illustrative view showing lectures, lab splits, electives, and room assignments.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-300">
                    Lecture
                  </span>
                  <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
                    Lab / Swap
                  </span>
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                    Elective
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-separate border-spacing-2 text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 uppercase text-[11px]">
                      <th className="px-2 py-1">Time Slot</th>
                      <th className="px-2 py-1">Mon</th>
                      <th className="px-2 py-1">Tue</th>
                      <th className="px-2 py-1">Wed</th>
                      <th className="px-2 py-1">Thu</th>
                      <th className="px-2 py-1">Fri</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_GRID.map((row) => (
                      <tr key={row.time}>
                        <td className="font-mono text-[11px] text-slate-400 px-2 whitespace-nowrap">
                          {row.time}
                        </td>
                        {[row.mon, row.tue, row.wed, row.thu, row.fri].map((slot, i) => (
                          <td
                            key={i}
                            className={`rounded-xl border px-3 py-2.5 ${cellStyle(slot.type)}`}
                          >
                            <p className="font-semibold">{slot.code}</p>
                            <p className="text-[10px] opacity-75">{slot.room}</p>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SECTION: FOLDER STRUCTURE */}
          {section === "structure" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6 space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Project Folder Blueprint
                </h3>
                <p className="text-xs text-slate-400">
                  Click any folder to expand or collapse modules inside{" "}
                  <code className="text-cyan-300">college-time-management-system/</code>.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3 overflow-x-auto">
                {TREE_DATA.map((node) => (
                  <DarkTree key={node.name} node={node} />
                ))}
              </div>
            </section>
          )}

          {/* SECTION: ROLES */}
          {section === "roles" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Functional Modules &amp; Role Permissions
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "admin", "faculty", "student"] as RoleTab[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRoleTab(r)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                        roleTab === r
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Module</th>
                      {(roleTab === "all" || roleTab === "admin") && (
                        <th className="px-4 py-3">Admin / Coordinator</th>
                      )}
                      {(roleTab === "all" || roleTab === "faculty") && (
                        <th className="px-4 py-3">Faculty</th>
                      )}
                      {(roleTab === "all" || roleTab === "student") && (
                        <th className="px-4 py-3">Student</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {ROLE_ROWS.map((row) => (
                      <tr key={row.module} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-semibold text-white">{row.module}</td>
                        {(roleTab === "all" || roleTab === "admin") && (
                          <td className="px-4 py-3 text-slate-300">{row.admin}</td>
                        )}
                        {(roleTab === "all" || roleTab === "faculty") && (
                          <td className="px-4 py-3 text-slate-300">{row.faculty}</td>
                        )}
                        {(roleTab === "all" || roleTab === "student") && (
                          <td className="px-4 py-3 text-slate-300">{row.student}</td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SECTION: DATABASE */}
          {section === "database" && (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ENTITIES.map((e) => (
                <div
                  key={e.name}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
                >
                  <p className="font-mono text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5" />
                    {e.name}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {e.fields.map((f) => (
                      <span
                        key={f}
                        className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* SECTION: API & ROUTES */}
          {section === "api" && (
            <section className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Frontend Routes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-800/60 p-3 space-y-1.5">
                    <p className="font-semibold text-cyan-300">Public</p>
                    <p className="font-mono text-slate-300">/, /login, /rooms/availability</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/60 p-3 space-y-1.5">
                    <p className="font-semibold text-emerald-300">Role Workspaces</p>
                    <p className="font-mono text-slate-300">
                      /admin/timetable, /faculty/schedule, /student/timetable
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-800/60 p-3 space-y-1.5">
                    <p className="font-semibold text-sky-300">Sub-Views</p>
                    <p className="font-mono text-slate-300">
                      /courses, /rooms, /faculty/availability, /requests, /exports
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {API_GROUPS.map((g) => (
                  <div
                    key={g.title}
                    className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      {g.title}
                    </p>
                    <ul className="space-y-1.5">
                      {g.items.map((ep) => (
                        <li key={ep.p} className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                            {ep.m}
                          </span>
                          <span className="text-slate-300 break-all">{ep.p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION: CONSTRAINTS & SECURITY */}
          {section === "rules" && (
            <section className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-2">
                  <p className="flex items-center gap-2 text-sm font-bold text-rose-300">
                    <AlertTriangle className="h-4 w-4" />
                    Hard Constraints (Non-Negotiable)
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    <li>No double-booked faculty in the same time slot</li>
                    <li>No double-booked classroom or laboratory</li>
                    <li>Room capacity must be greater than or equal to enrollment</li>
                    <li>No clash for students enrolled in the same elective</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-2">
                  <p className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <SlidersHorizontal className="h-4 w-4" />
                    Soft Constraints (Preferences)
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    <li>Minimize idle gaps in student and faculty daily schedules</li>
                    <li>Balance morning lectures vs. afternoon lab sessions</li>
                    <li>Honor preferred faculty availability windows when possible</li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  {
                    icon: CheckCircle2,
                    title: "Clash Detection on Every Edit",
                    desc: "Validate conflicts whenever a slot, room, faculty, or elective enrollment changes.",
                  },
                  {
                    icon: GitBranch,
                    title: "Draft vs. Published Versions",
                    desc: "Keep edits in draft mode until clash-free, then publish versioned snapshots with alerts.",
                  },
                  {
                    icon: Lock,
                    title: "Role & Dept Scoping",
                    desc: "Enforce RBAC and department scope on all write, swap, and approval endpoints.",
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2"
                    >
                      <Icon className="h-4 w-4 text-cyan-400" />
                      <h4 className="text-sm font-bold text-white">{card.title}</h4>
                      <p className="text-xs leading-relaxed text-slate-400">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Footer Credits */}
          <footer className="rounded-2xl border border-slate-800 bg-slate-900/70 px-5 py-4 text-xs text-slate-400">
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <span>
                Timetable Management System — Made by{" "}
                <Link
                  href="/portfolio"
                  className="font-semibold text-cyan-400 hover:underline"
                >
                  Prasad Jatkar
                </Link>
              </span>
              <span>Built with HTML, CSS, PHP &amp; MySQL · © {currentYear} Prasad Jatkar</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
