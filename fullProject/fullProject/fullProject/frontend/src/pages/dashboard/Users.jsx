import { useState, useEffect } from 'react';
import {
  Users,
  Trash2,
  Shield,
  Mail,
  Calendar,
  Search,
  UserCheck,
  UserX,
  Crown,
  Wrench,
  RefreshCw,
  AlertTriangle,
  X,
  ChevronDown,
  UserPlus,
  Pencil,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import {
  getAllUsers,
  deleteUser,
  updateUserRole,
  createUser,
  updateUser,
} from '../../api/userApi';
import { useAuth } from '../../context/AuthContext';

// NOTE: RegisterRequest only accepts: firstName, lastName, email, password
// Role is set separately via PUT /users/{id}/role after creation

/* ════════════════════════════════
   TOAST
════════════════════════════════ */
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-medium transition-all duration-300 ${
        toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-teal-500 text-white'
      }`}
    >
      {toast.type === 'error' ? <X className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
      {toast.msg}
    </div>
  );
}

/* ════════════════════════════════
   CONFIRM MODAL
════════════════════════════════ */
function ConfirmModal({ open, title, message, confirmLabel, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
        <button onClick={onCancel} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <h3 className="font-bold text-slate-800 text-lg">{title}</h3>
        </div>
        <p className="text-slate-500 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl font-medium text-sm text-white bg-red-500 hover:bg-red-600 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════
   USER FORM MODAL  (Create / Edit)
════════════════════════════════ */
const EMPTY_USER_FORM = { firstName: '', lastName: '', email: '', password: '', role: 'TECHNICIAN' };

function UserFormField({ id, label, type = 'text', field, value, error, placeholder, icon: Icon, extra, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(field, e.target.value)}
          placeholder={placeholder}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} ${extra ? 'pr-10' : 'pr-4'} py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
            error
              ? 'border-red-300 focus:ring-red-200 bg-red-50'
              : 'border-slate-200 focus:ring-teal-500/20 focus:border-teal-500 bg-white'
          }`}
        />
        {extra}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function UserFormModal({ open, onClose, onSave, editUser }) {
  const isEdit = !!editUser;

  const [form, setForm] = useState(EMPTY_USER_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (!open) return;

    setForm(
      editUser
        ? {
            firstName: editUser.firstName || '',
            lastName: editUser.lastName || '',
            email: editUser.email || '',
            password: '',
            role: editUser.role || 'TECHNICIAN',
          }
        : EMPTY_USER_FORM
    );
    setErrors({});
    setShowPass(false);
  }, [open, editUser?.id]);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!isEdit && !form.password.trim()) e.password = 'Password is required';
    if (!isEdit && form.password.length < 6) e.password = 'Minimum 6 characters';
    return e;
  };

  const handleChange = (field, value) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const payload = { ...form };
      if (isEdit && !payload.password) delete payload.password;
      await onSave(payload);
      onClose();
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center gap-3 p-6 border-b border-slate-100">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isEdit
                ? 'bg-gradient-to-br from-violet-500 to-purple-600'
                : 'bg-gradient-to-br from-teal-400 to-cyan-500'
            }`}
          >
            {isEdit ? <Pencil className="w-5 h-5 text-white" /> : <UserPlus className="w-5 h-5 text-white" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {isEdit ? 'Edit User' : 'Create New User'}
            </h2>
            <p className="text-sm text-slate-400">
              {isEdit ? `Editing ${editUser.firstName} ${editUser.lastName}` : 'Fill in the details below'}
            </p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errors.general && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {errors.general}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <UserFormField
              id="firstName"
              label="First Name"
              field="firstName"
              value={form.firstName}
              error={errors.firstName}
              placeholder="John"
              onChange={handleChange}
            />
            <UserFormField
              id="lastName"
              label="Last Name"
              field="lastName"
              value={form.lastName}
              error={errors.lastName}
              placeholder="Doe"
              onChange={handleChange}
            />
          </div>

          <UserFormField
            id="email"
            label="Email Address"
            type="email"
            field="email"
            value={form.email}
            error={errors.email}
            placeholder="john@example.com"
            icon={Mail}
            onChange={handleChange}
          />

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Password{isEdit && <span className="text-slate-400 font-normal ml-1">(leave blank to keep)</span>}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder={isEdit ? '••••••••' : 'Min. 6 characters'}
                autoComplete="new-password"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? 'border-red-300 focus:ring-red-200 bg-red-50'
                    : 'border-slate-200 focus:ring-teal-500/20 focus:border-teal-500 bg-white'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm text-white transition-colors disabled:opacity-60 ${
                isEdit
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700'
                  : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600'
              }`}
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : isEdit ? (
                <Pencil className="w-4 h-4" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ════════════════════════════════
   ROLE BADGE
════════════════════════════════ */
function RoleBadge({ role }) {
  if (role === 'ADMIN')
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 border border-violet-200">
        <Crown className="w-3 h-3" /> Admin
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-700 border border-teal-200">
      <Wrench className="w-3 h-3" /> Technician
    </span>
  );
}

