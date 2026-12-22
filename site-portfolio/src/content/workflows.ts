import {
  BookOpen,
  ListPlus,
  Layers,
  ChefHat,
  Receipt,
  ChartColumn,
  Search,
  House,
  KeyRound,
  ShieldCheck,
  Building2,
  Images,
} from 'lucide-react';
export const workflows = {
  pizzaria: [
    { id: 'menu', icon: BookOpen, flow: 'order', steps: [0], tech: 'React · Axios' },
    { id: 'items', icon: ListPlus, flow: 'order', steps: [1], tech: 'Axios · Spring MVC' },
    { id: 'stock', icon: Layers, flow: 'order', steps: [2], tech: 'Spring Data JPA · MySQL' },
    { id: 'kitchen', icon: ChefHat, flow: 'order', steps: [3, 4], tech: 'React · Spring MVC' },
    { id: 'payment', icon: Receipt, flow: 'order', steps: [5, 6], tech: 'Spring Boot · MySQL' },
    { id: 'management', icon: ChartColumn, flow: 'order', steps: [7], tech: 'React · Spring Boot' },
  ],
  dg7: [
    {
      id: 'catalog',
      icon: Search,
      flow: 'catalog',
      steps: [0, 1, 2, 3, 4],
      tech: 'TanStack Query · RPC',
    },
    { id: 'listing', icon: House, flow: 'catalog', steps: [5], tech: 'PostgreSQL · Storage' },
    { id: 'auth', icon: KeyRound, flow: 'admin', steps: [0, 1], tech: 'Supabase Auth' },
    { id: 'access', icon: ShieldCheck, flow: 'admin', steps: [2, 3], tech: 'PostgreSQL · RLS' },
    { id: 'property', icon: Building2, flow: 'admin', steps: [4], tech: 'React · PostgreSQL' },
    { id: 'media', icon: Images, flow: 'admin', steps: [5], tech: 'WebP · Supabase Storage' },
  ],
} as const;
export type Workflow = (typeof workflows)[keyof typeof workflows][number];
