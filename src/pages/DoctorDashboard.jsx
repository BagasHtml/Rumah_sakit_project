import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, Users, Clock, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    todayVisits: 0,
    pendingAppointments: 0,
    activePatients: 0
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [todayVisits, setTodayVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Get doctor ID from user (assuming doctor_id is stored in user object or fetch from doctors table)
      const [doctorsRes, appointmentsRes, visitsRes] = await Promise.all([
        api.get('/doctors'),
        api.get('/appointments', { params: { date_from: today, date_to: today } }),
        api.get('/visits', { params: { date_from: today, date_to: today } })
      ]);

      // Find doctor by name or email
      const doctor = doctorsRes.data.find(d => 
        d.name.toLowerCase().includes(user?.full_name?.toLowerCase() || '') ||
        d.email === user?.email
      );

      if (doctor) {
        const myAppointments = appointmentsRes.data.filter(a => a.doctor_id === doctor.id);
        const myVisits = visitsRes.data.filter(v => v.doctor_id === doctor.id);
        const activeVisits = visitsRes.data.filter(v => v.doctor_id === doctor.id && v.status === 'active');

        setStats({
          todayAppointments: myAppointments.length,
          todayVisits: myVisits.length,
          pendingAppointments: myAppointments.filter(a => a.status === 'scheduled').length,
          activePatients: activeVisits.length
        });
        setTodayAppointments(myAppointments);
        setTodayVisits(myVisits);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Dokter</h1>
        <p className="text-gray-600 mt-1">Selamat datang, {user?.full_name || user?.username}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Appointment Hari Ini</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.todayAppointments}</p>
            </div>
            <Calendar className="text-blue-500" size={32} />
          </div>
        </div>
        <div className="card bg-green-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Kunjungan Hari Ini</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.todayVisits}</p>
            </div>
            <Users className="text-green-500" size={32} />
          </div>
        </div>
        <div className="card bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Appointment</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingAppointments}</p>
            </div>
            <Clock className="text-yellow-500" size={32} />
          </div>
        </div>
        <div className="card bg-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pasien Aktif</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activePatients}</p>
            </div>
            <FileText className="text-purple-500" size={32} />
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Appointment Hari Ini</h2>
          <div className="space-y-3">
            {todayAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Tidak ada appointment hari ini</p>
            ) : (
              todayAppointments.map((apt) => (
                <div key={apt.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{apt.patient_name}</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(apt.appointment_date), 'HH:mm')}
                      </p>
                      {apt.reason && (
                        <p className="text-sm text-gray-500 mt-1">{apt.reason}</p>
                      )}
                    </div>
                    <span className={`badge ${
                      apt.status === 'confirmed' ? 'badge-success' :
                      apt.status === 'cancelled' ? 'badge-danger' : 'badge-info'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Kunjungan Hari Ini</h2>
          <div className="space-y-3">
            {todayVisits.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Tidak ada kunjungan hari ini</p>
            ) : (
              todayVisits.map((visit) => (
                <div key={visit.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{visit.patient_name}</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(visit.check_in_time), 'HH:mm')}
                      </p>
                      {visit.chief_complaint && (
                        <p className="text-sm text-gray-500 mt-1">{visit.chief_complaint}</p>
                      )}
                    </div>
                    <span className={`badge ${
                      visit.status === 'active' ? 'badge-info' : 'badge-success'
                    }`}>
                      {visit.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
