import { useState } from "react";
import { createCategory, getCatalog, toggleCategory, updateCategory } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { formatNumber } from "../utils/format";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { ConfirmDialog, EmptyState, ErrorMessage, Field, FormError, Loading, Modal, PageHeader } from "../components/ui";

const fieldError = (err, key) => err?.fieldErrors?.[key]?.join(" ");

export default function CategoriesPage() {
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
      toast.success(`حالة قسم "${toToggle.name}" اتغيّرت ✓`);
      setToToggle(null);
      reload();
    } catch (err) {
      toast.error(err.code === "Category.CategoryHasProducts" ? "القسم فيه منتجات. انقلها أو وقّفها الأول." : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="الأقسام" subtitle="الأقسام هي اللي بتظهر في شريط التصنيفات فوق في المتجر.">
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
          <Icon name="plus" size={18} />
          قسم جديد
        </button>
      </PageHeader>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data?.categories.length === 0 && (
        <div className="table-wrap">
          <EmptyState icon="tag" title="لسه مفيش أقسام" text="اعمل أول قسم عشان تقدر تضيف منتجات جوّاه.">
            <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
              قسم جديد
            </button>
          </EmptyState>
        </div>
      )}

      {data?.categories.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>القسم</th>
                <th>الوصف</th>
                <th>المنتجات</th>
                <th>
                  <span className="sr-only">إجراءات</span>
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
                        <button type="button" className="icon-btn" aria-label={`تعديل ${category.name}`} onClick={() => setEditing(category)}>
                          <Icon name="edit" size={18} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label={`إيقاف أو تفعيل ${category.name}`}
                          title={count > 0 ? "القسم فيه منتجات، مينفعش يتوقف" : "إيقاف / تفعيل"}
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
        زرار الإيقاف بيشتغل بس على القسم الفاضي (من غير منتجات). والباك إند لسه مش بيرجّع حالة القسم (موقوف ولا لأ)، عشان كده مش ظاهرة هنا.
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
        title={`تغيّر حالة قسم "${toToggle?.name}"؟`}
        text="لو القسم شغال هيتوقف، ولو موقوف هيرجع يشتغل."
        confirmLabel="غيّر الحالة"
        busy={busy}
        onConfirm={toggle}
        onClose={() => setToToggle(null)}
      />
    </>
  );
}

function CategoryModal({ category, onClose, onSaved }) {
  const toast = useToast();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const body = { name: name.trim(), description: description.trim() };
    try {
      if (category) await updateCategory(category.id, body);
      else await createCategory(body);
      toast.success(category ? "القسم اتعدّل ✓" : `قسم "${body.name}" اتعمل ✓`);
      onSaved();
    } catch (err) {
      setError(err.code === "Category.DuplicatedName" ? { message: "فيه قسم بنفس الاسم ده." } : err);
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title={category ? `تعديل "${category.name}"` : "قسم جديد"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" form="category-form" className="btn btn-primary" disabled={busy}>
            {busy ? "بنحفظ…" : "حفظ"}
          </button>
        </>
      }
    >
      <form id="category-form" className="form-stack" onSubmit={handleSubmit}>
        <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>
        <Field label="اسم القسم" required minLength={3} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={fieldError(error, "Name")} />
        <Field
          as="textarea"
          label="الوصف"
          required
          minLength={3}
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          hint="بيظهر تحت اسم القسم في صفحته في المتجر."
          error={fieldError(error, "Description")}
        />
      </form>
    </Modal>
  );
}
