"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  FileCode2,
  FileSpreadsheet,
  Folder,
  FolderOpen,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Minus,
  Server,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";

type SectionTab = "structure" | "roles" | "database" | "api" | "security";
type RoleKey = "all" | "admin" | "teacher" | "student" | "parent";

interface TreeNode {
  name: string;
  type: "folder" | "file";
  desc?: string;
  children?: TreeNode[];
}

const PROJECT_TREE: TreeNode[] = [
  {
    name: "school-management-system/",
    type: "folder",
    desc: "Root monorepo blueprint",
    children: [
      {
        name: "client/",
        type: "folder",
        desc: "Frontend (HTML, CSS, JS / React, Next.js)",
        children: [
          { name: "public/", type: "folder", desc: "Static public files" },
          {
            name: "src/",
            type: "folder",
            children: [
              { name: "api/", type: "folder", desc: "Service wrappers & interceptors" },
              { name: "assets/", type: "folder", desc: "Logos, icons, static media" },
              {
                name: "components/",
                type: "folder",
                children: [
                  { name: "ui/", type: "folder", desc: "Buttons, modals, tables, inputs" },
                  { name: "layout/", type: "folder", desc: "Sidebar, topbar, role-aware nav" },
                  { name: "charts/", type: "folder", desc: "Attendance, fee & grade widgets" },
                ],
              },
              { name: "context/ or store/", type: "folder", desc: "Auth state, role, active session" },
              { name: "hooks/", type: "folder", desc: "useAuth, useDebounce, useTable" },
              {
                name: "pages/ or app/",
                type: "folder",
                children: [
                  { name: "public/", type: "folder", desc: "Landing, about, admissions, login" },
                  { name: "admin/", type: "folder", desc: "Dashboard, users, classes, fees, reports" },
                  { name: "teacher/", type: "folder", desc: "My classes, attendance, marks, timetable" },
                  { name: "student/", type: "folder", desc: "Timetable, grades, assignments, fees" },
                  { name: "parent/", type: "folder", desc: "Child overview, attendance, payments, alerts" },
                ],
              },
              { name: "routes/", type: "folder", desc: "ProtectedRoute & RoleGuard wrappers" },
              { name: "utils/", type: "folder", desc: "Formatters, CSV export, date/grade helpers" },
              { name: "App.jsx / layout.tsx", type: "file", desc: "Application root shell" },
            ],
          },
          { name: "package.json", type: "file", desc: "Frontend dependencies & scripts" },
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
              { name: "config/", type: "folder", desc: "DB connection, env validation, auth config" },
              { name: "middleware/", type: "folder", desc: "Auth JWT/session, RBAC, rate limit, errors" },
              {
                name: "modules/",
                type: "folder",
                children: [
                  { name: "auth/", type: "folder", desc: "Login, logout, password reset, refresh" },
                  { name: "users/", type: "folder", desc: "Admin, teacher, student, parent profiles" },
                  { name: "academics/", type: "folder", desc: "Years, classes, sections, subjects, timetables" },
                  { name: "admissions/", type: "folder", desc: "Applications & enrollment workflow" },
                  { name: "attendance/", type: "folder", desc: "Daily/period attendance & reports" },
                  { name: "exams/", type: "folder", desc: "Schedules, marks entry, report cards" },
                  { name: "fees/", type: "folder", desc: "Fee structures, invoices, receipts, webhooks" },
                  { name: "notices/", type: "folder", desc: "Announcements, events, messaging" },
                ],
              },
              { name: "jobs/", type: "folder", desc: "Scheduled reminders & backups" },
              { name: "server.js / main.py / index.php", type: "file", desc: "Backend entry point" },
            ],
          },
        ],
      },
      { name: "shared/", type: "folder", desc: "Validation schemas (Zod/Yup), types, enums" },
      { name: "docs/", type: "folder", desc: "ER diagram, API spec, role matrix, setup guide" },
      { name: ".env.example", type: "file", desc: "Environment variable template" },
      { name: "README.md", type: "file", desc: "Project documentation & setup" },
    ],
  },
];

