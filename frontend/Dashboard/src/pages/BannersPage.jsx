// The pictures at the top of the store's home page: add, edit, show / hide, delete.
import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { P } from "../auth/access";
import {
  createBanner,
  deleteBanner,
  getBannerForEdit,
  getBanners,
  MAX_IMAGE_MB,
  POSITIONS,
  toggleBanner,
  updateBanner,
} from "../api/bannersApi";
import { IMAGE_TYPES } from "../api/catalogApi";
import { fieldError } from "../api/client";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import { formatDateTime, formatNumber, toDate } from "../utils/format";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorMessage,
  Field,
  FormError,
  Loading,
  Modal,
  PageHeader,
  Switch,
} from "../components/ui";

// Same rule as ActiveBannersSpecification in the backend: switched on AND inside its dates = on the site now
function statusOf({ isActive, startsOn, endsOn }) {
  const now = Date.now();
  if (!isActive) return { key: "hidden", tone: "muted" };
  if (endsOn && toDate(endsOn) <= now) return { key: "expired", tone: "bad" };
  if (startsOn && toDate(startsOn) > now) return { key: "scheduled", tone: "warn" };
  return { key: "live", tone: "good" };
}

const placeOf = (banner) => POSITIONS.findIndex((p) => p.value === banner.position);

