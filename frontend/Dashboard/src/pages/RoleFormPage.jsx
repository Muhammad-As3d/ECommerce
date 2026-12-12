// /roles/new → create a role, /roles/:id → see / edit its permissions
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ADMIN_ROLE, ENFORCED_PERMISSIONS, groupPermissions, permissionLabel } from "../auth/access";
import { createRole, getAllPermissions, getRole, updateRole } from "../api/usersApi";
import { useApi } from "../hooks/useApi";
import { formatNumber } from "../utils/format";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { Badge, ErrorMessage, Field, FormError, Loading, PageHeader } from "../components/ui";

const ROLE_ERRORS = {
  "Role.DuplicatedRole": "فيه دور بنفس الاسم ده.",
  "Role.InvalidPermissions": "فيه صلاحية مش معروفة للسيرفر.",
  "Role.AdminRoleCannotBeModified": "دور الأدمن مينفعش يتعدل.",
  "Role.DefaultRoleCannotBeModified": "الدور الافتراضي (Customer) مينفعش يتعدل.",
};

export default function RoleFormPage() {
  const { roleId } = useParams();
  const all = useApi(getAllPermissions, []);
  const role = useApi(() => (roleId ? getRole(roleId) : Promise.resolve(null)), [roleId]);

  if (all.isLoading || role.isLoading) return <Loading />;
  if (all.error || role.error) return <ErrorMessage error={all.error ?? role.error} />;
  return <RoleForm key={roleId ?? "new"} role={role.data} allPermissions={all.data} />;
}

function RoleForm({ role, allPermissions }) {
  const navigate = useNavigate();
  const toast = useToast();
  const isNew = !role;
  const readOnly = role?.name === ADMIN_ROLE;

  const [name, setName] = useState(role?.name ?? "");
  const [selected, setSelected] = useState(() => new Set(role?.permissions ?? []));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const groups = groupPermissions(allPermissions);

  function toggle(permission) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(permission)) next.delete(permission);
      else next.add(permission);
      return next;
    });
  }

  // "اختار الكل" for one group: if all are on → turn them off, otherwise turn them all on
  function toggleGroup(items) {
    setSelected((current) => {
      const next = new Set(current);
      const allOn = items.every((p) => next.has(p));
      items.forEach((p) => (allOn ? next.delete(p) : next.add(p)));
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (selected.size === 0) return setError({ message: "اختار صلاحية واحدة على الأقل." });
    setBusy(true);
    setError(null);
    // keep the server's order so the diff on the backend is clean
    const body = { name: name.trim(), permissions: allPermissions.filter((p) => selected.has(p)) };
    try {
      if (isNew) await createRole(body);
      else await updateRole(role.id, body);
      toast.success(isNew ? `دور "${body.name}" اتعمل ✓` : "الصلاحيات اتحفظت ✓");
      navigate("/roles");
    } catch (err) {
      setError(err.fieldErrors ? err : { message: ROLE_ERRORS[err.code] ?? err.message });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Link to="/roles" className="back-link">
        <Icon name="chevron" size={18} />
        الأدوار
      </Link>
      <PageHeader
        title={isNew ? "دور جديد" : role.name}
        subtitle={readOnly ? "دور الأدمن معاه كل الصلاحيات تلقائيًا ومينفعش يتعدل." : `${formatNumber(selected.size)} صلاحية متختارة`}
      >
        {!readOnly && (
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? "بنحفظ…" : isNew ? "إنشاء الدور" : "حفظ"}
          </button>
        )}
      </PageHeader>

      <div className="stack">
        <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>

        <section className="card" style={{ maxWidth: 480 }}>
          <Field
            label="اسم الدور"
            required
            minLength={3}
            maxLength={50}
            disabled={readOnly}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلًا: مسؤول المخزن"
            hint="بالإنجليزي أفضل، لأنه بيتكتب جوه التوكن."
            error={error?.fieldErrors?.Name?.join(" ")}
          />
        </section>

        <p className="callout">
          <Icon name="alert" size={18} />
          الصلاحيات اللي عليها علامة "شغّالة" بس هي اللي الباك إند بيتحقق منها دلوقتي (المستخدمين + إضافة منتج وصوره). باقي شاشات
          الأدمن لسه محتاجة دور Admin نفسه.
        </p>

        <div className="perm-groups">
          {groups.map((group) => {
            const onCount = group.items.filter((p) => selected.has(p)).length;
            const allOn = onCount === group.items.length;
            return (
              <section key={group.key} className="perm-group">
                <header>
                  <strong>
                    {group.label} <span className="muted small">({formatNumber(onCount)}/{formatNumber(group.items.length)})</span>
                  </strong>
                  {!readOnly && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleGroup(group.items)}>
                      {allOn ? "شيل الكل" : "اختار الكل"}
                    </button>
                  )}
                </header>
                <ul>
                  {group.items.map((permission) => (
                    <li key={permission}>
                      <label>
                        <input type="checkbox" disabled={readOnly} checked={readOnly || selected.has(permission)} onChange={() => toggle(permission)} />
                        <span>{permissionLabel(permission)}</span>
                        {ENFORCED_PERMISSIONS.has(permission) && <Badge tone="good">شغّالة</Badge>}
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </form>
  );
}