const ROLE_MATRIX = [
  {
    module: "User & Role Management",
    admin: "Full CRUD, assign roles/classes",
    teacher: "View profile",
    student: "View own profile",
    parent: "View linked child profile",
  },
  {
    module: "Admissions & Enrollment",
    admin: "Review/approve applications, enroll",
    teacher: "View assigned class roster",
    student: "—",
    parent: "Submit application, track status",
  },
  {
    module: "Classes, Subjects & Timetable",
    admin: "Create/edit terms, rooms, schedules",
    teacher: "View teaching schedule",
    student: "View class timetable",
    parent: "View child's timetable",
  },
  {
    module: "Attendance",
    admin: "View all, override/audit logs",
    teacher: "Mark & edit assigned class attendance",
    student: "View own attendance %",
    parent: "View child's attendance & alerts",
  },
  {
    module: "Exams & Gradebook",
    admin: "Configure grading scale, publish results",
    teacher: "Enter & submit marks",
    student: "View own grades/report card",
    parent: "View child's grades/report card",
  },
  {
    module: "Fees & Billing",
    admin: "Create fee plans, waive/refund, audit",
    teacher: "—",
    student: "View dues & receipts",
    parent: "Pay fees, download receipts",
  },
  {
    module: "Notices & Messaging",
    admin: "Publish school-wide notices",
    teacher: "Post class announcements/homework",
    student: "Read notices & homework",
    parent: "Read notices & message teachers",
  },
];

const DB_ENTITIES = [
  {
    name: "users",
    color: "from-violet-500 to-indigo-500",
    fields: ["id", "email", "password_hash", "role", "full_name", "phone", "status", "created_at"],
    rel: "1:1 with students / teachers",
  },
  {
    name: "academic_years",
    color: "from-blue-500 to-cyan-500",
    fields: ["id", "name (2026-2027)", "start_date", "end_date", "is_active"],
    rel: "Scopes classes, enrollments & fees",
  },
  {
    name: "classes & sections",
    color: "from-emerald-500 to-teal-500",
    fields: ["class_id", "section_id", "academic_year_id", "class_teacher_id"],
    rel: "Linked to subjects & timetables",
  },
  {
    name: "subjects & class_subjects",
    color: "from-teal-500 to-cyan-600",
    fields: ["subject_id", "class_section_id", "teacher_id"],
    rel: "Maps teachers to subjects per class",
  },
  {
    name: "students & enrollments",
    color: "from-pink-500 to-rose-500",
    fields: ["admission_no", "dob", "guardian_ids", "class_section_id", "academic_year_id"],
    rel: "History preserved per academic year",
  },
  {
    name: "teachers",
    color: "from-amber-500 to-orange-500",
    fields: ["employee_code", "department", "qualification", "hire_date"],
    rel: "Assigned to classes & timetables",
  },
  {
    name: "timetables",
    color: "from-indigo-500 to-purple-500",
    fields: ["class_section_id", "subject_id", "teacher_id", "day_of_week", "start_time", "end_time", "room"],
    rel: "Feeds teacher & student schedules",
  },
  {
    name: "attendance",
    color: "from-green-500 to-emerald-600",
    fields: ["enrollment_id", "date", "status (present/absent/late/excused)", "marked_by", "remarks"],
    rel: "Tracked per enrollment & date",
  },
  {
    name: "exams, schedules & marks",
    color: "from-purple-500 to-fuchsia-500",
    fields: ["exam_type", "max_marks", "pass_marks", "score", "grade"],
    rel: "Generates student report cards",
  },
  {
    name: "fee_structures, invoices & payments",
    color: "from-rose-500 to-red-500",
    fields: ["fee_head", "due_date", "amount_paid", "transaction_ref", "status"],
    rel: "Supports receipts & webhooks",
  },
  {
    name: "notices",
    color: "from-sky-500 to-blue-600",
    fields: ["title", "body", "audience", "published_by", "published_at"],
    rel: "School-wide or class-targeted",
  },
];

