import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

const RoomModal = ({ room, onClose }) => {
  const [formData, setFormData] = useState({
    room_number: '',
    room_type: 'Standard',
    capacity: 1,
    status: 'available'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (room) {
      setFormData({
        room_number: room.room_number || '',
        room_type: room.room_type || 'Standard',
        capacity: room.capacity || 1,
        status: room.status || 'available'
      });
    }
  }, [room]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (room) {
        await api.put(`/rooms/${room.id}`, formData);
        toast.success('Kamar berhasil diperbarui');
      } else {
        await api.post('/rooms', formData);
        toast.success('Kamar berhasil ditambahkan');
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
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {room ? 'Edit Kamar' : 'Tambah Kamar Baru'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="label">Nomor Kamar *</label>
            <input
              type="text"
              className="input"
              value={formData.room_number}
              onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
              required
              placeholder="Contoh: R-001"
            />
          </div>

          <div>
            <label className="label">Tipe Kamar</label>
            <select
              className="input"
              value={formData.room_type}
              onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
            >
              <option value="Standard">Standard</option>
              <option value="VIP">VIP</option>
              <option value="ICU">ICU</option>
              <option value="Isolasi">Isolasi</option>
            </select>
          </div>

          <div>
            <label className="label">Kapasitas</label>
            <input
              type="number"
              className="input"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
              min="1"
              required
            />
          </div>

          {room && (
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="available">Tersedia</option>
                <option value="occupied">Terisi</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Menyimpan...' : room ? 'Update' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomModal;
