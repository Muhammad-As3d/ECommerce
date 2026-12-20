import { apiFetch } from "./client";

// ---------- Banners — api/v1/Banners ----------

// BannerPosition (enum). `live` = the storefront already has a place for it.
export const POSITIONS = [
  { value: "HomeHero", live: true },
  { value: "HomeMiddle", live: false },
  { value: "HomeEnd", live: false },
];

// FileSettings.MaxImageSizeInMB
export const MAX_IMAGE_MB = 5;

// GET → BannerAdminResponse[]   (Admin role)
// [{ id, titleEn, titleAr, imageUrlEn, imageUrlAr, position, displayOrder, isActive, startsOn, endsOn }]
// Everything except deleted banners: hidden, scheduled and expired ones too.
// (The storefront uses GET api/v1/Banners, which only returns what is running right now.)
export const getBanners = () => apiFetch("/api/v1/banners/admin");

// POST multipart/form-data → 200 + new id   (permission "banner:add")
// Fields (= BannerRequest): TitleAr, TitleEn, SubtitleAr?, SubtitleEn?, ImageAr, ImageEn,
//   MobileImageAr?, MobileImageEn?, Position, DisplayOrder, IsActive, StartsOn?, EndsOn?
export const createBanner = (banner) => apiFetch("/api/v1/banners", { method: "POST", body: toForm(banner) });

// GET → BannerForEditResponse: both languages, subtitles and all four picture URLs   (Admin role)
export const getBannerForEdit = (id) => apiFetch(`/api/v1/banners/${id}/edit`);

// PUT multipart/form-data → 204   (Admin role)
// Same fields as create, but a picture that is not sent stays as it is.
// RemoveMobileImageAr / RemoveMobileImageEn = true takes a phone picture away.
export const updateBanner = (id, banner) => apiFetch(`/api/v1/banners/${id}`, { method: "PUT", body: toForm(banner) });

function toForm(banner) {
  const form = new FormData();
  for (const [key, value] of Object.entries(banner)) {
    // empty optional field: leave it out, so the backend gets null
    if (value !== null && value !== undefined && value !== "") form.append(key, value);
  }
  return form;
}

// PUT → 204. Shows / hides the banner (flips IsActive).   (Admin role)
export const toggleBanner = (id) => apiFetch(`/api/v1/banners/${id}/toggle-status`, { method: "PUT" });

// DELETE → 204. Soft delete: it disappears from the dashboard too.   (Admin role)
export const deleteBanner = (id) => apiFetch(`/api/v1/banners/${id}`, { method: "DELETE" });