const API_GROUPS = [
  {
    group: "Authentication",
    endpoints: [
      { method: "POST", path: "/api/auth/login" },
      { method: "POST", path: "/api/auth/refresh" },
      { method: "POST", path: "/api/auth/logout" },
    ],
  },
  {
    group: "Students & Classes",
    endpoints: [
      { method: "GET/POST", path: "/api/students" },
      { method: "GET/PATCH", path: "/api/students/:id" },
      { method: "GET/POST", path: "/api/classes" },
      { method: "GET/POST", path: "/api/timetables" },
    ],
  },
  {
    group: "Attendance",
    endpoints: [
      { method: "POST", path: "/api/attendance/bulk" },
      { method: "GET", path: "/api/attendance/report" },
    ],
  },
  {
    group: "Exams & Grades",
    endpoints: [
      { method: "POST", path: "/api/exams/:examId/marks" },
      { method: "GET", path: "/api/students/:id/report-card" },
    ],
  },
  {
    group: "Fees & Payments",
    endpoints: [
      { method: "GET", path: "/api/invoices" },
      { method: "POST", path: "/api/payments/checkout" },
      { method: "POST", path: "/api/payments/webhook" },
    ],
  },
  {
    group: "Notices",
    endpoints: [{ method: "GET/POST", path: "/api/notices" }],
  },
];

const SECURITY_PILLARS = [
  {
    icon: Calendar,
    title: "Auditability & Year Isolation",
    desc: "Never overwrite past years' classes or grades in place. Scope enrollments, attendance, exams, and fee cycles by academic_year_id.",
  },
  {
    icon: Lock,
    title: "Authentication & RBAC",
    desc: "Hash passwords with Argon2 or bcrypt, enforce role checks on every API route, and restrict parents/students to their own or linked child's records.",
  },
  {
    icon: ShieldCheck,
    title: "Validation & Error Handling",
    desc: "Validate inputs on both client and server (e.g., Zod schemas), return consistent JSON error responses (code, message, details), and log errors cleanly.",
  },
  {
    icon: Upload,
    title: "File & Media Handling",
    desc: "Store student avatars, admission documents, and downloadable receipts/report cards in controlled storage with strict file-type and size limits.",
  },
  {
    icon: FileSpreadsheet,
    title: "Reporting & Exports",
    desc: "Support CSV/PDF export for attendance sheets, class rosters, mark sheets, and fee ledgers.",
  },
];

