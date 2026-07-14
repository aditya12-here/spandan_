/**
 * i18next module augmentation for typed namespaces and resources.
 *
 * Adding new namespaces:
 *   1. Add the namespace name to the `Resources` interface below.
 *   2. Define its shape.
 *   3. Import the augmented module anywhere — typed `t()` and
 *      `useTranslate()` will narrow to the shape.
 *
 * v1 ships `common`, `errors`, `validation`, `navigation` shapes.
 * Module-owned namespaces (auth, student, teacher, admin) can be added
 * here or in the module's own `declarations.d.ts` (RE-LOC-7).
 */

import type { Locale } from './types';

export interface CommonResources {
  buttons: {
    cancel: string;
    save: string;
    submit: string;
    continue: string;
    back: string;
    next: string;
    done: string;
    close: string;
    retry: string;
    loading: string;
  };
  status: {
    loading: string;
    error: string;
    empty: string;
    success: string;
  };
  actions: {
    view_more: string;
    view_all: string;
    select_all: string;
    sign_in: string;
    sign_out: string;
  };
  aria: {
    language_changed: string;
  };
}

export interface ErrorsResources {
  network: string;
  unauthorized: string;
  forbidden: string;
  not_found: string;
  account_locked: string;
  rate_limited: string;
  timeout: string;
  generic: string;
  session_expired: string;
  maintenance: string;
}

export interface ValidationResources {
  email: { invalid: string; required: string; max: string };
  password: {
    required: string;
    min: string;
    max: string;
    weak: string;
    no_match: string;
    same_as_current: string;
  };
  phone: { invalid: string };
  url: { invalid: string };
  number: { invalid: string; min: string; max: string };
  date: { invalid: string; range: string };
  time: { invalid: string };
  uuid: { invalid: string };
  slug: { invalid: string };
  text: { required: string; min: string; max: string };
  otp: { invalid: string; required: string };
  file: { required: string; size: string; type: string; extension: string };
  image: { type: string };
  id: { required: string };
  search: { max: string };
  required: string;
}

export interface NavigationResources {
  menus: {
    home: string;
    settings: string;
    help: string;
    profile: string;
    sign_out: string;
  };
  workspaces: {
    student: string;
    teacher: string;
    admin: string;
  };
  breadcrumbs: {
    home: string;
  };
}

export interface TranslationResources {
  language_changed: string;
}

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: CommonResources;
      errors: ErrorsResources;
      validation: ValidationResources;
      navigation: NavigationResources;
      translation: TranslationResources;
    };
    /**
     * Locales used as the `lng` argument. Augmenting this constrains
     * `i18next.changeLanguage()` and similar APIs to known values.
     */
    lng: Locale;
    fallbackLng: Locale;
  }
}

declare module 'react-i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: CommonResources;
      errors: ErrorsResources;
      validation: ValidationResources;
      navigation: NavigationResources;
      translation: TranslationResources;
    };
    lng: Locale;
    fallbackLng: Locale;
  }
}
