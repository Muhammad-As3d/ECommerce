// /products/new  → add a product (multipart form: data + images together)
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
  getCatalog,
  IMAGE_TYPES,
  toggleProduct,
  updateProduct,
} from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { ConfirmDialog, EmptyState, ErrorMessage, Field, FormError, Loading, PageHeader, Switch } from "../components/ui";

// FluentValidation sends PascalCase keys: { Name: ["…"], Price: ["…"] }
const fieldError = (err, key) => err?.fieldErrors?.[key]?.join(" ");

async function loadProduct(id) {
  const { products } = await getCatalog();
  return products.find((p) => p.id === id) ?? null;
}

export default function ProductFormPage() {
  const { productId } = useParams();
  const location = useLocation();
  const isNew = !productId;

  // coming from the table we already have the row; opening the URL directly → load it
  const passed = location.state?.product;
  const loaded = useApi(() => (isNew || passed ? Promise.resolve(passed ?? null) : loadProduct(productId)), [productId]);
  const categories = useApi(getAllCategories, []);

  if (loaded.isLoading || categories.isLoading) return <Loading />;
  if (loaded.error || categories.error) return <ErrorMessage error={loaded.error ?? categories.error} />;
  if (!isNew && !loaded.data) return <EmptyState icon="box" title="المنتج ده مش موجود" />;

  return <ProductForm key={productId ?? "new"} initial={loaded.data} categories={categories.data} />;
}

