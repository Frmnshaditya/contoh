export type AppMode = 'development' | 'production';

const rawApiUrl = (import.meta.env.VITE_APPS_SCRIPT_API_URL as string | undefined)?.trim() ?? '';
const rawMode = (import.meta.env.VITE_APP_MODE as string | undefined)?.trim().toLowerCase();

export const ENV_CONFIG = {
  appsScriptApiUrl: rawApiUrl,
  mode: (
    rawMode === 'production' && rawApiUrl.length > 0
      ? 'production'
      : rawApiUrl.length > 0 && rawMode !== 'development'
        ? 'production'
        : 'development'
  ) as AppMode,
  isDevelopmentMode(): boolean {
    return this.mode === 'development' || this.appsScriptApiUrl.length === 0;
  },
};
