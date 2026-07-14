export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface TokenPayload {
  sub: string;
  role: string;
  exp: number;
  iat: number;
  jti?: string;
}
