import { MIME_JSON, MIME_MULTIPART, MIME_OCTET_STREAM } from './mime';

export const HEADER_AUTHORIZATION = 'Authorization' as const;
export const HEADER_CONTENT_TYPE = 'Content-Type' as const;
export const HEADER_RETRY_AFTER = 'retry-after' as const;
export const HEADER_ACCEPT = 'Accept' as const;

export const AUTH_SCHEME_BEARER = 'Bearer' as const;
export const CONTENT_TYPE_JSON = MIME_JSON;
export const CONTENT_TYPE_MULTIPART = MIME_MULTIPART;
export const CONTENT_TYPE_OCTET_STREAM = MIME_OCTET_STREAM;
