// /products/new  → add a product (multipart form: data in BOTH languages + images together)
// /products/:id  → edit data (JSON), add images, delete all images, show/hide in the store
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { P } from "../auth/access";
import {
  addProductImages,
  createProduct,
  deleteProductImages,
  getAllCategories,
  getProductForEdit,
  IMAGE_TYPES,
  toggleProduct,
  updateProduct,
} from "../api/catalogApi";
import { fieldError } from "../api/client";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { ConfirmDialog, EmptyState, ErrorMessage, Field, FormError, Loading, PageHeader, Switch } from "../components/ui";

// Same limits as Create/UpdateProductCommandValidator
const NAME_MAX = 200;
const DESCRIPTION_MAX = 500;

// GET api/v1/products/{id}/edit → both languages + isDeleted, for active AND disabled products.
// isDeleted is the flag toggle-status flips ("hidden from the store"), so isActive = !isDeleted.
// 404 → null → "product not found" on screen.
async function loadProduct(id) {
  try {
    const product = await getProductForEdit(id);
    return { ...product, isActive: !product.isDeleted };
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

export default function ProductFormPage() {
  const { productId } = useParams();
  const location = useLocation();
  const isNew = !productId;

  // When the admin enables / disables the product, onStatusChange gives us the new row →
  // `row` changes → useApi asks /edit again and the form restarts from fresh data.
  const [row, setRow] = useState(location.state?.product ?? null);
  const loaded = useApi(() => (isNew ? Promise.resolve(null) : loadProduct(productId)), [productId, row]);
  const categories = useApi(getAllCategories, []);
  const { t } = useI18n();

  if (loaded.isLoading || categories.isLoading) return <Loading />;
  if (loaded.error || categories.error) return <ErrorMessage error={loaded.error ?? categories.error} />;
  if (!isNew && !loaded.data) return <EmptyState icon="box" title={t("productForm.notFound")} />;

  return (
    <ProductForm
      // a new key after enable / disable → the form starts again from the freshly loaded data
      key={`${productId ?? "new"}-${loaded.data?.isActive}`}
      initial={loaded.data}
      categories={categories.data}
      onStatusChange={setRow}
    />
  );
}

function ProductForm({ initial, categories, onStatusChange }) {
  const isNew = !initial;
  const { can } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(initial);
  const [form, setForm] = useState({
    categoryId: initial?.categoryId ?? categories[0]?.id ?? "",
    nameEn: initial?.nameEn ?? "",
    nameAr: initial?.nameAr ?? "",
    descriptionEn: initial?.descriptionEn ?? "",
    descriptionAr: initial?.descriptionAr ?? "",
    price: initial?.price ?? "",
    stock: initial?.stock ?? "",
    modelYear: initial?.modelYear || "",
  });
  const [newImages, setNewImages] = useState([]); // [{ file, url }] picked for a NEW product
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // title in the language on screen; the list's `name` (already translated) when there is no edit data
  const title = isNew ? t("productForm.newTitle") : (lang === "ar" ? product.nameAr : product.nameEn) || product.name;
  const categoryName = categories.find((c) => c.id === form.categoryId)?.name;

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (isNew && newImages.length === 0) {
      setError({ message: t("productForm.needImage") });
      return;
    }
    setBusy(true);
    const body = {
      categoryId: form.categoryId,
      nameEn: form.nameEn.trim(),
      nameAr: form.nameAr.trim(),
      descriptionEn: form.descriptionEn.trim(),
      descriptionAr: form.descriptionAr.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };
    // ModelYear is a non-nullable int on the backend: leave it out when empty (never send null)
    if (form.modelYear) body.modelYear = Number(form.modelYear);
    try {
      if (isNew) {
        await createProduct({ ...body, images: newImages.map((item) => item.file) });
        toast.success(t("productForm.added", { name: lang === "ar" ? body.nameAr : body.nameEn }));
      } else {
        await updateProduct(product.id, body);
        toast.success(t("productForm.saved"));
      }
      navigate("/products");
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  // Validation errors come with the backend's property names (NameEn, DescriptionAr…) —
  // fieldError matches them whatever the casing.
  return (
    <>
      <Link to="/products" className="back-link">
        <Icon name="chevron" size={18} />
        {t("nav.products")}
      </Link>
      <PageHeader title={title} subtitle={isNew ? t("productForm.newSubtitle") : categoryName} />

      <form onSubmit={handleSubmit} className="grid-2" noValidate={false}>
        <section className="card">
          <fieldset className="form-grid" style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>

            <Field
              label={t("productForm.nameAr")}
              dir="rtl"
              lang="ar"
              required
              minLength={3}
              maxLength={NAME_MAX}
              value={form.nameAr}
              onChange={set("nameAr")}
              error={fieldError(error, "NameAr")}
            />
            <Field
              label={t("productForm.nameEn")}
              dir="ltr"
              lang="en"
              required
              minLength={3}
              maxLength={NAME_MAX}
              value={form.nameEn}
              onChange={set("nameEn")}
              error={fieldError(error, "NameEn")}
            />

            <Field
              as="textarea"
              label={t("productForm.descriptionAr")}
              className="span-2"
              dir="rtl"
              lang="ar"
              required
              maxLength={DESCRIPTION_MAX}
              value={form.descriptionAr}
              onChange={set("descriptionAr")}
              hint={t("productForm.charCount", { count: form.descriptionAr.length, max: DESCRIPTION_MAX })}
              error={fieldError(error, "DescriptionAr")}
            />
            <Field
              as="textarea"
              label={t("productForm.descriptionEn")}
              className="span-2"
              dir="ltr"
              lang="en"
              required
              maxLength={DESCRIPTION_MAX}
              value={form.descriptionEn}
              onChange={set("descriptionEn")}
              hint={t("productForm.charCount", { count: form.descriptionEn.length, max: DESCRIPTION_MAX })}
              error={fieldError(error, "DescriptionEn")}
            />

            <Field
              as="select"
              label={t("productForm.category")}
              value={form.categoryId}
              onChange={set("categoryId")}
              disabled={!isNew}
              hint={isNew ? undefined : t("productForm.categoryLocked")}
              error={fieldError(error, "CategoryId")}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Field>

            <Field
              label={t("productForm.modelYear")}
              type="number"
              min={1900}
              max={2100}
              value={form.modelYear}
              onChange={set("modelYear")}
              error={fieldError(error, "ModelYear")}
            />

            <Field
              label={t("productForm.price")}
              type="number"
              required
              min={0.01}
              step="0.01"
              value={form.price}
              onChange={set("price")}
              error={fieldError(error, "Price")}
            />

            <Field
              label={t("productForm.stock")}
              type="number"
              required
              min={1}
              step="1"
              value={form.stock}
              onChange={set("stock")}
              hint={t("productForm.stockHint")}
              error={fieldError(error, "Stock")}
            />

            {isNew && fieldError(error, "Images") && <p className="field-error span-2">{fieldError(error, "Images")}</p>}

            <div className="form-actions span-2">
              <button type="submit" className="btn btn-primary" disabled={busy || (isNew && !can(P.productAdd))}>
                <Icon name="check" size={18} />
                {busy ? t("common.saving") : isNew ? t("productForm.submitNew") : t("productForm.submitEdit")}
              </button>
              <Link to="/products" className="btn btn-ghost">
                {t("common.cancel")}
              </Link>
            </div>
          </fieldset>
        </section>

        <div className="stack">
          {isNew ? (
            <NewImagesPicker items={newImages} onChange={setNewImages} />
          ) : (
            <>
              <StatusCard product={product} onChange={onStatusChange} />
              <ImagesCard product={product} onChange={setProduct} canUpload={can(P.productAddImages)} />
            </>
          )}
        </div>
      </form>
    </>
  );
}

// ---------- Images for a NEW product: chosen locally, sent with the form ----------
// items = [{ file, url }] — url is a local "blob:" preview so the admin sees the photo before uploading
function NewImagesPicker({ items, onChange }) {
  const { t } = useI18n();

  function add(files) {
    onChange([...items, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  function remove(item) {
    URL.revokeObjectURL(item.url); // free the preview's memory
    onChange(items.filter((i) => i !== item));
  }

  return (
    <section className="card">
      <div className="card-title">
        <h2>{t("productForm.images")}</h2>
        <span className="muted small">{t("productForm.firstImageHint")}</span>
      </div>
      <div className="image-grid">
        {items.map((item) => (
          <div key={item.url} className="image-tile">
            <img src={item.url} alt="" />
            <button type="button" className="icon-btn danger" aria-label={t("productForm.removeImage")} onClick={() => remove(item)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        ))}
        <ImageDrop onFiles={add} />
      </div>
    </section>
  );
}

function ImageDrop({ onFiles, disabled, label }) {
  const { t } = useI18n();
  return (
    <label className="dropzone" aria-disabled={disabled} style={disabled ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
      <Icon name="upload" size={24} />
      {label ?? t("productForm.addImages")}
      <span className="muted small">jpg · png · webp · avif</span>
      <input
        type="file"
        accept={IMAGE_TYPES}
        multiple
        disabled={disabled}
        onChange={(e) => {
          onFiles([...e.target.files]);
          e.target.value = ""; // so picking the same file again still fires onChange
        }}
      />
    </label>
  );
}

// ---------- Existing product: show / hide in the store ----------
// onChange(updatedRow) → the page loads the product again (enabled → /edit works again)
function StatusCard({ product, onChange }) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function toggle() {
    setConfirming(false);
    setBusy(true);
    try {
      await toggleProduct(product.id);
      toast.success(product.isActive ? t("productForm.disabledToast") : t("productForm.enabledToast"));
      onChange({ ...product, isActive: !product.isActive });
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="card-title" style={{ marginBottom: 6 }}>
        <h2>{t("productForm.visible")}</h2>
        <Switch
          checked={product.isActive}
          disabled={busy}
          label={t("productForm.visible")}
          onChange={() => (product.isActive ? setConfirming(true) : toggle())}
        />
      </div>
      <p className="muted small">{product.isActive ? t("productForm.statusOn") : t("productForm.statusOff")}</p>
      <ConfirmDialog
        open={confirming}
        title={t("productForm.confirmTitle")}
        text={t("productForm.confirmText")}
        confirmLabel={t("common.yesDisable")}
        danger
        onConfirm={toggle}
        onClose={() => setConfirming(false)}
      />
    </section>
  );
}

// ---------- Existing product: upload more images / delete all ----------
function ImagesCard({ product, onChange, canUpload }) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function upload(files) {
    if (!files.length) return;
    setBusy(true);
    try {
      await addProductImages(product.id, files);
      // upload is only allowed on an active product, so /edit answers → take the fresh image URLs
      const fresh = await getProductForEdit(product.id);
      onChange({ ...product, imageURLs: fresh.imageURLs });
      toast.success(files.length === 1 ? t("productForm.imageUploaded") : t("productForm.imagesUploaded", { count: files.length }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeAll() {
    setConfirming(false);
    setBusy(true);
    try {
      await deleteProductImages(product.id);
      onChange({ ...product, imageURLs: [] });
      toast.success(t("productForm.imagesDeleted"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const images = product.imageURLs ?? [];

  return (
    <section className="card">
      <div className="card-title">
        <h2>{t("productForm.images")}</h2>
        {images.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setConfirming(true)}>
            <Icon name="trash" size={16} />
            {t("productForm.deleteAll")}
          </button>
        )}
      </div>

      <div className="image-grid">
        {images.map((url) => (
          <div key={url} className="image-tile">
            <img src={url} alt="" />
          </div>
        ))}
        {canUpload && (
          <ImageDrop
            onFiles={upload}
            disabled={busy || !product.isActive}
            label={busy ? t("productForm.uploading") : t("productForm.addImages")}
          />
        )}
      </div>

      {!product.isActive && (
        <p className="muted small" style={{ marginTop: 10 }}>
          {t("productForm.enableFirst")}
        </p>
      )}
      <p className="muted small" style={{ marginTop: 10 }}>
        {t("productForm.singleDeleteNote")}
      </p>

      <ConfirmDialog
        open={confirming}
        title={t("productForm.deleteConfirmTitle")}
        text={t("productForm.deleteConfirmText")}
        confirmLabel={t("productForm.deleteConfirm")}
        danger
        busy={busy}
        onConfirm={removeAll}
        onClose={() => setConfirming(false)}
      />
    </section>
  );
}
