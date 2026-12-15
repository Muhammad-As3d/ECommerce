import { getCategories } from "../api/catalogApi";
import { useApi } from "./useApi";
import { getLang } from "../i18n";

// Categories rarely change, so the first request is shared by the header, the home page
// and the category page instead of calling the API three times.
// The names come back already translated, so the cache is per language: after switching
// to English we must ask the API again instead of reusing the Arabic list.
const cached = {};

function loadCategories() {
  const lang = getLang();
  cached[lang] ??= getCategories().catch((error) => {
    delete cached[lang]; // let the next call try again
    throw error;
  });
  return cached[lang];
}

export function useCategories() {
  return useApi(loadCategories, []);
}
