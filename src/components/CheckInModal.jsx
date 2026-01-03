import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Search } from 'lucide-react';

const CheckInModal = ({ onClose }) => {
  const [step, setStep] = useState(1); // 1: select patient, 2: visit details
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    visit_type: 'rawat_jalan',
    doctor_id: '',
    department_id: '',
    chief_complaint: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (searchTerm.length > 2) {
      fetchPatients();
    }
  }, [searchTerm]);

  const fetchPatients = async () => {
    try {
      const response = await api.get('/patients', {
        params: { search: searchTerm }
      });
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/doctors');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/visits', {
        patient_id: selectedPatient.id,
        ...formData
      });
      toast.success('Check-in berhasil!');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal melakukan check-in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Check-in Pasien</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {step === 1 ? (
          <div className="p-6">
            <div className="mb-6">
              <label className="label">Cari Pasien</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  className="input pl-10"
                  placeholder="Cari berdasarkan nama, No. RM, atau NIK..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {selectedPatient ? (
              <div className="card bg-primary-50 border-2 border-primary-400">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{selectedPatient.name}</p>
                    <p className="text-sm text-gray-600">No. RM: {selectedPatient.medical_record_number}</p>
                    {selectedPatient.nik && <p className="text-sm text-gray-600">NIK: {selectedPatient.nik}</p>}
                  </div>
                  <button
                    onClick={() => setSelectedPatient(null)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {patients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <p className="font-medium text-gray-900">{patient.name}</p>
                    <p className="text-sm text-gray-600">No. RM: {patient.medical_record_number}</p>
                  </div>
                ))}
                {searchTerm.length > 2 && patients.length === 0 && (
                  <p className="text-center text-gray-500 py-8">Pasien tidak ditemukan</p>
                )}
              </div>
            )}

            <div className="flex justify-end space-x-4 mt-6">
              <button onClick={onClose} className="btn btn-secondary">
                Batal
              </button>
              <button
                onClick={() => selectedPatient && setStep(2)}
                disabled={!selectedPatient}
                className="btn btn-primary disabled:opacity-50"
              >
                Lanjutkan
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="card bg-primary-50">
              <p className="font-semibold text-gray-900">Pasien Terpilih</p>
              <p className="text-sm text-gray-600">{selectedPatient.name}</p>
              <p className="text-xs text-gray-500">No. RM: {selectedPatient.medical_record_number}</p>
            </div>

            <div>
              <label className="label">Tipe Kunjungan *</label>
              <select
                className="input"
                value={formData.visit_type}
                onChange={(e) => setFormData({ ...formData, visit_type: e.target.value })}
                required
              >
                <option value="rawat_jalan">Rawat Jalan</option>
                <option value="rawat_inap">Rawat Inap</option>
                <option value="igd">IGD</option>
              </select>
            </div>

            <div>
              <label className="label">Departemen/Poli</label>
              <select
                className="input"
                value={formData.department_id}
                onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
              >
                <option value="">Pilih Departemen</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Dokter</label>
              <select
                className="input"
                value={formData.doctor_id}
                onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
              >
                <option value="">Pilih Dokter</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Keluhan Utama</label>
              <textarea
                className="input"
                rows="3"
                value={formData.chief_complaint}
                onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                placeholder="Masukkan keluhan utama pasien..."
              />
            </div>

            <div className="flex justify-end space-x-4 pt-4 border-t">
              <button type="button" onClick={() => setStep(1)} className="btn btn-secondary">
                Kembali
              </button>
              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? 'Memproses...' : 'Check-in'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CheckInModal;
