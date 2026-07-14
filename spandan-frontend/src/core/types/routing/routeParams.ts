export interface RouteParams {
  [key: string]: string | undefined;
}

export interface QueryParams {
  [key: string]: string | string[] | number | boolean | undefined;
}

export interface ParamSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  required: boolean;
  defaultValue?: unknown;
  description?: string;
  validator?: (value: unknown) => boolean;
}
