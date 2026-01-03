import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Download, Calendar, Filter } from 'lucide-react';
import { format } from 'date-fns';

const Reports = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    date_from: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'),
    date_to: format(new Date(), 'yyyy-MM-dd'),
    visit_type: '',
    department_id: ''
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchDepartments();
    fetchReports();
  }, [filters]);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = {
        date_from: filters.date_from,
        date_to: filters.date_to
      };
      if (filters.visit_type) params.visit_type = filters.visit_type;
      if (filters.department_id) params.department_id = filters.department_id;

      const response = await api.get('/reports/visits', { params });
      setVisits(response.data);
    } catch (error) {
      toast.error('Gagal memuat laporan');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Simple CSV export
    const headers = ['No. RM', 'Nama Pasien', 'Tanggal Check-in', 'Tanggal Check-out', 'Tipe', 'Dokter', 'Poli', 'Diagnosis', 'Biaya'];
    const rows = visits.map(v => [
      v.medical_record_number,
      v.patient_name,
      v.check_in_time ? format(new Date(v.check_in_time), 'dd/MM/yyyy HH:mm') : '-',
      v.check_out_time ? format(new Date(v.check_out_time), 'dd/MM/yyyy HH:mm') : '-',
      v.visit_type === 'rawat_jalan' ? 'Rawat Jalan' : v.visit_type === 'rawat_inap' ? 'Rawat Inap' : 'IGD',
      v.doctor_name || '-',
      v.department_name || '-',
      v.diagnosis || '-',
      v.billing_amount ? new Intl.NumberFormat('id-ID').format(v.billing_amount) : '0'
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-kunjungan-${filters.date_from}-${filters.date_to}.csv`;
    a.click();
    toast.success('Laporan berhasil diekspor');
  };

  const totalRevenue = visits.reduce((sum, v) => sum + (v.billing_amount || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Laporan</h1>
          <p className="text-gray-600 mt-1">Laporan kunjungan pasien</p>
        </div>
        <button onClick={handleExport} className="btn btn-success flex items-center space-x-2">
          <Download size={20} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Dari Tanggal</label>
            <input
              type="date"
              className="input"
              value={filters.date_from}
              onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Sampai Tanggal</label>
            <input
              type="date"
              className="input"
              value={filters.date_to}
              onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Tipe Kunjungan</label>
            <select
              className="input"
              value={filters.visit_type}
              onChange={(e) => setFilters({ ...filters, visit_type: e.target.value })}
            >
              <option value="">Semua</option>
              <option value="rawat_jalan">Rawat Jalan</option>
              <option value="rawat_inap">Rawat Inap</option>
              <option value="igd">IGD</option>
            </select>
          </div>
          <div>
            <label className="label">Departemen</label>
            <select
              className="input"
              value={filters.department_id}
              onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}
            >
              <option value="">Semua</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-blue-50">
          <p className="text-sm text-gray-600">Total Kunjungan</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{visits.length}</p>
        </div>
        <div className="card bg-green-50">
          <p className="text-sm text-gray-600">Total Revenue</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(totalRevenue)}
          </p>
        </div>
        <div className="card bg-orange-50">
          <p className="text-sm text-gray-600">Rata-rata per Kunjungan</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {visits.length > 0
              ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(totalRevenue / visits.length)
              : 'Rp 0'}
          </p>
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
            <p className="text-gray-500">Tidak ada data untuk periode yang dipilih</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">No. RM</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dokter</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Poli</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Biaya</th>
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
                      {visit.check_in_time ? format(new Date(visit.check_in_time), 'dd/MM/yyyy HH:mm') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.check_out_time ? format(new Date(visit.check_out_time), 'dd/MM/yyyy HH:mm') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.visit_type === 'rawat_jalan' ? 'Rawat Jalan' :
                       visit.visit_type === 'rawat_inap' ? 'Rawat Inap' : 'IGD'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.doctor_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {visit.department_name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(visit.billing_amount || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
