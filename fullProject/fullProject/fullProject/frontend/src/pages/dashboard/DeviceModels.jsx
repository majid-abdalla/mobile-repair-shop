import { useState, useEffect } from 'react';
import { Smartphone, Plus, Pencil, Trash2, Search, X, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllBrands } from '../../api/deviceBrandApi';
import {
  getAllModels,
  createModel,
  updateModel,
  deleteModel,
} from '../../api/deviceModelApi';

export default function DeviceModelsPage() {
  const { isAdmin } = useAuth();
  const [models, setModels] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModel, setEditingModel] = useState(null);
  const [modelName, setModelName] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([getAllModels(), getAllBrands()])
      .then(([modelsRes, brandsRes]) => {
        setModels(modelsRes.data || []);
        setBrands(brandsRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingModel(null);
    setModelName('');
    setSelectedBrandId(brands[0]?.id?.toString() || '');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (model) => {
    setEditingModel(model);
    setModelName(model.modelName);
    setSelectedBrandId(model.brand?.id?.toString() || '');
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingModel(null);
    setModelName('');
    setSelectedBrandId('');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!modelName.trim()) {
      setFormError('Model name is required');
      return;
    }
    if (!selectedBrandId) {
      setFormError('Please select a brand');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const brandId = Number(selectedBrandId);
      if (editingModel) {
        const res = await updateModel(editingModel.id, modelName.trim(), brandId);
        setModels(models.map((m) => (m.id === editingModel.id ? res.data : m)));
      } else {
        const res = await createModel(modelName.trim(), brandId);
        setModels([...models, res.data]);
      }
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setDeletingId(id);
    try {
      await deleteModel(id);
      setModels(models.filter((m) => m.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = models.filter((m) => {
    const matchesSearch =
      m.modelName?.toLowerCase().includes(search.toLowerCase()) ||
      m.brand?.brandName?.toLowerCase().includes(search.toLowerCase());
    const matchesBrand = !brandFilter || m.brand?.id?.toString() === brandFilter;
    return matchesSearch && matchesBrand;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-teal-600 text-sm font-medium mb-1">
            <Smartphone className="w-4 h-4" />
            Device Catalog
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Device Models</h1>
          <p className="text-slate-500 mt-1">Manage device models linked to brands</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search models..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 w-full sm:w-56"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="pl-11 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 appearance-none w-full sm:w-48"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.brandName}
                </option>
              ))}
            </select>
          </div>
          {isAdmin && (
            <button
              onClick={openCreateModal}
              disabled={brands.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              Add Model
            </button>
          )}
        </div>
      </div>

      {isAdmin && brands.length === 0 && !loading && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm">
          Add at least one device brand before creating models.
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
                    ID
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Model Name
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Brand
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
                    <td colSpan={isAdmin ? 4 : 3} className="px-6 py-12 text-center text-slate-400">
                      No models found
                    </td>
                  </tr>
                ) : (
                  filtered.map((model) => (
                    <tr key={model.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-500">{model.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center text-white shrink-0">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <p className="font-semibold text-slate-800">{model.modelName}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-700">
                          {model.brand?.brandName || '—'}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(model)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teal-600 hover:bg-teal-50 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(model.id, model.modelName)}
                              disabled={deletingId === model.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                              {deletingId === model.id ? 'Deleting...' : 'Delete'}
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
            Showing {filtered.length} of {models.length} models
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingModel ? 'Edit Model' : 'Add Model'}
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
                <label htmlFor="modelName" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Model Name
                </label>
                <input
                  id="modelName"
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="e.g. Galaxy S24, iPhone 15 Pro"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="brandId" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Brand
                </label>
                <select
                  id="brandId"
                  value={selectedBrandId}
                  onChange={(e) => setSelectedBrandId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                >
                  <option value="">Select a brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.brandName}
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
                  {submitting ? 'Saving...' : editingModel ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
