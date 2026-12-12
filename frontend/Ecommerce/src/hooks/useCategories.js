import { getCategories } from "../api/catalogApi";
import { useApi } from "./useApi";

// Categories rarely change, so the first request is shared by the header, the home page
// and the category page instead of calling the API three times.
let cached = null;

function loadCategories() {
  cached ??= getCategories().catch((error) => {
    cached = null; // let the next call try again
    throw error;
  });
  return cached;
}

export function useCategories() {
  return useApi(loadCategories, []);
}
