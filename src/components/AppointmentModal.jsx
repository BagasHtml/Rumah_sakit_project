import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Search } from 'lucide-react';

const AppointmentModal = ({ appointment, onClose }) => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    department_id: '',
    appointment_date: '',
    reason: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
    if (appointment) {
      setFormData({
        patient_id: appointment.patient_id || '',
        doctor_id: appointment.doctor_id || '',
        department_id: appointment.department_id || '',
        appointment_date: appointment.appointment_date ? appointment.appointment_date.slice(0, 16) : '',
        reason: appointment.reason || '',
        notes: appointment.notes || ''
      });
      if (appointment.patient_id) {
        fetchPatientById(appointment.patient_id);
      }
    }
  }, [appointment]);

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

  const fetchPatientById = async (id) => {
    try {
      const response = await api.get(`/patients/${id}`);
      setSelectedPatient(response.data);
    } catch (error) {
      console.error('Error fetching patient:', error);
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
      const appointmentData = {
        ...formData,
        appointment_date: new Date(formData.appointment_date).toISOString()
      };

      if (appointment) {
        await api.put(`/appointments/${appointment.id}`, appointmentData);
        toast.success('Appointment berhasil diperbarui');
      } else {
        await api.post('/appointments', appointmentData);
        toast.success('Appointment berhasil dibuat');
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {appointment ? 'Edit Appointment' : 'Buat Appointment Baru'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!appointment && (
            <div>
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
              {searchTerm.length > 2 && (
                <div className="mt-2 max-h-40 overflow-y-auto border rounded-lg">
                  {patients.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => {
                        setSelectedPatient(patient);
                        setFormData({ ...formData, patient_id: patient.id });
                        setSearchTerm('');
                      }}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                    >
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-sm text-gray-600">No. RM: {patient.medical_record_number}</p>
                    </div>
                  ))}
                </div>
              )}
              {selectedPatient && (
                <div className="mt-2 p-3 bg-primary-50 rounded-lg">
                  <p className="font-medium text-gray-900">{selectedPatient.name}</p>
                  <p className="text-sm text-gray-600">No. RM: {selectedPatient.medical_record_number}</p>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="label">Dokter *</label>
            <select
              className="input"
              value={formData.doctor_id}
              onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
              required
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
            <label className="label">Departemen/Poli</label>
            <select
              className="input"
              value={formData.department_id}
              onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
            >
              <option value="">Pilih Departemen</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Tanggal & Waktu Appointment *</label>
            <input
              type="datetime-local"
              className="input"
              value={formData.appointment_date}
              onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label">Alasan Kunjungan</label>
            <textarea
              className="input"
              rows="3"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Masukkan alasan kunjungan..."
            />
          </div>

          <div>
            <label className="label">Catatan</label>
            <textarea
              className="input"
              rows="2"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Catatan tambahan..."
            />
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Menyimpan...' : appointment ? 'Update' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentModal;