/* ════════════════════════════════
   AVATAR
════════════════════════════════ */
function Avatar({ name, role }) {
  const g = role === 'ADMIN' ? 'from-violet-500 to-purple-600' : 'from-teal-400 to-cyan-500';
  return (
    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${g} flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm`}>
      {name?.charAt(0)?.toUpperCase() || '?'}
    </div>
  );
}

/* ════════════════════════════════
   STAT CARD
════════════════════════════════ */
function StatCard({ icon: Icon, label, value, color }) {
  const c = {
    teal: 'from-teal-500 to-cyan-500',
    violet: 'from-violet-500 to-purple-500',
    slate: 'from-slate-500 to-slate-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c[color]} flex items-center justify-center shadow-lg shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

/* ════════════════════════════════
   MAIN PAGE
════════════════════════════════ */
export default function UsersPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ open: false });

  // Create / Edit modal
  const [formModal, setFormModal] = useState({ open: false, editUser: null });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Fetch ── */
  const fetchUsers = () => {
    setLoading(true);
    setError('');
    getAllUsers()
      .then((res) => setUsers(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  /* ── Create ── */
  const handleCreate = async (payload) => {
    await createUser({
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      password: payload.password,
    });

    const fresh = await getAllUsers();
    setUsers(fresh.data || []);
    showToast(`User "${payload.firstName}" created successfully!`);
  };

  /* ── Update ── */
  const handleUpdate = async (payload) => {
    const { editUser } = formModal;
    const { role, ...userData } = payload;
    await updateUser(editUser.id, userData);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editUser.id
          ? {
              ...u,
              firstName: payload.firstName,
              lastName: payload.lastName,
              email: payload.email,
            }
          : u
      )
    );
    showToast(`User "${payload.firstName}" updated successfully!`);
  };

  const handleFormSave = async (payload) => {
    if (formModal.editUser) {
      await handleUpdate(payload);
    } else {
      await handleCreate(payload);
    }
  };

  /* ── Delete ── */
  const confirmDelete = (u) => {
    setConfirmModal({
      open: true,
      title: 'Delete User',
      message: `Are you sure you want to delete "${u.firstName} ${u.lastName}"? This action cannot be undone.`,
      confirmLabel: 'Yes, Delete',
      onConfirm: () => handleDelete(u.id, u.firstName),
    });
  };

  const handleDelete = async (id, name) => {
    setConfirmModal({ open: false });
    setDeletingId(id);
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast(`"${name}" deleted successfully.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  /* ── Role Change ── */
  const handleRoleChange = async (u, newRole) => {
    if (u.role === newRole) return;
    setUpdatingId(u.id);
    try {
      await updateUserRole(u.id, newRole);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: newRole } : x)));
      showToast(`${u.firstName}'s role updated to ${newRole}.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  /* ── Filter ── */
  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      u.firstName?.toLowerCase().includes(q) ||
      u.lastName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q);
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const admins = users.filter((u) => u.role === 'ADMIN').length;
  const techs = users.filter((u) => u.role === 'TECHNICIAN').length;

  return (
    <div className="relative">
      <Toast toast={toast} />

      <ConfirmModal
        open={confirmModal.open}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal({ open: false })}
      />

      <UserFormModal
        open={formModal.open}
        editUser={formModal.editUser}
        onClose={() => setFormModal({ open: false, editUser: null })}
        onSave={handleFormSave}
      />

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-teal-600 text-sm font-medium mb-1">
            <Shield className="w-4 h-4" />
            {isAdmin ? 'Admin Panel' : 'Team Directory'}
          </div>
          <h1 className="text-3xl font-bold text-slate-800">{isAdmin ? 'Manage Users' : 'All Users'}</h1>
          <p className="text-slate-500 mt-1">
            {isAdmin
              ? 'Create, edit, and manage registered users'
              : 'View registered users (read-only access)'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchUsers}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {isAdmin && (
            <button
              onClick={() => setFormModal({ open: true, editUser: null })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white text-sm font-semibold shadow-lg shadow-teal-200 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              Add User
            </button>
          )}
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Users} label="Total Users" value={users.length} color="slate" />
        <StatCard icon={Crown} label="Admins" value={admins} color="violet" />
        <StatCard icon={Wrench} label="Technicians" value={techs} color="teal" />
      </div>

      {/* ── Search & Filter ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 text-sm text-slate-700 font-medium"
        >
          <option value="ALL">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="TECHNICIAN">Technician</option>
        </select>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-3">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading users...</p>
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-5 rounded-2xl bg-red-50 border border-red-100 text-red-600">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-semibold">Failed to load users</p>
            <p className="text-sm mt-0.5">{error}</p>
          </div>
          <button onClick={fetchUsers} className="ml-auto text-sm underline underline-offset-2 hover:no-underline">
            Retry
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Email</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                  {isAdmin && (
                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-400">
                        <UserX className="w-10 h-10" />
                        <p className="font-medium">No users found</p>
                        <p className="text-sm">Try adjusting your search or filter</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    const isProcessing = deletingId === u.id || updatingId === u.id;
                    return (
                      <tr
                        key={u.id}
                        className={`hover:bg-slate-50/60 transition-colors ${isProcessing ? 'opacity-60' : ''}`}
                      >
                        {/* User */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={u.firstName} role={u.role} />
                            <div>
                              <p className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                                {u.firstName} {u.lastName}
                                {isSelf && (
                                  <span className="text-xs text-teal-600 font-medium bg-teal-50 px-1.5 py-0.5 rounded-full border border-teal-100">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-400">#{u.id}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4 hidden md:table-cell">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                            <span className="truncate max-w-[200px]">{u.email}</span>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <RoleBadge role={u.role} />
                        </td>

                        {/* Joined */}
                        <td className="px-6 py-4 hidden lg:table-cell">
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Calendar className="w-4 h-4 text-slate-300" />
                            {u.createdDate
                              ? new Date(u.createdDate).toLocaleDateString('en-US', {
                                  year: 'numeric', month: 'short', day: 'numeric',
                                })
                              : '—'}
                          </div>
                        </td>

                        {/* Actions — Admin only */}
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {!isSelf && (
                                <>
                                  {/* Edit */}
                                  <button
                                    onClick={() => setFormModal({ open: true, editUser: u })}
                                    disabled={isProcessing}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-violet-600 hover:bg-violet-50 border border-violet-100 transition-colors disabled:opacity-50"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    Edit
                                  </button>

                                  {/* Role Dropdown */}
                                  <div className="relative group">
                                    <button
                                      disabled={isProcessing}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teal-600 hover:bg-teal-50 border border-teal-100 transition-colors disabled:opacity-50"
                                    >
                                      <Shield className="w-3.5 h-3.5" />
                                      Role
                                      <ChevronDown className="w-3 h-3" />
                                    </button>
                                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl border border-slate-100 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-10">
                                      {['ADMIN', 'TECHNICIAN'].map((role) => (
                                        <button
                                          key={role}
                                          onClick={() => handleRoleChange(u, role)}
                                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl ${
                                            u.role === role
                                              ? 'bg-teal-50 text-teal-700 font-semibold'
                                              : 'text-slate-600 hover:bg-slate-50'
                                          }`}
                                        >
                                          {role === 'ADMIN' ? '' : '🔧 Technician'}
                                          {u.role === role && ' ✓'}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Delete */}
                                  <button
                                    onClick={() => confirmDelete(u)}
                                    disabled={isProcessing}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 border border-red-100 transition-colors disabled:opacity-50"
                                  >
                                    {deletingId === u.id ? (
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="w-3.5 h-3.5" />
                                    )}
                                    {deletingId === u.id ? 'Deleting...' : 'Delete'}
                                  </button>
                                </>
                              )}

                              {isSelf && (
                                <span className="text-xs text-slate-400 italic px-2">Current account</span>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
            <span>
              Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of{' '}
              <span className="font-semibold text-slate-700">{users.length}</span> users
            </span>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="flex items-center gap-1 text-teal-600 hover:text-teal-700 font-medium"
              >
                <X className="w-3.5 h-3.5" />
                Clear search
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