function TreeNodeView({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isFolder = node.type === "folder";

  return (
    <div>
      <button
        type="button"
        onClick={() => isFolder && setOpen((o) => !o)}
        className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs sm:text-sm transition-colors ${
          isFolder ? "hover:bg-black/[0.04] cursor-pointer" : "cursor-default"
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {isFolder ? (
          <span className="mt-0.5 text-slate-400 shrink-0">
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </span>
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        {isFolder ? (
          open ? (
            <FolderOpen className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
          ) : (
            <Folder className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
          )
        ) : (
          <FileCode2 className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        )}
        <span className="font-mono font-medium text-[#1C1C1E] shrink-0">
          {node.name}
        </span>
        {node.desc && (
          <span className="hidden sm:inline text-xs text-[#636366] truncate">
            — {node.desc}
          </span>
        )}
      </button>
      {isFolder && open && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNodeView key={child.name} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SchoolManagementBlueprintPage() {
  const [tab, setTab] = useState<SectionTab>("structure");
  const [roleFilter, setRoleFilter] = useState<RoleKey>("all");
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const tabs: { id: SectionTab; label: string; icon: React.ElementType }[] = [
    { id: "structure", label: "Structure", icon: Layers },
    { id: "roles", label: "Role Matrix", icon: Users },
    { id: "database", label: "Database ER", icon: Database },
    { id: "api", label: "Routes & API", icon: Server },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased">
      {/* Translucent iOS Header */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/portfolio#projects"
              className="inline-flex h-9 items-center gap-1 rounded-full bg-black/[0.05] px-3 text-[13px] font-medium text-[#1C1C1E] hover:bg-black/[0.08] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base text-white shadow-sm shrink-0">
                🏫
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-semibold leading-tight tracking-tight">
                  School Management System
                </h1>
                <p className="truncate text-[11px] text-[#636366]">
                  Interactive Architecture Blueprint
                </p>
              </div>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 shrink-0">
            <Award className="h-3.5 w-3.5" />
            Best Project @ MIT
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Hero Overview */}
        <section className="rounded-[22px] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-8 text-white shadow-lg space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              System Blueprint (Read-Only Showcase)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-200/40 px-3 py-1 text-xs font-semibold text-amber-100">
              <Award className="h-3.5 w-3.5" />
              Won Best Project at MIT
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              School Management System — Blueprint &amp; Insights
            </h2>
            <p className="max-w-3xl text-sm sm:text-base text-indigo-100 leading-relaxed">
              An interactive visual blueprint explaining the architecture, folder layout,
              role-based permissions, relational database schema, API surface, and security
              design of the School Management System.
            </p>
          </div>

          {/* Tech Stack Badge Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-medium text-indigo-200 mr-1">
              Built with:
            </span>
            {["HTML", "CSS", "PHP", "JavaScript", "MySQL"].map((tech) => (
              <span
                key={tech}
                className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { label: "User Roles", value: "4" },
              { label: "Core Modules", value: "7" },
              { label: "DB Entities", value: "11" },
              { label: "API Groups", value: "6" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm border border-white/10"
              >
                <p className="text-2xl font-bold leading-none">{stat.value}</p>
                <p className="mt-1 text-xs text-indigo-100">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Visual 3-Tier Flow Diagram */}
        <section className="rounded-[22px] border border-black/[0.05] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#636366] mb-4">
            High-Level Request Flow
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-center space-y-1.5">
              <Globe className="mx-auto h-6 w-6 text-indigo-600" />
              <h3 className="text-sm font-bold text-[#1C1C1E]">Frontend (Client)</h3>
              <p className="text-xs text-[#636366]">
                HTML · CSS · JS · Role Dashboards &amp; UI Components
              </p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4 text-center space-y-1.5">
              <Server className="mx-auto h-6 w-6 text-violet-600" />
              <h3 className="text-sm font-bold text-[#1C1C1E]">Backend (PHP / API)</h3>
              <p className="text-xs text-[#636366]">
                Auth Middleware · RBAC · 8 Core Domain Modules
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-center space-y-1.5">
              <Database className="mx-auto h-6 w-6 text-emerald-600" />
              <h3 className="text-sm font-bold text-[#1C1C1E]">Database (MySQL)</h3>
              <p className="text-xs text-[#636366]">
                11 Relational Entities · Academic Year Isolation
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? "bg-[#1C1C1E] text-white shadow-sm"
                    : "bg-white text-[#636366] border border-black/[0.06] hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ================= TAB: STRUCTURE ================= */}
        {tab === "structure" && (
          <section className="rounded-[22px] border border-black/[0.05] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold">Project Folder Structure</h3>
                <p className="text-xs text-[#636366]">
                  Click any folder below to expand or collapse its blueprint details.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                <BookOpen className="h-3 w-3" />
                Interactive Tree
              </span>
            </div>
            <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-3 sm:p-4 overflow-x-auto">
              {PROJECT_TREE.map((node) => (
                <TreeNodeView key={node.name} node={node} />
              ))}
            </div>
          </section>
        )}

        {/* ================= TAB: ROLES ================= */}
        {tab === "roles" && (
          <section className="rounded-[22px] border border-black/[0.05] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">Core Modules &amp; Role Permissions</h3>
                <p className="text-xs text-[#636366]">
                  Filter by role to inspect exact permissions across all 7 modules.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "admin", "teacher", "student", "parent"] as RoleKey[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRoleFilter(r)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                      roleFilter === r
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-black/[0.06]">
              <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[#636366] text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Module</th>
                    {(roleFilter === "all" || roleFilter === "admin") && (
                      <th className="px-4 py-3 font-semibold">Admin</th>
                    )}
                    {(roleFilter === "all" || roleFilter === "teacher") && (
                      <th className="px-4 py-3 font-semibold">Teacher</th>
                    )}
                    {(roleFilter === "all" || roleFilter === "student") && (
                      <th className="px-4 py-3 font-semibold">Student</th>
                    )}
                    {(roleFilter === "all" || roleFilter === "parent") && (
                      <th className="px-4 py-3 font-semibold">Parent</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {ROLE_MATRIX.map((row) => (
                    <tr key={row.module} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-[#1C1C1E]">
                        {row.module}
                      </td>
                      {(roleFilter === "all" || roleFilter === "admin") && (
                        <td className="px-4 py-3 text-slate-600">{row.admin}</td>
                      )}
                      {(roleFilter === "all" || roleFilter === "teacher") && (
                        <td className="px-4 py-3 text-slate-600">
                          {row.teacher === "—" ? (
                            <Minus className="h-4 w-4 text-slate-300" />
                          ) : (
                            row.teacher
                          )}
                        </td>
                      )}
                      {(roleFilter === "all" || roleFilter === "student") && (
                        <td className="px-4 py-3 text-slate-600">
                          {row.student === "—" ? (
                            <Minus className="h-4 w-4 text-slate-300" />
                          ) : (
                            row.student
                          )}
                        </td>
                      )}
                      {(roleFilter === "all" || roleFilter === "parent") && (
                        <td className="px-4 py-3 text-slate-600">{row.parent}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ================= TAB: DATABASE ================= */}
        {tab === "database" && (
          <section className="space-y-4">
            <div className="px-1">
              <h3 className="text-lg font-bold">Core Database Blueprint (MySQL / PostgreSQL)</h3>
              <p className="text-xs text-[#636366]">
                11 relational entities keeping academic terms, enrollments, attendance, and payments consistent.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DB_ENTITIES.map((entity) => (
                <div
                  key={entity.name}
                  className="overflow-hidden rounded-[20px] border border-black/[0.05] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
                >
                  <div className={`bg-gradient-to-r ${entity.color} px-4 py-2.5 text-white`}>
                    <p className="font-mono text-sm font-bold flex items-center gap-1.5">
                      <Database className="h-3.5 w-3.5" />
                      {entity.name}
                    </p>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {entity.fields.map((f) => (
                        <span
                          key={f}
                          className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#636366] flex items-center gap-1">
                      <KeyRound className="h-3 w-3 text-indigo-500 shrink-0" />
                      {entity.rel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= TAB: API & ROUTES ================= */}
        {tab === "api" && (
          <section className="space-y-4">
            {/* Frontend Routes */}
            <div className="rounded-[22px] border border-black/[0.05] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-4">
              <h3 className="text-lg font-bold">Frontend Routes</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-slate-50 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Public
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {["/", "/admissions", "/login", "/forgot-password"].map((r) => (
                      <code key={r} className="rounded bg-white px-2 py-0.5 text-xs border border-slate-200">
                        {r}
                      </code>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Role Dashboards
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "/admin/dashboard",
                      "/teacher/dashboard",
                      "/student/dashboard",
                      "/parent/dashboard",
                    ].map((r) => (
                      <code key={r} className="rounded bg-white px-2 py-0.5 text-xs border border-slate-200">
                        {r}
                      </code>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Feature Views
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {["/attendance", "/timetable", "/exams", "/fees", "/notices", "/profile"].map(
                      (r) => (
                        <code key={r} className="rounded bg-white px-2 py-0.5 text-xs border border-slate-200">
                          {r}
                        </code>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Backend REST API */}
            <div className="rounded-[22px] border border-black/[0.05] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-4">
              <h3 className="text-lg font-bold">Backend REST API Surface</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {API_GROUPS.map((g) => (
                  <div
                    key={g.group}
                    className="rounded-2xl border border-black/[0.06] bg-[#FAFAFC] p-4 space-y-2.5"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                      {g.group}
                    </p>
                    <ul className="space-y-1.5">
                      {g.endpoints.map((ep) => (
                        <li
                          key={ep.path}
                          className="flex flex-wrap items-center gap-2 text-xs font-mono"
                        >
                          <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            {ep.method}
                          </span>
                          <span className="text-slate-700 break-all">{ep.path}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= TAB: SECURITY ================= */}
        {tab === "security" && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SECURITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-[22px] border border-black/[0.05] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)] space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-bold text-[#1C1C1E]">{pillar.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#636366]">
                    {pillar.desc}
                  </p>
                  <div className="pt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Recommended Blueprint Standard
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Footer Credits */}
        <footer className="mt-8 rounded-[22px] border border-black/[0.05] bg-white px-5 py-4 text-[12px] text-[#636366] shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <span>
              School Management System — Made by{" "}
              <Link
                href="/portfolio"
                className="font-medium text-indigo-600 hover:underline"
              >
                Prasad Jatkar
              </Link>
            </span>
            <span>Built with HTML, CSS, PHP &amp; MySQL · © {currentYear} Prasad Jatkar</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
