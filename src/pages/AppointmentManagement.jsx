import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Calendar, Clock, User, Stethoscope, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import AppointmentModal from '../components/AppointmentModal';
import { format } from 'date-fns';

const AppointmentManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [filter, setFilter] = useState({
    status: 'all',
    date_from: format(new Date(), 'yyyy-MM-dd'),
    date_to: format(new Date(new Date().setDate(new Date().getDate() + 7)), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter.status !== 'all') params.status = filter.status;
      if (filter.date_from) params.date_from = filter.date_from;
      if (filter.date_to) params.date_to = filter.date_to;

      const response = await api.get('/appointments', { params });
      setAppointments(response.data);
    } catch (error) {
      toast.error('Gagal memuat data appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus appointment ini?')) return;

    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment berhasil dihapus');
      fetchAppointments();
    } catch (error) {
      toast.error('Gagal menghapus appointment');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      toast.success('Status appointment berhasil diubah');
      fetchAppointments();
    } catch (error) {
      toast.error('Gagal mengubah status');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      scheduled: <span className="badge badge-info">Terjadwal</span>,
      confirmed: <span className="badge badge-success">Dikonfirmasi</span>,
      completed: <span className="badge badge-success">Selesai</span>,
      cancelled: <span className="badge badge-danger">Dibatalkan</span>,
      no_show: <span className="badge badge-warning">Tidak Hadir</span>
    };
    return badges[status] || <span className="badge">{status}</span>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Appointment</h1>
          <p className="text-gray-600 mt-1">Kelola janji temu pasien dengan dokter</p>
        </div>
        <button
          onClick={() => {
            setEditingAppointment(null);
            setShowModal(true);
          }}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Buat Appointment</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            >
              <option value="all">Semua</option>
              <option value="scheduled">Terjadwal</option>
              <option value="confirmed">Dikonfirmasi</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
          <div>
            <label className="label">Dari Tanggal</label>
            <input
              type="date"
              className="input"
              value={filter.date_from}
              onChange={(e) => setFilter({ ...filter, date_from: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Sampai Tanggal</label>
            <input
              type="date"
              className="input"
              value={filter.date_to}
              onChange={(e) => setFilter({ ...filter, date_to: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400"></div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="col-span-2 text-center py-12">
            <p className="text-gray-500">Tidak ada appointment</p>
          </div>
        ) : (
          appointments.map((appointment) => (
            <div key={appointment.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="text-primary-400" size={20} />
                    <span className="font-semibold text-gray-900">
                      {format(new Date(appointment.appointment_date), 'dd MMMM yyyy, HH:mm')}
                    </span>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setEditingAppointment(appointment);
                      setShowModal(true);
                    }}
                    className="text-primary-400 hover:text-primary-500"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(appointment.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <User size={16} className="text-gray-400" />
                  <span className="text-gray-900 font-medium">{appointment.patient_name}</span>
                  <span className="text-gray-500">({appointment.medical_record_number})</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Stethoscope size={16} className="text-gray-400" />
                  <span className="text-gray-700">{appointment.doctor_name}</span>
                  {appointment.specialization && (
                    <span className="text-gray-500">- {appointment.specialization}</span>
                  )}
                </div>
                {appointment.department_name && (
                  <div className="text-sm text-gray-600">
                    Poli: {appointment.department_name}
                  </div>
                )}
                {appointment.reason && (
                  <div className="text-sm text-gray-600 mt-2 p-2 bg-gray-50 rounded">
                    <strong>Alasan:</strong> {appointment.reason}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t flex space-x-2">
                {appointment.status === 'scheduled' && (
                  <>
                    <button
                      onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                      className="btn btn-success text-sm py-1 px-3 flex items-center space-x-1"
                    >
                      <CheckCircle size={16} />
                      <span>Konfirmasi</span>
                    </button>
                    <button
                      onClick={() => handleStatusChange(appointment.id, 'cancelled')}
                      className="btn btn-danger text-sm py-1 px-3 flex items-center space-x-1"
                    >
                      <XCircle size={16} />
                      <span>Batal</span>
                    </button>
                  </>
                )}
                {appointment.status === 'confirmed' && (
                  <button
                    onClick={() => handleStatusChange(appointment.id, 'completed')}
                    className="btn btn-success text-sm py-1 px-3"
                  >
                    Tandai Selesai
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <AppointmentModal
          appointment={editingAppointment}
          onClose={() => {
            setShowModal(false);
            setEditingAppointment(null);
            fetchAppointments();
          }}
        />
      )}
    </div>
  );
};

export default AppointmentManagement;
