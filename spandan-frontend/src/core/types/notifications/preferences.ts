export interface NotificationPreferences {
  push: ChannelPreferences;
  email: ChannelPreferences;
  inApp: ChannelPreferences;
  digest: DigestPreferences;
  quietHours: QuietHoursPreferences;
}

export interface ChannelPreferences {
  enabled: boolean;
  types: Record<string, boolean>;
}

export interface DigestPreferences {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'never';
  time?: string;
}

export interface QuietHoursPreferences {
  enabled: boolean;
  start: string;
  end: string;
  timezone: string;
}
