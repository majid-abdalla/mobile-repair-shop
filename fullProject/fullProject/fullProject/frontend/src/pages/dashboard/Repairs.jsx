import { useState, useEffect } from 'react';
import {
  Wrench,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Filter,
  User,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllCustomers } from '../../api/customerApi';
import { getAllModels } from '../../api/deviceModelApi';
import { getAllUsers } from '../../api/userApi';
import {
  getAllRepairs,
  createRepair,
  updateRepair,
  deleteRepair,
} from '../../api/repairApi';

const REPAIR_STATUSES = [
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'DELIVERED',
  'CANCELLED',
];

const emptyForm = {
  issueDescription: '',
  repairStatus: 'PENDING',
  receivedDate: '',
  expectedDate: '',
  completedDate: '',
  estimatedCost: '',
  customerId: '',
  deviceModelId: '',
  technicianId: '',
};

function formatStatus(status) {
  return status?.replace(/_/g, ' ') || '—';
}

function statusBadgeClass(status) {
  const map = {
    PENDING: 'bg-amber-100 text-amber-700',
    IN_PROGRESS: 'bg-blue-100 text-blue-700',
    COMPLETED: 'bg-emerald-100 text-emerald-700',
    DELIVERED: 'bg-teal-100 text-teal-700',
    CANCELLED: 'bg-red-100 text-red-700',
  };
  return map[status] || 'bg-slate-100 text-slate-600';
}

function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString();
}

function formatCost(cost) {
  if (cost == null) return '—';
  return `$${Number(cost).toFixed(2)}`;
}

