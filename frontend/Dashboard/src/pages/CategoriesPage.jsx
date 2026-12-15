import { useState } from "react";
import { createCategory, getCatalog, getCategoryForEdit, toggleCategory, updateCategory } from "../api/catalogApi";
import { fieldError } from "../api/client";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import { formatNumber } from "../utils/format";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { ConfirmDialog, EmptyState, ErrorMessage, Field, FormError, Loading, Modal, PageHeader } from "../components/ui";

export default function CategoriesPage() {
  const { t } = useI18n();
  const toast = useToast();
  // getCatalog → categories + every product, so we can show "how many products in each category"
  const { data, error, isLoading, reload } = useApi(getCatalog, []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, category = edit
  const [toToggle, setToToggle] = useState(null);
  const [busy, setBusy] = useState(false);

  const countFor = (id) => data?.products.filter((p) => p.categoryId === id).length ?? 0;

  async function toggle() {
    setBusy(true);
    try {
      await toggleCategory(toToggle.id);
      toast.success(t("categories.toggled", { name: toToggle.name }));
      setToToggle(null);
      reload();
    } catch (err) {
      toast.error(err.message); // e.g. Category.CategoryHasProducts — already translated by the API
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={t("categories.title")} subtitle={t("categories.subtitle")}>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
          <Icon name="plus" size={18} />
          {t("categories.new")}
        </button>
      </PageHeader>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data?.categories.length === 0 && (
        <div className="table-wrap">
          <EmptyState icon="tag" title={t("categories.emptyTitle")} text={t("categories.emptyText")}>
            <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
              {t("categories.new")}
            </button>
          </EmptyState>
        </div>
      )}

      {data?.categories.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("categories.colName")}</th>
                <th>{t("categories.colDescription")}</th>
                <th>{t("categories.colProducts")}</th>
                <th>
                  <span className="sr-only">{t("common.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.categories.map((category) => {
                const count = countFor(category.id);
                return (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                    </td>
                    <td className="muted">{category.description}</td>
                    <td>{formatNumber(count)}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn" aria-label={t("common.editName", { name: category.name })} onClick={() => setEditing(category)}>
                          <Icon name="edit" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label={t("categories.toggleLabel", { name: category.name })}
                          title={count > 0 ? t("categories.hasProducts") : t("categories.toggleTitle")}
                          disabled={count > 0}
                          onClick={() => setToToggle(category)}
                        >
                          <Icon name="power" size={18} />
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

      <p className="callout is-info" style={{ marginTop: 16 }}>
        <Icon name="alert" size={18} />
        {t("categories.callout")}
      </p>

      {editing && (
        <CategoryModal
          category={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={!!toToggle}
        title={t("categories.confirmTitle", { name: toToggle?.name })}
        text={t("categories.confirmText")}
        confirmLabel={t("categories.confirmLabel")}
        busy={busy}
        onConfirm={toggle}
        onClose={() => setToToggle(null)}
      />
    </>
  );
}

// Create / edit popup. The category has its name and description in BOTH languages:
//   new  → empty form → POST api/v1/categories { nameEn, nameAr, descriptionEn, descriptionAr }
//   edit → GET api/v1/categories/{id}/edit (both languages) → PUT api/v1/categories/{id}
function CategoryModal({ category, onClose, onSaved }) {
  const { t } = useI18n();
  // the list only has the name in the current language, so load both for editing
  const loaded = useApi(() => (category ? getCategoryForEdit(category.id) : Promise.resolve(null)), [category?.id]);
  const [busy, setBusy] = useState(false); // here, because the Save button lives in the modal footer

  return (
    <Modal
      open
      title={category ? t("categories.editTitle", { name: category.name }) : t("categories.new")}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t("common.cancel")}
          </button>
          <button type="submit" form="category-form" className="btn btn-primary" disabled={busy || loaded.isLoading || !!loaded.error}>
            {busy ? t("common.saving") : t("common.save")}
          </button>
        </>
      }
    >
      {loaded.isLoading && <Loading />}
      {loaded.error && <ErrorMessage error={loaded.error} onRetry={loaded.reload} />}
      {!loaded.isLoading && !loaded.error && (
        <CategoryForm category={category} initial={loaded.data} busy={busy} setBusy={setBusy} onSaved={onSaved} />
      )}
    </Modal>
  );
}

function CategoryForm({ category, initial, busy, setBusy, onSaved }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [form, setForm] = useState({
    nameEn: initial?.nameEn ?? "",
    nameAr: initial?.nameAr ?? "",
    descriptionEn: initial?.descriptionEn ?? "",
    descriptionAr: initial?.descriptionAr ?? "",
  });
  const [error, setError] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const body = {
      nameEn: form.nameEn.trim(),
      nameAr: form.nameAr.trim(),
      descriptionEn: form.descriptionEn.trim(),
      descriptionAr: form.descriptionAr.trim(),
    };
    try {
      if (category) await updateCategory(category.id, body);
      else await createCategory(body);
      toast.success(category ? t("categories.updated") : t("categories.created", { name: lang === "ar" ? body.nameAr : body.nameEn }));
      onSaved();
    } catch (err) {
      // Category.DuplicatedName etc. → err.message is the backend's translated text;
      // validation errors → shown under the matching input (NameEn, DescriptionAr…)
      setError(err);
      setBusy(false);
    }
  }

  return (
    <form id="category-form" className="form-stack" onSubmit={handleSubmit}>
      <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>
      <Field
        label={t("categories.nameAr")}
        dir="rtl"
        lang="ar"
        required
        minLength={3}
        maxLength={100}
        value={form.nameAr}
        onChange={set("nameAr")}
        error={fieldError(error, "NameAr")}
      />
      <Field
        label={t("categories.nameEn")}
        dir="ltr"
        lang="en"
        required
        minLength={3}
        maxLength={100}
        value={form.nameEn}
        onChange={set("nameEn")}
        error={fieldError(error, "NameEn")}
      />
      <Field
        as="textarea"
        label={t("categories.descriptionAr")}
        dir="rtl"
        lang="ar"
        required
        minLength={3}
        maxLength={500}
        value={form.descriptionAr}
        onChange={set("descriptionAr")}
        hint={t("categories.descriptionHint")}
        error={fieldError(error, "DescriptionAr")}
      />
      <Field
        as="textarea"
        label={t("categories.descriptionEn")}
        dir="ltr"
        lang="en"
        required
        minLength={3}
        maxLength={500}
        value={form.descriptionEn}
        onChange={set("descriptionEn")}
        error={fieldError(error, "DescriptionEn")}
      />
    </form>
  );
}
