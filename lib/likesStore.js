// "Liked Songs" are kept on the listener's own device.
// To sync them with an online database such as Supabase later, replace the
// insides of these two functions. Nothing else in the app needs to change.
import { readSetting, writeSetting } from "@/lib/storage";

export async function loadLikes() {
  const ids = readSetting("likes", []);
  return Array.isArray(ids) ? ids : [];
}

export async function saveLikes(ids) {
  writeSetting("likes", ids);
}
