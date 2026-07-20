import { useState, useEffect } from 'react';
import {
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Filter,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllRepairs } from '../../api/repairApi';
import {
  getAllPayments,
  createPayment,
  updatePayment,
  deletePayment,
} from '../../api/paymentApi';

const PAYMENT_METHODS = [
  'EVC_PLUS',
  'ZAAD',
  'SAHAL',
  'EDAHAB',
  'PREMIER_BANK',
  'IBS_BANK',
];

const PAYMENT_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'REFUND_PENDING',
  'REFUNDED',
  'REFUND_REJECTED',
];

const emptyForm = {
  amount: '',
  paymentDate: '',
  paymentMethod: 'EVC_PLUS',
  paymentStatus: 'PENDING',
  repairId: '',
};

function formatLabel(value) {
  return value?.replace(/_/g, ' ') || '—';
}

function methodBadgeClass(method) {
  const map = {
    EVC_PLUS: 'bg-green-100 text-green-700',
    ZAAD: 'bg-blue-100 text-blue-700',
    SAHAL: 'bg-cyan-100 text-cyan-700',
    EDAHAB: 'bg-orange-100 text-orange-700',
    PREMIER_BANK: 'bg-violet-100 text-violet-700',
    IBS_BANK: 'bg-indigo-100 text-indigo-700',
  };
  return map[method] || 'bg-slate-100 text-slate-600';
}

function statusBadgeClass(status) {
  const map = {
    PENDING: 'bg-amber-100 text-amber-700',
    APPROVED: 'bg-blue-100 text-blue-700',
    REJECTED: 'bg-red-100 text-red-700',
    REFUND_PENDING: 'bg-orange-100 text-orange-700',
    REFUNDED: 'bg-slate-100 text-slate-600',
    REFUND_REJECTED: 'bg-red-100 text-red-700',
    PAID: 'bg-emerald-100 text-emerald-700',
  };
  return map[status] || 'bg-slate-100 text-slate-600';
}

function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString();
}

function formatAmount(amount) {
  if (amount == null) return '—';
  return `$${Number(amount).toFixed(2)}`;
}

function repairLabel(repair) {
  if (!repair) return '—';
  const desc = repair.issueDescription?.slice(0, 40);
  return `#${repair.id}${desc ? ` — ${desc}` : ''}`;
}

function getRepairEstimatedCost(repairs, repairId) {
  if (!repairId) return '';
  const repair = repairs.find((r) => r.id === Number(repairId));
  return repair?.estimatedCost?.toString() || '';
}

