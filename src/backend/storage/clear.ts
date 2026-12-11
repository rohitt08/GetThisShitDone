import { clearFavorites } from "./favorites";
import { clearAllStores } from "./idb";
import { resetPreferencesMemoryCache } from "./preferences";
import { clearRecentFiles, clearRecentTools } from "./recents";

export async function clearAllLocalData(): Promise<void> {
  await clearFavorites();
  await clearRecentTools();
  await clearRecentFiles();
  resetPreferencesMemoryCache();
  await clearAllStores();
}
