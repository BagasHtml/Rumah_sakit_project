import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Bed, Users, Edit, Trash2, CheckCircle } from 'lucide-react';
import RoomModal from '../components/RoomModal';

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get('/rooms');
      setRooms(response.data);
    } catch (error) {
      toast.error('Gagal memuat data kamar');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kamar ini?')) return;

    try {
      await api.delete(`/rooms/${id}`);
      toast.success('Kamar berhasil dihapus');
      fetchRooms();
    } catch (error) {
      toast.error('Gagal menghapus kamar');
    }
  };

  const getOccupancyRate = (room) => {
    const occupancy = room.active_assignments || 0;
    const capacity = room.capacity || 1;
    return ((occupancy / capacity) * 100).toFixed(0);
  };

  const getStatusColor = (room) => {
    const rate = parseFloat(getOccupancyRate(room));
    if (rate === 0) return 'bg-green-100 text-green-800';
    if (rate < 100) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Kamar</h1>
          <p className="text-gray-600 mt-1">Kelola kamar rawat inap</p>
        </div>
        <button
          onClick={() => {
            setEditingRoom(null);
            setShowModal(true);
          }}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Tambah Kamar</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-blue-50">
          <p className="text-sm text-gray-600">Total Kamar</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{rooms.length}</p>
        </div>
        <div className="card bg-green-50">
          <p className="text-sm text-gray-600">Tersedia</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {rooms.filter(r => (r.active_assignments || 0) < r.capacity).length}
          </p>
        </div>
        <div className="card bg-yellow-50">
          <p className="text-sm text-gray-600">Terisi Sebagian</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {rooms.filter(r => {
              const occ = r.active_assignments || 0;
              return occ > 0 && occ < r.capacity;
            }).length}
          </p>
        </div>
        <div className="card bg-red-50">
          <p className="text-sm text-gray-600">Penuh</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {rooms.filter(r => (r.active_assignments || 0) >= r.capacity).length}
          </p>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400"></div>
          </div>
        ) : rooms.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500">Tidak ada data kamar</p>
          </div>
        ) : (
          rooms.map((room) => (
            <div key={room.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Bed className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{room.room_number}</h3>
                    <p className="text-sm text-gray-600">{room.room_type || 'Standard'}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setEditingRoom(room);
                      setShowModal(true);
                    }}
                    className="text-primary-400 hover:text-primary-500"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(room.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users size={16} />
                    <span>Kapasitas: {room.capacity}</span>
                  </div>
                  <span className={`badge ${getStatusColor(room)}`}>
                    {getOccupancyRate(room)}% Terisi
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-400 h-2 rounded-full transition-all"
                    style={{ width: `${getOccupancyRate(room)}%` }}
                  ></div>
                </div>

                <div className="text-sm text-gray-600">
                  Terisi: {room.active_assignments || 0} / {room.capacity}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <RoomModal
          room={editingRoom}
          onClose={() => {
            setShowModal(false);
            setEditingRoom(null);
            fetchRooms();
          }}
        />
      )}
    </div>
  );
};

export default RoomManagement;
