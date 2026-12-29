import {
  Award,
  BarChart3,
  Bell,
  Bot,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  Compass,
  FileCheck2,
  FileSearch,
  FileText,
  Flame,
  FolderLock,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Send,
  Settings,
  Sun,
  Target,
  Timer,
  User,
} from 'lucide-react';

export const NAVIGATION_GROUPS = [
  {
    id: 'overview',
    title: 'OVERVIEW',
    items: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        mode: 'live',
        summary: 'Your Life at a Glance, task metrics, and upcoming deadlines.',
      },
      {
        path: '/planner',
        label: 'Daily Planner',
        icon: Sun,
        mode: 'prototype',
        summary: 'Time-blocked focus schedule, daily goals, and priority queue.',
      },
    ],
  },
  {
    id: 'myspace',
    title: 'MY SPACE',
    items: [
      {
        path: '/tasks',
        label: 'My Tasks',
        icon: CheckSquare,
        mode: 'live',
        summary: 'Create, filter, sort, and track tasks in List or Kanban view.',
      },
      {
        path: '/calendar',
        label: 'Calendar',
        icon: CalendarDays,
        mode: 'live',
        summary: 'Monthly, weekly, and daily schedule powered by live task deadlines.',
      },
      {
        path: '/goals',
        label: 'Goals',
        icon: Target,
        mode: 'prototype',
        summary: 'Long-term milestones, categories, and completion progress.',
      },
      {
        path: '/habits',
        label: 'Habits',
        icon: Flame,
        mode: 'prototype',
        summary: 'Daily routines, streaks, and weekly consistency calendar.',
      },
      {
        path: '/focus',
        label: 'Focus Mode',
        icon: Timer,
        mode: 'prototype',
        summary: 'Distraction-free Pomodoro timer linked to your active task.',
      },
    ],
  },
  {
    id: 'documents',
    title: 'DOCUMENT CENTER',
    items: [
      {
        path: '/documents',
        label: 'All Documents',
        icon: FileText,
        mode: 'live',
        summary: 'Upload, preview, search, and download your files.',
      },
      {
        path: '/documents/missing',
        label: 'Missing Documents',
        icon: FileSearch,
        mode: 'prototype',
        summary: 'Spot missing certificates and blocked workflow requirements.',
      },
      {
        path: '/documents/vault',
        label: 'Document Vault',
        icon: FolderLock,
        mode: 'hybrid',
        summary: 'Organize favorites and frequently accessed official records.',
      },
      {
        path: '/documents/expiry',
        label: 'Expiry Tracker',
        icon: CalendarClock,
        mode: 'prototype',
        summary: 'Monitor valid, expiring soon, and expired document dates.',
      },
    ],
  },
  {
    id: 'management',
    title: 'SMART MANAGEMENT',
    items: [
      {
        path: '/workflows',
        label: 'Workflows',
        icon: GitBranch,
        mode: 'prototype',
        summary: 'Step-by-step scholarship, internship, and admission pipelines.',
      },
      {
        path: '/requirements',
        label: 'Requirements',
        icon: ListChecks,
        mode: 'prototype',
        summary: 'Dependency tracker linking documents, prerequisites, and tasks.',
      },
      {
        path: '/opportunities',
        label: 'Opportunity Tracker',
        icon: Compass,
        mode: 'prototype',
        summary: 'Organize scholarships, internships, fellowships, and hackathons.',
      },
      {
        path: '/applications',
        label: 'Application Tracker',
        icon: Send,
        mode: 'prototype',
        summary: 'Track status from Interested through Interview and Accepted.',
      },
    ],
  },
  {
    id: 'intelligence',
    title: 'INTELLIGENCE',
    items: [
      {
        path: '/assistant',
        label: 'LifeSync Assistant',
        icon: Bot,
        mode: 'prototype',
        summary: 'Conversational assistant preview for deadlines and workflows.',
      },
      {
        path: '/insights',
        label: 'Smart Insights',
        icon: BarChart3,
        mode: 'hybrid',
        summary: 'Visual analytics combining live task counts with trend charts.',
      },
      {
        path: '/reports',
        label: 'Weekly Reports',
        icon: FileCheck2,
        mode: 'prototype',
        summary: 'Weekly summary of completed tasks, goals, and upcoming items.',
      },
    ],
  },
  {
    id: 'account',
    title: 'ACCOUNT',
    items: [
      {
        path: '/notifications',
        label: 'Notifications',
        icon: Bell,
        mode: 'hybrid',
        summary: 'Deadline reminders, overdue alerts, and workflow updates.',
      },
      {
        path: '/profile',
        label: 'Profile',
        icon: User,
        mode: 'live',
        summary: 'View your account details from the LifeSync backend.',
      },
      {
        path: '/settings',
        label: 'Settings',
        icon: Settings,
        mode: 'prototype',
        summary: 'Workspace preferences, date format, and notification controls.',
      },
      {
        path: '/help',
        label: 'Help & Support',
        icon: HelpCircle,
        mode: 'prototype',
        summary: 'Guides, FAQs, and information about LifeSync.',
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAVIGATION_GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    ...item,
    groupId: group.id,
    groupTitle: group.title,
  }))
);

export function findNavItemByPath(pathname) {
  return (
    ALL_NAV_ITEMS.find((item) => item.path === pathname) || {
      path: pathname,
      label: 'Workspace',
      groupTitle: 'OVERVIEW',
      mode: 'prototype',
      summary: 'LifeSync personal administration workspace.',
      icon: Award,
    }
  );
}