export default function RepairsPage() {
  const { isAdmin, isTechnician } = useAuth();
  const [repairs, setRepairs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [models, setModels] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [editingRepair, setEditingRepair] = useState(null);
  const [statusRepair, setStatusRepair] = useState(null);
  const [statusValue, setStatusValue] = useState('PENDING');
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusError, setStatusError] = useState('');

  const fetchData = () => {
    setLoading(true);
    const requests = [getAllRepairs()];
    if (isAdmin) {
      requests.push(getAllCustomers(), getAllModels(), getAllUsers());
    }

    Promise.all(requests)
      .then((results) => {
        const [repairsRes, customersRes, modelsRes, usersRes] = results;
        setRepairs(repairsRes.data || []);
        setCustomers(customersRes?.data || []);
        setModels(modelsRes?.data || []);
        setTechnicians(usersRes?.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [isAdmin]);

  const canCreate = isAdmin && customers.length > 0 && models.length > 0 && technicians.length > 0;
  const showActions = isAdmin || isTechnician;

  const openCreateModal = () => {
    setEditingRepair(null);
    setForm({
      ...emptyForm,
      receivedDate: new Date().toISOString().slice(0, 10),
      customerId: customers[0]?.id?.toString() || '',
      deviceModelId: models[0]?.id?.toString() || '',
      technicianId: technicians[0]?.id?.toString() || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openStatusModal = (repair) => {
    setStatusRepair(repair);
    setStatusValue(repair.repairStatus || 'PENDING');
    setStatusError('');
    setStatusModalOpen(true);
  };

  const closeStatusModal = () => {
    setStatusModalOpen(false);
    setStatusRepair(null);
    setStatusValue('PENDING');
    setStatusError('');
  };

  const openEditModal = (repair) => {
    setEditingRepair(repair);
    setForm({
      issueDescription: repair.issueDescription || '',
      repairStatus: repair.repairStatus || 'PENDING',
      receivedDate: repair.receivedDate || '',
      expectedDate: repair.expectedDate || '',
      completedDate: repair.completedDate || '',
      estimatedCost: repair.estimatedCost?.toString() || '',
      customerId: repair.customer?.id?.toString() || '',
      deviceModelId: repair.deviceModel?.id?.toString() || '',
      technicianId: repair.technician?.id?.toString() || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRepair(null);
    setForm(emptyForm);
    setFormError('');
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const buildPayload = () => ({
    issueDescription: form.issueDescription.trim(),
    repairStatus: form.repairStatus,
    receivedDate: form.receivedDate,
    expectedDate: form.expectedDate || null,
    completedDate: form.completedDate || null,
    estimatedCost: Number(form.estimatedCost),
    customer: { id: Number(form.customerId) },
    deviceModel: { id: Number(form.deviceModelId) },
    technician: { id: Number(form.technicianId) },
  });

  const buildPayloadFromRepair = (repair, repairStatus) => ({
    issueDescription: repair.issueDescription,
    repairStatus,
    receivedDate: repair.receivedDate,
    expectedDate: repair.expectedDate || null,
    completedDate: repair.completedDate || null,
    estimatedCost: repair.estimatedCost,
    customer: { id: repair.customer.id },
    deviceModel: { id: repair.deviceModel.id },
    technician: { id: repair.technician.id },
  });

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusRepair) return;

    setStatusSubmitting(true);
    setStatusError('');
    try {
      const payload = buildPayloadFromRepair(statusRepair, statusValue);
      const res = await updateRepair(statusRepair.id, payload);
      setRepairs(repairs.map((r) => (r.id === statusRepair.id ? res.data : r)));
      closeStatusModal();
    } catch (err) {
      setStatusError(err.message);
    } finally {
      setStatusSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.issueDescription.trim()) {
      setFormError('Issue description is required');
      return;
    }
    if (!form.receivedDate) {
      setFormError('Received date is required');
      return;
    }
    if (!form.estimatedCost || Number(form.estimatedCost) <= 0) {
      setFormError('Estimated cost must be greater than 0');
      return;
    }
    if (!form.customerId || !form.deviceModelId || !form.technicianId) {
      setFormError('Customer, device model, and technician are required');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingRepair) {
        const res = await updateRepair(editingRepair.id, payload);
        setRepairs(repairs.map((r) => (r.id === editingRepair.id ? res.data : r)));
      } else {
        const res = await createRepair(payload);
        setRepairs([...repairs, res.data]);
      }
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, label) => {
    if (!confirm(`Are you sure you want to delete repair #${id} (${label})?`)) return;
    setDeletingId(id);
    try {
      await deleteRepair(id);
      setRepairs(repairs.filter((r) => r.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = repairs.filter((r) => {
    const query = search.toLowerCase();
    const matchesSearch =
      r.issueDescription?.toLowerCase().includes(query) ||
      r.customer?.fullName?.toLowerCase().includes(query) ||
      r.deviceModel?.modelName?.toLowerCase().includes(query) ||
      `${r.technician?.firstName} ${r.technician?.lastName}`.toLowerCase().includes(query) ||
      r.id?.toString().includes(query);
    const matchesStatus = !statusFilter || r.repairStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const technicianName = (user) =>
    user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '—';

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-teal-600 text-sm font-medium mb-1">
            <Wrench className="w-4 h-4" />
            Repair Management
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Repairs</h1>
          <p className="text-slate-500 mt-1">Track and manage phone repair requests</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search repairs..."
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
              {REPAIR_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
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
              New Repair
            </button>
          )}
        </div>
      </div>

      {isAdmin && !canCreate && !loading && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm">
          Add at least one customer, device model, and user before creating repairs.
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
                    Repair
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Device
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Technician
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Cost
                  </th>
                  {showActions && (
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
                      colSpan={showActions ? 7 : 6}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      No repairs found
                    </td>
                  </tr>
                ) : (
                  filtered.map((repair) => (
                    <tr key={repair.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">#{repair.id}</p>
                        <p className="text-sm text-slate-500 max-w-xs truncate" title={repair.issueDescription}>
                          {repair.issueDescription}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Received: {formatDate(repair.receivedDate)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <User className="w-4 h-4 text-slate-400 shrink-0" />
                          {repair.customer?.fullName || '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>
                            {repair.deviceModel?.brand?.brandName
                              ? `${repair.deviceModel.brand.brandName} `
                              : ''}
                            {repair.deviceModel?.modelName || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {technicianName(repair.technician)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadgeClass(repair.repairStatus)}`}
                        >
                          {formatStatus(repair.repairStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-700">
                        {formatCost(repair.estimatedCost)}
                      </td>
                      {showActions && (
                        <td className="px-6 py-4 text-right">
                          {isAdmin ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => openEditModal(repair)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teal-600 hover:bg-teal-50 transition-colors"
                              >
                                <Pencil className="w-4 h-4" />
                                Edit
                              </button>
                              <button
                                onClick={() =>
                                  handleDelete(repair.id, repair.issueDescription?.slice(0, 30))
                                }
                                disabled={deletingId === repair.id}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                              >
                                <Trash2 className="w-4 h-4" />
                                {deletingId === repair.id ? 'Deleting...' : 'Delete'}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => openStatusModal(repair)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teal-600 hover:bg-teal-50 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                              Update Status
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-sm text-slate-500">
            Showing {filtered.length} of {repairs.length} repairs
          </div>
        </div>
      )}

      {modalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingRepair ? 'Edit Repair' : 'New Repair'}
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
                <label htmlFor="issueDescription" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Issue Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="issueDescription"
                  value={form.issueDescription}
                  onChange={handleChange('issueDescription')}
                  placeholder="Describe the device issue..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 resize-none"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="customerId" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Customer <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="customerId"
                    value={form.customerId}
                    onChange={handleChange('customerId')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  >
                    <option value="">Select customer</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="deviceModelId" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Device Model <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="deviceModelId"
                    value={form.deviceModelId}
                    onChange={handleChange('deviceModelId')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  >
                    <option value="">Select device</option>
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.brand?.brandName ? `${m.brand.brandName} — ` : ''}
                        {m.modelName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="technicianId" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Technician <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="technicianId"
                    value={form.technicianId}
                    onChange={handleChange('technicianId')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  >
                    <option value="">Select technician</option>
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {technicianName(t)} ({t.role})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="repairStatus" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="repairStatus"
                    value={form.repairStatus}
                    onChange={handleChange('repairStatus')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  >
                    {REPAIR_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="receivedDate" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Received Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="receivedDate"
                    type="date"
                    value={form.receivedDate}
                    onChange={handleChange('receivedDate')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label htmlFor="expectedDate" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Expected Date
                  </label>
                  <input
                    id="expectedDate"
                    type="date"
                    value={form.expectedDate}
                    onChange={handleChange('expectedDate')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label htmlFor="completedDate" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Completed Date
                  </label>
                  <input
                    id="completedDate"
                    type="date"
                    value={form.completedDate}
                    onChange={handleChange('completedDate')}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="estimatedCost" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Estimated Cost ($) <span className="text-red-500">*</span>
                </label>
                <input
                  id="estimatedCost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.estimatedCost}
                  onChange={handleChange('estimatedCost')}
                  placeholder="0.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                />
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
                  {submitting ? 'Saving...' : editingRepair ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {statusModalOpen && statusRepair && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">Update Repair Status</h2>
              <button
                onClick={closeStatusModal}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleStatusSubmit} className="p-6 space-y-4">
              {statusError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                  {statusError}
                </div>
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2 text-sm">
                <p className="font-semibold text-slate-800">Repair #{statusRepair.id}</p>
                <p className="text-slate-600">{statusRepair.issueDescription}</p>
                <p className="text-slate-500">
                  Customer: {statusRepair.customer?.fullName || '—'}
                </p>
                <p className="text-slate-500">
                  Current status:{' '}
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadgeClass(statusRepair.repairStatus)}`}
                  >
                    {formatStatus(statusRepair.repairStatus)}
                  </span>
                </p>
              </div>

              <div>
                <label htmlFor="statusValue" className="block text-sm font-medium text-slate-700 mb-1.5">
                  New Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="statusValue"
                  value={statusValue}
                  onChange={(e) => setStatusValue(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  autoFocus
                >
                  {REPAIR_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeStatusModal}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusSubmitting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
                >
                  {statusSubmitting ? 'Saving...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
