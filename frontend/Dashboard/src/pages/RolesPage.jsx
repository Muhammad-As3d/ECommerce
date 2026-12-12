import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ADMIN_ROLE } from "../auth/access";
import { getRoles, toggleRole } from "../api/usersApi";
import { useApi } from "../hooks/useApi";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { Badge, ConfirmDialog, EmptyState, ErrorMessage, Loading, PageHeader, Switch } from "../components/ui";

// A role = a name + a list of permissions. Give a role to a staff member from the users page.
export default function RolesPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const { data, error, isLoading, reload, setData } = useApi(() => getRoles(true), []);
  const [toDisable, setToDisable] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function toggle(role) {
    setToDisable(null);
    setBusyId(role.id);
    try {
      await toggleRole(role.id);
      setData(data.map((r) => (r.id === role.id ? { ...r, isDeleted: !r.isDeleted } : r)));
      toast.success(role.isDeleted ? `دور "${role.name}" رجع يشتغل` : `دور "${role.name}" اتوقف`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="الأدوار والصلاحيات" subtitle="كل دور فيه مجموعة صلاحيات. ادّي الدور للموظف من صفحة المستخدمين.">
        <Link to="/roles/new" className="btn btn-primary">
          <Icon name="plus" size={18} />
          دور جديد
        </Link>
      </PageHeader>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data?.length === 0 && (
        <div className="table-wrap">
          <EmptyState icon="shield" title="مفيش أدوار" />
        </div>
      )}

      {data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>الدور</th>
                <th>الحالة</th>
                <th>شغّال</th>
                <th>
                  <span className="sr-only">فتح</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((role) => {
                const isAdmin = role.name === ADMIN_ROLE;
                return (
                  <tr key={role.id} className={role.isDeleted ? "clickable is-off" : "clickable"} onClick={() => navigate(`/roles/${role.id}`)}>
                    <td>
                      <div className="cell-main">
                        <span className="stat-icon" style={{ width: 40, height: 40 }}>
                          <Icon name={isAdmin ? "key" : "shield"} />
                        </span>
                        <div>
                          <strong>{role.name}</strong>
                          <span className="muted small">{isAdmin ? "كل الصلاحيات — مينفعش يتعدل" : "اضغط عشان تشوف أو تعدّل الصلاحيات"}</span>
                        </div>
                      </div>
                    </td>
                    <td>{role.isDeleted ? <Badge tone="muted">موقوف</Badge> : <Badge tone="good">شغّال</Badge>}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <Switch
                        checked={!role.isDeleted}
                        disabled={isAdmin || busyId === role.id}
                        label={`دور ${role.name} شغّال`}
                        onChange={() => (role.isDeleted ? toggle(role) : setToDisable(role))}
                      />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn" aria-label={`افتح دور ${role.name}`}>
                          <Icon name={isAdmin ? "eye" : "edit"} size={18} />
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

      <ConfirmDialog
        open={!!toDisable}
        title={`توقف دور "${toDisable?.name}"؟`}
        text="مش هينفع تدّيه لموظفين جداد. الموظفين اللي معاهم الدور ده بالفعل لازم تراجعهم."
        confirmLabel="أيوه، وقّفه"
        danger
        onConfirm={() => toggle(toDisable)}
        onClose={() => setToDisable(null)}
      />
    </>
  );
}
