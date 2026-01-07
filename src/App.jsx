import React, { useState, useEffect } from 'react';
// import { reminderService } from './services/api'; // ← COMENTAR
import { mockReminderService as reminderService } from './services/mockData'; // ← AGREGAR
import Alert from './components/Alert';
import LoadingSpinner from './components/LoadingSpinner';
import ReminderForm from './components/ReminderForm';


function App() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: ''
  });
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  useEffect(() => {
    loadReminders();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (alert.message) {
        setAlert({ type: '', message: '' });
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  const loadReminders = async () => {
    setLoading(true);
    try {
      const { data } = await reminderService.getAll();
      setReminders(data || []);
      setHasActiveFilters(false);
      setFilters({ search: '', status: '', priority: '' });
    } catch (error) {
      showAlert('error', 'Error al cargar los recordatorios');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingReminder(null);
    setShowModal(true);
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setShowModal(true);
  };

  const handleSubmit = async (reminderData) => {
    try {
      if (editingReminder) {
        await reminderService.update(editingReminder.id, reminderData);
        showAlert('success', 'Recordatorio actualizado exitosamente');
      } else {
        await reminderService.create(reminderData);
        showAlert('success', 'Recordatorio creado exitosamente');
      }
      setShowModal(false);
      loadReminders();
    } catch (error) {
      showAlert('error', error.response?.data?.message || 'Error al guardar el recordatorio');
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este recordatorio?')) {
      return;
    }

    try {
      await reminderService.delete(id);
      showAlert('success', 'Recordatorio eliminado exitosamente');
      loadReminders();
    } catch (error) {
      showAlert('error', 'Error al eliminar el recordatorio');
    }
  };

  const handleSearch = async () => {
    if (!filters.search.trim()) return;

    setLoading(true);
    try {
      const { data } = await reminderService.searchByTitle(filters.search);
      setReminders(data || []);
      setHasActiveFilters(true);
    } catch (error) {
      showAlert('error', 'Error al buscar recordatorios');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleFilterStatus = async (status) => {
    if (!status) return;

    setLoading(true);
    try {
      const { data } = await reminderService.findByStatus(status);
      setReminders(data || []);
      setFilters(prev => ({ ...prev, status }));
      setHasActiveFilters(true);
    } catch (error) {
      showAlert('error', 'Error al filtrar por estado');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterPriority = async (priority) => {
    if (!priority) return;

    setLoading(true);
    try {
      const { data } = await reminderService.findByPriority(priority);
      setReminders(data || []);
      setFilters(prev => ({ ...prev, priority }));
      setHasActiveFilters(true);
    } catch (error) {
      showAlert('error', 'Error al filtrar por prioridad');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    loadReminders();
  };

  const showAlert = (type, message) => {
    setAlert({ type, message });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
  };

  const getTemporalStatus = (dueAt, status) => {
    if (status !== 'PENDING') return null;
    
    const now = new Date();
    const due = new Date(dueAt);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: 'Vencido', color: 'bg-red-100 text-red-800' };
    } else if (diffDays <= 7) {
      return { label: 'Próximo', color: 'bg-yellow-100 text-yellow-800' };
    }
    return null;
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      LOW: 'bg-green-100 text-green-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-red-100 text-red-800'
    };
    const labels = {
      LOW: 'Baja',
      MEDIUM: 'Media',
      HIGH: 'Alta'
    };
    return { color: colors[priority], label: labels[priority] };
  };

  const getStatusBadge = (status) => {
    const colors = {
      PENDING: 'bg-blue-100 text-blue-800',
      DONE: 'bg-green-100 text-green-800',
      CANCELED: 'bg-gray-100 text-gray-800'
    };
    const labels = {
      PENDING: 'Pendiente',
      DONE: 'Completado',
      CANCELED: 'Cancelado'
    };
    return { color: colors[status], label: labels[status] };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-indigo-600">📋 Gestión de Recordatorios</h1>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Nuevo Recordatorio
            </button>
          </div>
        </div>
      </nav>

      {/* Contenido Principal */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Alerta */}
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ type: '', message: '' })}
        />

        {/* Barra de Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Búsqueda */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Buscar por título..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                onKeyPress={handleSearchKeyPress}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={handleSearch}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                🔍
              </button>
            </div>

            {/* Filtro por Estado */}
            <select
              value={filters.status}
              onChange={(e) => handleFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Filtrar por estado...</option>
              <option value="PENDING">Pendiente</option>
              <option value="DONE">Completado</option>
              <option value="CANCELED">Cancelado</option>
            </select>

            {/* Filtro por Prioridad */}
            <select
              value={filters.priority}
              onChange={(e) => handleFilterPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Filtrar por prioridad...</option>
              <option value="LOW">Baja</option>
              <option value="MEDIUM">Media</option>
              <option value="HIGH">Alta</option>
            </select>

            {/* Botón Limpiar Filtros */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition flex items-center justify-center gap-2"
              >
                <span className="text-xl">×</span>
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {/* Contenido */}
        {loading ? (
          <LoadingSpinner />
        ) : reminders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">No hay recordatorios</h3>
            <p className="text-gray-500 mb-6">Comienza creando tu primer recordatorio</p>
            <button
              onClick={handleCreate}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              + Crear mi primer recordatorio
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado Temporal</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vencimiento</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prioridad</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reminders.map((reminder) => {
                    const temporal = getTemporalStatus(reminder.due_at, reminder.status);
                    const priority = getPriorityBadge(reminder.priority);
                    const status = getStatusBadge(reminder.status);
                    
                    return (
                      <tr key={reminder.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          {temporal && (
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${temporal.color}`}>
                              {temporal.label}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">{reminder.title}</td>
                        <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{reminder.description || '-'}</td>
                        <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{formatDate(reminder.due_at)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${priority.color}`}>
                            {priority.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(reminder)}
                            className="text-indigo-600 hover:text-indigo-900 mr-4"
                            title="Editar"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => handleDelete(reminder.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Eliminar"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white shadow-md mt-12">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-gray-600">
          <p>Sistema de Gestión de Recordatorios © 2026</p>
        </div>
      </footer>

      {/* Modal */}
      {showModal && (
        <ReminderForm
          reminder={editingReminder}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default App;