export default function PaymentsPage() {
  const { isAdmin } = useAuth();
  const [payments, setPayments] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([getAllPayments(), getAllRepairs()])
      .then(([paymentsRes, repairsRes]) => {
        setPayments(paymentsRes.data || []);
        setRepairs(repairsRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const repairsWithPayment = new Set(payments.map((p) => p.repair?.id));
  const availableRepairs = repairs.filter(
    (r) => !repairsWithPayment.has(r.id) || editingPayment?.repair?.id === r.id
  );

  const canCreate = isAdmin && availableRepairs.length > 0;

  const openCreateModal = () => {
    const firstRepairId = availableRepairs[0]?.id?.toString() || '';
    setEditingPayment(null);
    setForm({
      ...emptyForm,
      paymentDate: new Date().toISOString().slice(0, 10),
      repairId: firstRepairId,
      amount: getRepairEstimatedCost(repairs, firstRepairId),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (payment) => {
    setEditingPayment(payment);
    setForm({
      amount: payment.amount?.toString() || '',
      paymentDate: payment.paymentDate || '',
      paymentMethod: payment.paymentMethod || 'EVC_PLUS',
      paymentStatus: payment.paymentStatus || 'PENDING',
      repairId: payment.repair?.id?.toString() || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPayment(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'repairId' && !editingPayment) {
        next.amount = getRepairEstimatedCost(repairs, value);
      }
      return next;
    });
  };

  const buildPayload = () => ({
    amount: Number(form.amount),
    paymentDate: form.paymentDate,
    paymentMethod: form.paymentMethod,
    paymentStatus: form.paymentStatus,
    repair: { id: Number(form.repairId) },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      setFormError('Amount must be greater than 0');
      return;
    }
    if (!form.paymentDate) {
      setFormError('Payment date is required');
      return;
    }
    if (!form.repairId) {
      setFormError('Repair is required');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingPayment) {
        const res = await updatePayment(editingPayment.id, payload);
        setPayments(payments.map((p) => (p.id === editingPayment.id ? res.data : p)));
      } else {
        const res = await createPayment(payload);
        setPayments([...payments, res.data]);
      }
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(`Are you sure you want to delete payment #${id}?`)) return;
    setDeletingId(id);
    try {
      await deletePayment(id);
      setPayments(payments.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = payments.filter((p) => {
    const query = search.toLowerCase();
    const matchesSearch =
      p.id?.toString().includes(query) ||
      p.repair?.id?.toString().includes(query) ||
      p.repair?.issueDescription?.toLowerCase().includes(query) ||
      formatLabel(p.paymentMethod).toLowerCase().includes(query) ||
      formatLabel(p.paymentStatus).toLowerCase().includes(query) ||
      p.amount?.toString().includes(query);
    const matchesStatus = !statusFilter || p.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-teal-600 text-sm font-medium mb-1">
            <CreditCard className="w-4 h-4" />
            Payment Management
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Payments</h1>
          <p className="text-slate-500 mt-1">Manage repair payments and billing</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search payments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full sm:w-56"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-11 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 appearance-none w-full sm:w-44"
            >
              <option value="">All Statuses</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatLabel(status)}
                </option>
              ))}
            </select>
          </div>
          {isAdmin && (
            <button
              onClick={openCreateModal}
              disabled={!canCreate}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              Add Payment
            </button>
          )}
        </div>
      </div>

      {isAdmin && repairs.length === 0 && !loading && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm">
          Create at least one repair before recording payments.
        </div>
      )}

      {isAdmin && repairs.length > 0 && availableRepairs.length === 0 && !loading && !modalOpen && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm">
          All repairs already have a payment linked. Edit an existing payment or create a new repair first.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600">{error}</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Repair
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Amount
                  </th>
                  {isAdmin && (
                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 6 : 5}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      No payments found
                    </td>
                  </tr>
                ) : (
                  filtered.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">#{payment.id}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {formatDate(payment.paymentDate)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 max-w-xs">
                          <Wrench className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="truncate" title={repairLabel(payment.repair)}>
                            {repairLabel(payment.repair)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${methodBadgeClass(payment.paymentMethod)}`}
                        >
                          {formatLabel(payment.paymentMethod)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadgeClass(payment.paymentStatus)}`}
                        >
                          {formatLabel(payment.paymentStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-700">
                        {formatAmount(payment.amount)}
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(payment)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teal-600 hover:bg-teal-50 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(payment.id)}
                              disabled={deletingId === payment.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                              {deletingId === payment.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-sm text-slate-500">
            Showing {filtered.length} of {payments.length} payments
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingPayment ? 'Edit Payment' : 'Add Payment'}
              </h2>
              <button
                onClick={closeModal}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="repairId" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Repair <span className="text-red-500">*</span>
                </label>
                <select
                  id="repairId"
                  value={form.repairId}
                  onChange={handleChange('repairId')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                >
                  <option value="">Select repair</option>
                  {availableRepairs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {repairLabel(r)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Amount ($) <span className="text-red-500">*</span>
                  {!editingPayment && (
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      (from repair estimated cost)
                    </span>
                  )}
                </label>
                <input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange('amount')}
                  placeholder="0.00"
                  readOnly={!editingPayment}
                  className={`w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 ${
                    !editingPayment ? 'bg-slate-50 cursor-not-allowed' : ''
                  }`}
                  autoFocus={!!editingPayment}
                />
              </div>

              <div>
                <label htmlFor="paymentDate" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Payment Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="paymentDate"
                  type="date"
                  value={form.paymentDate}
                  onChange={handleChange('paymentDate')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
              </div>

              <div>
                <label htmlFor="paymentMethod" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <select
                  id="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange('paymentMethod')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {formatLabel(method)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="paymentStatus" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Payment Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="paymentStatus"
                  value={form.paymentStatus}
                  onChange={handleChange('paymentStatus')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                >
                  {PAYMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingPayment ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
