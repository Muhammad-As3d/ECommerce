import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { ADMIN_ROLE, P } from "../auth/access";
import { createUser, getRoles, getUsers, toggleUser, unlockUser, updateUser } from "../api/usersApi";
import { useApi } from "../hooks/useApi";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { initials } from "../utils/format";
import { isStrongPassword, PASSWORD_RULES } from "../utils/password";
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
  Pagination,
  SearchInput,
  Switch,
} from "../components/ui";

const PAGE_SIZE = 15;
const CUSTOMER_ROLE = "Customer";
const fieldError = (err, key) => err?.fieldErrors?.[key]?.join(" ");

const USER_ERRORS = {
  "User.DuplicatedEmail": "فيه حساب تاني بنفس الإيميل ده.",
  "User.InvalidRoles": "فيه دور من اللي اخترتهم مش موجود أو موقوف.",
  "User.IsDisabled": "الحساب ده موقوف. شغّله الأول عشان تعدّله.",
};
const message = (err) => USER_ERRORS[err.code] ?? err.message;

export default function UsersPage() {
  const { can, canSee } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState(""); // "" | "active" | "disabled"
  const [pageNumber, setPageNumber] = useState(1);
  const [editing, setEditing] = useState(null); // null | {} (new) | user
  const [toDisable, setToDisable] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const debouncedSearch = useDebouncedValue(search.trim());
  const filtersKey = `${debouncedSearch}|${role}|${status}`;
  const [lastFilters, setLastFilters] = useState(filtersKey);
  if (filtersKey !== lastFilters) {
    setLastFilters(filtersKey);
    setPageNumber(1);
  }

  const { data, error, isLoading, reload, setData } = useApi(
    () =>
      getUsers({
        searchValue: debouncedSearch,
        role,
        isDisabled: status === "" ? undefined : status === "disabled",
        pageNumber,
        pageSize: PAGE_SIZE,
      }),
    [filtersKey, pageNumber],
  );

  // the roles list needs the Admin role; staff with only "user:*" permissions just won't get the filter
  const roles = useApi(() => (canSee({ role: ADMIN_ROLE }) ? getRoles(false) : Promise.resolve([])), []);

  async function toggle(user) {
    setToDisable(null);
    setBusyId(user.id);
    try {
      await toggleUser(user.id);
      setData({ ...data, items: data.items.map((u) => (u.id === user.id ? { ...u, isDisabled: !u.isDisabled } : u)) });
      toast.success(user.isDisabled ? `حساب ${user.firstName} رجع يشتغل` : `حساب ${user.firstName} اتوقف`);
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusyId(null);
    }
  }

  async function unlock(user) {
    setBusyId(user.id);
    try {
      await unlockUser(user.id);
      toast.success(`${user.firstName} يقدر يسجّل دخول تاني دلوقتي ✓`);
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusyId(null);
    }
  }

  const hasFilters = debouncedSearch || role || status;

  return (
    <>
      <PageHeader title="المستخدمين" subtitle="العملاء وفريق العمل. حسابات الأدمن مش بتظهر هنا.">
        {can(P.usersAdd) && (
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <Icon name="plus" size={18} />
            موظف جديد
          </button>
        )}
      </PageHeader>

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="الاسم أو الإيميل…" label="البحث في المستخدمين" />
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="الدور">
          <option value="">كل الأدوار</option>
          <option value={CUSTOMER_ROLE}>عميل</option>
          {roles.data
            ?.filter((r) => r.name !== ADMIN_ROLE)
            .map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="الحالة">
          <option value="">أي حالة</option>
          <option value="active">شغّال</option>
          <option value="disabled">موقوف</option>
        </select>
      </div>

      {isLoading && !data && <Loading text="بنجيب المستخدمين…" />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data?.items.length === 0 && (
        <div className="table-wrap">
          <EmptyState icon="users" title={hasFilters ? "مفيش حد بالفلاتر دي" : "لسه مفيش مستخدمين"} />
        </div>
      )}

      {data?.items.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الدور</th>
                  <th>الحساب شغّال</th>
                  <th>
                    <span className="sr-only">إجراءات</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((user) => {
                  const isCustomer = user.roles.includes(CUSTOMER_ROLE);
                  return (
                    <tr key={user.id} className={user.isDisabled ? "is-off" : undefined}>
                      <td>
                        <div className="cell-main">
                          <span className="avatar" aria-hidden="true">
                            {initials(user.firstName, user.lastName)}
                          </span>
                          <div>
                            <strong>
                              {user.firstName} {user.lastName}
                            </strong>
                            <span className="muted small mono">{user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="role-chips">
                          {user.roles.map((r) => (
                            <Badge key={r} tone={r === CUSTOMER_ROLE ? "muted" : "info"}>
                              {r === CUSTOMER_ROLE ? "عميل" : r}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td>
                        <Switch
                          checked={!user.isDisabled}
                          disabled={!can(P.usersDisable) || busyId === user.id}
                          label={`حساب ${user.firstName} شغّال`}
                          onChange={() => (user.isDisabled ? toggle(user) : setToDisable(user))}
                        />
                      </td>
                      <td>
                        <div className="row-actions">
                          {can(P.usersUnlock) && (
                            <button
                              type="button"
                              className="icon-btn"
                              title="فك القفل (لو اتقفل بعد محاولات دخول غلط)"
                              aria-label={`فك قفل حساب ${user.firstName}`}
                              disabled={busyId === user.id}
                              onClick={() => unlock(user)}
                            >
                              <Icon name="unlock" size={18} />
                            </button>
                          )}
                          {can(P.usersUpdate) && (
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`تعديل ${user.firstName}`}
                              title={isCustomer ? "تعديل العملاء مش متاح لسه (شوف الملاحظة تحت)" : "تعديل"}
                              disabled={isCustomer || user.isDisabled}
                              onClick={() => setEditing(user)}
                            >
                              <Icon name="edit" size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data} onPageChange={setPageNumber} />
        </>
      )}

      <p className="callout is-info" style={{ marginTop: 16 }}>
        <Icon name="alert" size={18} />
        تعديل العملاء مقفول: الباك إند بيستبدل كل أدوار المستخدم باللي بتبعته، ومش بيسمح بدور "Customer"، فالعميل كان هيتحول لموظف.
      </p>

      {editing && (
        <UserModal
          user={editing.id ? editing : null}
          roles={roles.data ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={!!toDisable}
        title={`توقف حساب ${toDisable?.firstName}؟`}
        text="مش هيقدر يسجّل دخول لحد ما تشغّله تاني. بياناته وطلباته هتفضل زي ما هي."
        confirmLabel="أيوه، وقّفه"
        danger
        onConfirm={() => toggle(toDisable)}
        onClose={() => setToDisable(null)}
      />
    </>
  );
}

// Create (with password) or edit (without) a staff member. Roles = checkboxes.
function UserModal({ user, roles, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    email: user?.email ?? "",
    password: "",
    roles: user?.roles ?? [],
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleRole = (name) =>
    setForm((f) => ({ ...f, roles: f.roles.includes(name) ? f.roles.filter((r) => r !== name) : [...f.roles, name] }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.roles.length === 0) return setError({ message: "اختار دور واحد على الأقل." });
    if (!user && !isStrongPassword(form.password)) return setError({ message: "كلمة السر لسه مش مستوفية الشروط." });

    setBusy(true);
    setError(null);
    const body = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), roles: form.roles };
    try {
      if (user) await updateUser(user.id, body);
      else await createUser({ ...body, password: form.password });
      toast.success(user ? "البيانات اتحفظت ✓" : `حساب ${body.firstName} اتعمل ويقدر يسجّل دخول على طول ✓`);
      onSaved();
    } catch (err) {
      setError(err.fieldErrors ? err : { message: message(err) });
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      title={user ? `تعديل ${user.firstName}` : "موظف جديد"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            إلغاء
          </button>
          <button type="submit" form="user-form" className="btn btn-primary" disabled={busy}>
            {busy ? "بنحفظ…" : user ? "حفظ" : "إنشاء الحساب"}
          </button>
        </>
      }
    >
      <form id="user-form" className="form-grid" onSubmit={handleSubmit}>
        <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>
        <Field label="الاسم الأول" required minLength={3} maxLength={100} value={form.firstName} onChange={set("firstName")} error={fieldError(error, "FirstName")} />
        <Field label="اسم العيلة" required minLength={3} maxLength={100} value={form.lastName} onChange={set("lastName")} error={fieldError(error, "LastName")} />
        <Field label="الإيميل" className="span-2" type="email" dir="ltr" required value={form.email} onChange={set("email")} error={fieldError(error, "Email")} />

        {!user && (
          <div className="span-2 form-stack" style={{ gap: 8 }}>
            <Field label="كلمة السر" type="password" dir="ltr" autoComplete="new-password" required value={form.password} onChange={set("password")} error={fieldError(error, "Password")} />
            <ul className="password-rules" aria-label="شروط كلمة السر">
              {PASSWORD_RULES.map((rule) => (
                <li key={rule.label} data-ok={rule.test(form.password)}>
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        <fieldset className="span-2" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, fontSize: "0.92rem", marginBottom: 6 }}>الدور</legend>
          {roles.length === 0 ? (
            <p className="muted small">مفيش أدوار متاحة. اعمل دور الأول من صفحة "الأدوار والصلاحيات".</p>
          ) : (
            <div className="role-chips">
              {roles.map((r) => (
                <label key={r.id} className="check-row chip" style={{ minHeight: 40 }}>
                  <input type="checkbox" checked={form.roles.includes(r.name)} onChange={() => toggleRole(r.name)} />
                  {r.name}
                </label>
              ))}
            </div>
          )}
          {fieldError(error, "Roles") && <p className="field-error">{fieldError(error, "Roles")}</p>}
        </fieldset>
      </form>
    </Modal>
  );
}
