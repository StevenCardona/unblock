import type { SettingsService } from '@/shared/settings/settings.service';

export type AuthSettings = Awaited<ReturnType<typeof readAuthSettings>>;

/** The numbers of KB 02 that Better Auth needs when it is created. */
export async function readAuthSettings(settings: SettingsService) {
  return {
    passwordMinLength: await settings.get('auth.password_min_length'),
    codeLength: await settings.get('auth.code_length'),
    codeExpiryMinutes: await settings.get('auth.code_expiry_minutes'),
    codeMaxAttempts: await settings.get('auth.code_max_attempts'),
    sessionDays: await settings.get('auth.session_days'),
    trustedDeviceDays: await settings.get('auth.trusted_device_days'),
  };
}