function ProductForm({ initial, categories }) {
  const isNew = !initial;
  const { can } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(initial);
  const [form, setForm] = useState({
    categoryId: initial?.categoryId ?? categories[0]?.id ?? "",
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    price: initial?.price ?? "",
    stock: initial?.stock ?? "",
    modelYear: initial?.modelYear ?? "",
  });
  const [newImages, setNewImages] = useState([]); // [{ file, url }] picked for a NEW product
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (isNew && newImages.length === 0) {
      setError({ message: "ضيف صورة واحدة على الأقل للمنتج." });
      return;
    }
    setBusy(true);
    const body = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      modelYear: form.modelYear ? Number(form.modelYear) : null,
    };
    try {
      if (isNew) {
        await createProduct({ ...body, images: newImages.map((item) => item.file) });
        toast.success(`"${body.name}" اتضاف للمتجر ✓`);
      } else {
        await updateProduct(product.id, body);
        toast.success("التعديلات اتحفظت ✓");
      }
      navigate("/products");
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <>
      <Link to="/products" className="back-link">
        <Icon name="chevron" size={18} />
        المنتجات
      </Link>
      <PageHeader title={isNew ? "منتج جديد" : product.name} subtitle={isNew ? "املا البيانات وارفع صور المنتج." : product.categoryName} />

      <form onSubmit={handleSubmit} className="grid-2" noValidate={false}>
        <section className="card form-grid">
          <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>

          <Field label="اسم المنتج" className="span-2" required minLength={3} maxLength={255} value={form.name} onChange={set("name")} error={fieldError(error, "Name")} />

          <Field
            as="textarea"
            label="الوصف"
            className="span-2"
            required
            maxLength={300}
            value={form.description}
            onChange={set("description")}
            hint={`${form.description.length} / 300 حرف`}
            error={fieldError(error, "Description")}
          />

          <Field
            as="select"
            label="القسم"
            value={form.categoryId}
            onChange={set("categoryId")}
            disabled={!isNew}
            hint={isNew ? undefined : "القسم مينفعش يتغيّر بعد ما المنتج يتضاف (الباك إند مش بيسمح لسه)."}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Field>

          <Field label="سنة الموديل (اختياري)" type="number" min={1900} max={2100} value={form.modelYear} onChange={set("modelYear")} />

          <Field label="السعر (ج.م)" type="number" required min={0.01} step="0.01" value={form.price} onChange={set("price")} error={fieldError(error, "Price")} />

          <Field label="المخزون" type="number" required min={1} step="1" value={form.stock} onChange={set("stock")} hint="لازم يكون ١ أو أكتر." error={fieldError(error, "Stock")} />

          <div className="form-actions span-2">
            <button type="submit" className="btn btn-primary" disabled={busy || (isNew && !can(P.productAdd))}>
              <Icon name="check" size={18} />
              {busy ? "بنحفظ…" : isNew ? "إضافة المنتج" : "حفظ التعديلات"}
            </button>
            <Link to="/products" className="btn btn-ghost">
              إلغاء
            </Link>
          </div>
        </section>

        <div className="stack">
          {isNew ? (
            <NewImagesPicker items={newImages} onChange={setNewImages} />
          ) : (
            <>
              <StatusCard product={product} onChange={setProduct} />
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
        <h2>الصور</h2>
        <span className="muted small">أول صورة هي اللي بتظهر في المتجر</span>
      </div>
      <div className="image-grid">
        {items.map((item) => (
          <div key={item.url} className="image-tile">
            <img src={item.url} alt="" />
            <button type="button" className="icon-btn danger" aria-label="شيل الصورة" onClick={() => remove(item)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        ))}
        <ImageDrop onFiles={add} />
      </div>
    </section>
  );
}

function ImageDrop({ onFiles, disabled, label = "ضيف صور" }) {
  return (
    <label className="dropzone" aria-disabled={disabled} style={disabled ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
      <Icon name="upload" size={24} />
      {label}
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
function StatusCard({ product, onChange }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function toggle() {
    setConfirming(false);
    setBusy(true);
    try {
      await toggleProduct(product.id);
      onChange({ ...product, isActive: !product.isActive });
      toast.success(product.isActive ? "المنتج اتوقف" : "المنتج رجع يظهر في المتجر");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="card-title" style={{ marginBottom: 6 }}>
        <h2>ظاهر في المتجر</h2>
        <Switch
          checked={product.isActive}
          disabled={busy}
          label="ظاهر في المتجر"
          onChange={() => (product.isActive ? setConfirming(true) : toggle())}
        />
      </div>
      <p className="muted small">
        {product.isActive ? "العملاء شايفينه ويقدروا يطلبوه." : "موقوف: مش ظاهر للعملاء ومحدش يقدر يطلبه."}
      </p>
      <ConfirmDialog
        open={confirming}
        title="توقف المنتج ده؟"
        text="هيختفي من المتجر لحد ما ترجّعه."
        confirmLabel="أيوه، وقّفه"
        danger
        onConfirm={toggle}
        onClose={() => setConfirming(false)}
      />
    </section>
  );
}

// ---------- Existing product: upload more images / delete all ----------
function ImagesCard({ product, onChange, canUpload }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function refresh() {
    const fresh = await loadProduct(product.id);
    if (fresh) onChange(fresh);
  }

  async function upload(files) {
    if (!files.length) return;
    setBusy(true);
    try {
      await addProductImages(product.id, files);
      await refresh();
      toast.success(files.length === 1 ? "الصورة اترفعت ✓" : `${files.length} صور اترفعوا ✓`);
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
      toast.success("كل الصور اتمسحت");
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
        <h2>الصور</h2>
        {images.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setConfirming(true)}>
            <Icon name="trash" size={16} />
            امسح الكل
          </button>
        )}
      </div>

      <div className="image-grid">
        {images.map((url) => (
          <div key={url} className="image-tile">
            <img src={url} alt="" />
          </div>
        ))}
        {canUpload && <ImageDrop onFiles={upload} disabled={busy || !product.isActive} label={busy ? "بنرفع…" : "ضيف صور"} />}
      </div>

      {!product.isActive && <p className="muted small" style={{ marginTop: 10 }}>شغّل المنتج الأول عشان تقدر ترفع صور.</p>}
      <p className="muted small" style={{ marginTop: 10 }}>
        مسح صورة واحدة مش متاح لسه في الباك إند، المسح بيبقى لكل الصور مرة واحدة.
      </p>

      <ConfirmDialog
        open={confirming}
        title="تمسح كل صور المنتج؟"
        text="الصور هتتمسح نهائي من السيرفر ومش هينفع ترجع. المنتج هيفضل موجود."
        confirmLabel="امسح الصور"
        danger
        busy={busy}
        onConfirm={removeAll}
        onClose={() => setConfirming(false)}
      />
    </section>
  );
}
