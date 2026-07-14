export interface RouteMetadata {
  path: string;
  title: string;
  icon?: string;
  roles: string[];
  hidden: boolean;
  parentPath?: string;
  order?: number;
  description?: string;
}

export interface RouteNode {
  path: string;
  metadata: RouteMetadata;
  children: RouteNode[];
  fullPath: string;
}

export type RouteGuard = 'authenticated' | 'unauthenticated' | 'roleBased' | 'always';
