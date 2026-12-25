import type { Database } from '@unblock/db/client';
import { appSettings } from '@unblock/db/schema/settings/app-settings';

import type { Clock } from '@/shared/time/clock';

import { settingDefinitions, type SettingKey, type SettingValue } from './setting-definitions.ts';

const cacheDurationMs = 60_000;

type StoredSettings = Map<string, unknown>;

type SettingsServiceDependencies = { database: Database; clock: Clock };

/** Reads the configurable numbers. A change made in the database is seen within 60 seconds (data.md §6). */
export class SettingsService {
  private cache: { storedSettings: Promise<StoredSettings>; expiresAt: number } | undefined;

  constructor(private readonly dependencies: SettingsServiceDependencies) {}

  async get<Key extends SettingKey>(key: Key): Promise<SettingValue<Key>> {
    const storedSettings = await this.readStoredSettings();
    const setting = settingDefinitions[key].safeParse(storedSettings.get(key));

    if (!setting.success) {
      throw new Error(`Setting "${key}" is missing or invalid in app_settings`);
    }

    return setting.data;
  }

  /** Requests that arrive together share one query; a failed one is not cached. */
  private async readStoredSettings(): Promise<StoredSettings> {
    const now = this.dependencies.clock.now().getTime();

    if (!this.cache || now >= this.cache.expiresAt) {
      this.cache = { storedSettings: this.loadStoredSettings(), expiresAt: now + cacheDurationMs };
    }

    try {
      return await this.cache.storedSettings;
    } catch (error) {
      this.cache = undefined;
      throw error;
    }
  }

  private async loadStoredSettings(): Promise<StoredSettings> {
    const rows = await this.dependencies.database
      .select({ key: appSettings.key, value: appSettings.value })
      .from(appSettings);

    return new Map(rows.map((row) => [row.key, row.value]));
  }
}
