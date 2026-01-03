import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Search, CheckCircle, XCircle, Calendar, Filter } from 'lucide-react';
import CheckInModal from '../components/CheckInModal';
import CheckOutModal from '../components/CheckOutModal';
import { format } from 'date-fns';

const VisitManagement = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'all',
    visit_type: '',
    date_from: '',
    date_to: ''
  });
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);

  useEffect(() => {
    fetchVisits();
  }, [filter]);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter.status !== 'all') params.status = filter.status;
      if (filter.visit_type) params.visit_type = filter.visit_type;
      if (filter.date_from) params.date_from = filter.date_from;
      if (filter.date_to) params.date_to = filter.date_to;

      const response = await api.get('/visits', { params });
      setVisits(response.data);
    } catch (error) {
      toast.error('Gagal memuat data kunjungan');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = (visit) => {
    setSelectedVisit(visit);
    setShowCheckOutModal(true);
  };

  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <span className="badge badge-info">Sedang Dirawat</span>;
    } else if (status === 'completed') {
      return <span className="badge badge-success">Selesai</span>;
    } else {
      return <span className="badge badge-danger">Batal</span>;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
  };

  const calculateDuration = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '-';
    const diff = new Date(checkOut) - new Date(checkIn);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}j ${minutes}m`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Kunjungan</h1>
          <p className="text-gray-600 mt-1">Kelola check-in dan check-out pasien</p>
        </div>
        <button onClick={() => setShowCheckInModal(true)} className="btn btn-primary flex items-center space-x-2">
          <Plus size={20} />
          <span>Check-in Pasien</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            >
              <option value="all">Semua</option>
              <option value="active">Sedang Dirawat</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Batal</option>
            </select>
          </div>
          <div>
            <label className="label">Tipe Kunjungan</label>
            <select
              className="input"
              value={filter.visit_type}
              onChange={(e) => setFilter({ ...filter, visit_type: e.target.value })}
            >
              <option value="">Semua</option>
              <option value="rawat_jalan">Rawat Jalan</option>
              <option value="rawat_inap">Rawat Inap</option>
              <option value="igd">IGD</option>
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

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400"></div>
          </div>
        ) : visits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada data kunjungan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">No. RM</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Pasien</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durasi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dokter</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Poli</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {visits.map((visit) => (
                  <tr key={visit.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {visit.medical_record_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {visit.patient_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.visit_type === 'rawat_jalan' ? 'Rawat Jalan' :
                       visit.visit_type === 'rawat_inap' ? 'Rawat Inap' : 'IGD'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(visit.check_in_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(visit.check_out_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {calculateDuration(visit.check_in_time, visit.check_out_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.doctor_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.department_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(visit.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {visit.status === 'active' && (
                        <button
                          onClick={() => handleCheckOut(visit)}
                          className="text-success-500 hover:text-success-600"
                        >
                          Check-out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCheckInModal && (
        <CheckInModal
          onClose={() => {
            setShowCheckInModal(false);
            fetchVisits();
          }}
        />
      )}

      {showCheckOutModal && selectedVisit && (
        <CheckOutModal
          visit={selectedVisit}
          onClose={() => {
            setShowCheckOutModal(false);
            setSelectedVisit(null);
            fetchVisits();
          }}
        />
      )}
    </div>
  );
};

export default VisitManagement;
