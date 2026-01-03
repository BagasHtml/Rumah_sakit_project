import React, { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { printInvoice } from '../utils/print';

const CheckOutModal = ({ visit, onClose }) => {
  const [formData, setFormData] = useState({
    diagnosis: visit.diagnosis || '',
    treatment: visit.treatment || '',
    medication: visit.medication || '',
    billing_amount: visit.billing_amount || 0
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put(`/visits/${visit.id}`, {
        ...formData,
        check_out_time: new Date().toISOString(),
        status: 'completed'
      });
      toast.success('Check-out berhasil!');
      
      // Print invoice after successful check-out
      setTimeout(() => {
        printInvoice({ ...visit, ...response.data });
      }, 500);
      
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal melakukan check-out');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Check-out Pasien</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="card bg-gray-50">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Nama Pasien</p>
                <p className="font-semibold text-gray-900">{visit.patient_name}</p>
              </div>
              <div>
                <p className="text-gray-600">No. RM</p>
                <p className="font-semibold text-gray-900">{visit.medical_record_number}</p>
              </div>
              <div>
                <p className="text-gray-600">Check-in</p>
                <p className="font-semibold text-gray-900">
                  {format(new Date(visit.check_in_time), 'dd MMM yyyy, HH:mm')}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Dokter</p>
                <p className="font-semibold text-gray-900">{visit.doctor_name || '-'}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="label">Diagnosis</label>
            <textarea
              className="input"
              rows="3"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              placeholder="Masukkan diagnosis..."
            />
          </div>

          <div>
            <label className="label">Tindakan</label>
            <textarea
              className="input"
              rows="3"
              value={formData.treatment}
              onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
              placeholder="Masukkan tindakan yang dilakukan..."
            />
          </div>

          <div>
            <label className="label">Obat yang Diberikan</label>
            <textarea
              className="input"
              rows="3"
              value={formData.medication}
              onChange={(e) => setFormData({ ...formData, medication: e.target.value })}
              placeholder="Masukkan obat yang diberikan..."
            />
          </div>

          <div>
            <label className="label">Biaya (Rp)</label>
            <input
              type="number"
              className="input"
              value={formData.billing_amount}
              onChange={(e) => setFormData({ ...formData, billing_amount: parseFloat(e.target.value) || 0 })}
              min="0"
              step="1000"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={loading} className="btn btn-success flex items-center space-x-2">
              {loading ? (
                <span>Memproses...</span>
              ) : (
                <>
                  <Printer size={16} />
                  <span>Check-out & Print Invoice</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckOutModal;