export default function BannersPage() {
  const { can } = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();
  const { data, error, isLoading, reload, setData } = useApi(getBanners, []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new banner, { id, … } = edit
  const [toDelete, setToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // The API sorts by displayOrder; here also group by place (sort is stable, so the order inside stays)
  const banners = [...(data ?? [])].sort((a, b) => placeOf(a) - placeOf(b));
  const titleOf = (banner) => (lang === "ar" ? banner.titleAr : banner.titleEn);

  async function toggle(banner) {
    setBusyId(banner.id);
    try {
      await toggleBanner(banner.id);
      setData(data.map((b) => (b.id === banner.id ? { ...b, isActive: !b.isActive } : b)));
      toast.success(t(banner.isActive ? "banners.hiddenToast" : "banners.shownToast"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  // The table only has part of the banner, so get all of it before opening the form
  async function openEdit(banner) {
    setBusyId(banner.id);
    try {
      setEditing(await getBannerForEdit(banner.id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    setBusyId(toDelete.id);
    try {
      await deleteBanner(toDelete.id);
      setData(data.filter((b) => b.id !== toDelete.id));
      toast.success(t("banners.deletedToast"));
      setToDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const addButton = can(P.bannerAdd) && (
    <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
      <Icon name="plus" size={18} />
      {t("banners.add")}
    </button>
  );

  return (
    <>
      <PageHeader title={t("banners.title")} subtitle={t("banners.subtitle")}>
        {addButton}
      </PageHeader>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data?.length === 0 && (
        <div className="table-wrap">
          <EmptyState icon="image" title={t("banners.emptyTitle")} text={t("banners.emptyText")}>
            {addButton}
          </EmptyState>
        </div>
      )}

      {banners.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("banners.colBanner")}</th>
                <th>{t("banners.colOrder")}</th>
                <th>{t("banners.colDates")}</th>
                <th>{t("banners.colStatus")}</th>
                <th>{t("banners.colVisible")}</th>
                <th>
                  <span className="sr-only">{t("common.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => {
                const status = statusOf(banner);
                const title = titleOf(banner);
                return (
                  <tr key={banner.id} className={status.key === "live" ? undefined : "is-off"}>
                    <td>
                      <div className="cell-main">
                        <span className="thumb thumb-wide">
                          <img src={lang === "ar" ? banner.imageUrlAr : banner.imageUrlEn} alt="" />
                        </span>
                        <div>
                          <strong>{title}</strong>
                          <span className="muted small">{t(`banners.positions.${banner.position}`)}</span>
                        </div>
                      </div>
                    </td>
                    <td>{formatNumber(banner.displayOrder)}</td>
                    <td className="small banner-dates">
                      {banner.startsOn && <div>{t("banners.from", { date: formatDateTime(banner.startsOn) })}</div>}
                      {banner.endsOn && <div>{t("banners.to", { date: formatDateTime(banner.endsOn) })}</div>}
                      {!banner.startsOn && !banner.endsOn && t("banners.always")}
                    </td>
                    <td>
                      <Badge tone={status.tone}>{t(`banners.status.${status.key}`)}</Badge>
                    </td>
                    <td>
                      <Switch
                        checked={banner.isActive}
                        disabled={busyId === banner.id}
                        label={t("banners.visibleLabel", { title })}
                        onChange={() => toggle(banner)}
                      />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={t("common.editName", { name: title })}
                          disabled={busyId === banner.id}
                          onClick={() => openEdit(banner)}
                        >
                          <Icon name="edit" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label={t("banners.deleteLabel", { title })}
                          disabled={busyId === banner.id}
                          onClick={() => setToDelete(banner)}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <BannerModal
          banner={editing}
          banners={banners}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title={t("banners.confirmTitle")}
        text={t("banners.confirmText", { title: toDelete && titleOf(toDelete) })}
        confirmLabel={t("banners.confirmLabel")}
        danger
        busy={!!toDelete && busyId === toDelete.id}
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}

// The four pictures. key = the field name we send, saved = where BannerForEditResponse has the current one.
const PICTURES = [
  { key: "ImageAr", saved: "imageUrlAr", label: "banners.imageAr", shape: "wide", required: true },
  { key: "ImageEn", saved: "imageUrlEn", label: "banners.imageEn", shape: "wide", required: true },
  { key: "MobileImageAr", saved: "mobileImageUrlAr", label: "banners.mobileImageAr", shape: "phone" },
  { key: "MobileImageEn", saved: "mobileImageUrlEn", label: "banners.mobileImageEn", shape: "phone" },
];

// "2026-12-20T18:00" (the admin's own clock) → ISO with the time zone, for DateTimeOffset
const toIso = (value) => (value ? new Date(value).toISOString() : null);

// The other way round: what the API sent → what <input type="datetime-local"> shows
function toInput(value) {
  if (!value) return "";
  const date = toDate(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function BannerModal({ banner, banners, onClose, onSaved }) {
  const { t } = useI18n();
  const toast = useToast();
  const isNew = !banner.id;
  const [form, setForm] = useState(() => ({
    titleAr: banner.titleAr ?? "",
    titleEn: banner.titleEn ?? "",
    subtitleAr: banner.subtitleAr ?? "",
    subtitleEn: banner.subtitleEn ?? "",
    position: banner.position ?? "HomeHero",
    // new one: after the last one in the same place
    displayOrder:
      banner.displayOrder ??
      Math.max(0, ...banners.filter((b) => b.position === "HomeHero").map((b) => b.displayOrder)) + 1,
    startsOn: toInput(banner.startsOn),
    endsOn: toInput(banner.endsOn),
    isActive: banner.isActive ?? true,
  }));
  // { ImageAr: { file, url }, … } — no file = the picture that is already on the server
  const [pictures, setPictures] = useState(() =>
    Object.fromEntries(PICTURES.filter((p) => banner[p.saved]).map((p) => [p.key, { url: banner[p.saved] }])),
  );
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function setPicture(key, file) {
    if (pictures[key]?.file) URL.revokeObjectURL(pictures[key].url); // free the old preview's memory
    setPictures({ ...pictures, [key]: file ? { file, url: URL.createObjectURL(file) } : undefined });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    if (PICTURES.some((p) => p.required && !pictures[p.key])) {
      setError({ message: t("banners.needImages") });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const fields = {
        TitleAr: form.titleAr.trim(),
        TitleEn: form.titleEn.trim(),
        SubtitleAr: form.subtitleAr.trim(),
        SubtitleEn: form.subtitleEn.trim(),
        Position: form.position,
        DisplayOrder: form.displayOrder,
        IsActive: form.isActive,
        StartsOn: toIso(form.startsOn),
        EndsOn: toIso(form.endsOn),
        ...Object.fromEntries(PICTURES.map((p) => [p.key, pictures[p.key]?.file])),
      };
      if (isNew) {
        await createBanner(fields);
      } else {
        await updateBanner(banner.id, {
          ...fields,
          RemoveMobileImageAr: !pictures.MobileImageAr,
          RemoveMobileImageEn: !pictures.MobileImageEn,
        });
      }
      toast.success(t(isNew ? "banners.addedToast" : "banners.updatedToast"));
      onSaved();
    } catch (err) {
      setError(err); // field errors go under their inputs (TitleAr, EndsOn, ImageAr…)
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      size="lg"
      title={t(isNew ? "banners.add" : "banners.editTitle")}
      onClose={onClose}
      footer={
        <>
          {/* next to Save, because the form is long and the top of it may be out of sight */}
          <FormError>{error && (error.fieldErrors ? t("banners.checkFields") : error.message)}</FormError>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t("common.cancel")}
          </button>
          <button type="submit" form="banner-form" className="btn btn-primary" disabled={busy}>
            {busy ? t("common.saving") : t("common.save")}
          </button>
        </>
      }
    >
      <form id="banner-form" className="form-grid" onSubmit={handleSubmit}>
        {PICTURES.map((picture) => (
          <PicturePicker
            key={picture.key}
            shape={picture.shape}
            label={t(picture.label)}
            url={pictures[picture.key]?.url}
            error={fieldError(error, picture.key)}
            onChange={(file) => setPicture(picture.key, file)}
          />
        ))}
        <p className="field-hint span-2">{t("banners.imagesHint", { max: formatNumber(MAX_IMAGE_MB) })}</p>

        <Field
          label={t("banners.titleAr")}
          dir="rtl"
          lang="ar"
          required
          minLength={10}
          maxLength={150}
          value={form.titleAr}
          onChange={set("titleAr")}
          hint={t("banners.titleHint")}
          error={fieldError(error, "TitleAr")}
        />
        <Field
          label={t("banners.titleEn")}
          dir="ltr"
          lang="en"
          required
          minLength={10}
          maxLength={150}
          value={form.titleEn}
          onChange={set("titleEn")}
          error={fieldError(error, "TitleEn")}
        />
        <Field
          label={t("banners.subtitleAr")}
          dir="rtl"
          lang="ar"
          minLength={10}
          maxLength={200}
          value={form.subtitleAr}
          onChange={set("subtitleAr")}
          error={fieldError(error, "SubtitleAr")}
        />
        <Field
          label={t("banners.subtitleEn")}
          dir="ltr"
          lang="en"
          minLength={10}
          maxLength={200}
          value={form.subtitleEn}
          onChange={set("subtitleEn")}
          error={fieldError(error, "SubtitleEn")}
        />

        <Field
          as="select"
          label={t("banners.position")}
          value={form.position}
          onChange={set("position")}
          error={fieldError(error, "Position")}
        >
          {POSITIONS.map(({ value, live }) => (
            <option key={value} value={value} disabled={!live}>
              {t(`banners.positions.${value}`)}
              {!live && ` ${t("banners.soon")}`}
            </option>
          ))}
        </Field>
        <Field
          type="number"
          label={t("banners.order")}
          required
          min={0}
          step={1}
          value={form.displayOrder}
          onChange={set("displayOrder")}
          hint={t("banners.orderHint")}
          error={fieldError(error, "DisplayOrder")}
        />
        <Field
          type="datetime-local"
          label={t("banners.startsOn")}
          value={form.startsOn}
          onChange={set("startsOn")}
          hint={t("banners.startsHint")}
          error={fieldError(error, "StartsOn")}
        />
        <Field
          type="datetime-local"
          label={t("banners.endsOn")}
          value={form.endsOn}
          onChange={set("endsOn")}
          hint={t("banners.endsHint")}
          error={fieldError(error, "EndsOn")}
        />

        <div className="switch-row span-2">
          <Switch
            checked={form.isActive}
            label={t("banners.showNow")}
            onChange={(isActive) => setForm((f) => ({ ...f, isActive }))}
          />
          <span>{t("banners.showNow")}</span>
        </div>
      </form>
    </Modal>
  );
}

// One picture: empty → drop zone, chosen → preview in the same shape the customer will see
function PicturePicker({ label, shape, url, error, onChange }) {
  const { t } = useI18n();
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {url ? (
        <div className={`image-tile banner-${shape}`}>
          <img src={url} alt="" />
          <button type="button" className="icon-btn danger" aria-label={t("banners.removeImage", { label })} onClick={() => onChange(null)}>
            <Icon name="close" size={16} />
          </button>
        </div>
      ) : (
        <label className={`dropzone banner-${shape}`}>
          <Icon name="upload" size={24} />
          {t("banners.pickImage")}
          <span className="muted small" dir="ltr">
            {shape === "wide" ? "1920 × 850" : "1080 × 1350"}
          </span>
          <input type="file" accept={IMAGE_TYPES} aria-label={label} onChange={(e) => onChange(e.target.files[0])} />
        </label>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
