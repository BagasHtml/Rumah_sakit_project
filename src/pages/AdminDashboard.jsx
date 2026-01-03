import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  Users,
  Calendar,
  Activity,
  TrendingUp,
  DollarSign,
  Bed,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const COLORS = ['#4A90E2', '#27AE60', '#E67E22', '#E74C3C', '#9B59B6'];

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-blue-500',
    success: 'bg-green-500',
    accent: 'bg-orange-500',
    danger: 'bg-red-500',
    purple: 'bg-purple-500'
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div className={`${colorClasses[color]} p-4 rounded-xl`}>
          <Icon className="text-white" size={28} />
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    patients_today: 0,
    total_patients: 0,
    active_visits: 0,
    outpatient_today: 0,
    inpatient_current: 0,
    visits_today: 0,
    visits_this_month: 0,
    revenue_today: 0,
    revenue_this_month: 0,
    occupancy_rate: 0
  });
  const [visitStats, setVisitStats] = useState([]);
  const [deptStats, setDeptStats] = useState([]);
  const [visitTypeDist, setVisitTypeDist] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, visitStatsRes, deptStatsRes, visitTypeRes, logsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/reports/visit-statistics?period=7days'),
        api.get('/reports/department-statistics'),
        api.get('/reports/visit-type-distribution'),
        api.get('/admin/activity-log?limit=10')
      ]);

      setStats(statsRes.data);
      setVisitStats(visitStatsRes.data);
      setDeptStats(deptStatsRes.data);
      setVisitTypeDist(visitTypeRes.data);
      setActivityLogs(logsRes.data);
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Pasien Terdaftar Hari Ini"
          value={stats.patients_today || 0}
          icon={Users}
          color="primary"
        />
        <StatCard
          title="Rawat Inap Aktif"
          value={stats.inpatient_current || 0}
          icon={Bed}
          color="accent"
        />
        <StatCard
          title="Rawat Jalan Hari Ini"
          value={stats.outpatient_today || 0}
          icon={Activity}
          color="success"
        />
        <StatCard
          title="Tingkat Okupansi"
          value={`${stats.occupancy_rate || 0}%`}
          icon={TrendingUp}
          color="purple"
        />
        <StatCard
          title="Total Kunjungan Hari Ini"
          value={stats.visits_today || 0}
          icon={Calendar}
          color="primary"
        />
        <StatCard
          title="Revenue Hari Ini"
          value={formatCurrency(stats.revenue_today)}
          icon={DollarSign}
          color="success"
        />
        <StatCard
          title="Revenue Bulan Ini"
          value={formatCurrency(stats.revenue_this_month)}
          icon={DollarSign}
          color="accent"
        />
        <StatCard
          title="Total Pasien"
          value={stats.total_patients || 0}
          icon={Users}
          color="primary"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visit Trend Chart */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Trend Kunjungan (7 Hari Terakhir)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={visitStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#4A90E2" strokeWidth={2} name="Jumlah Kunjungan" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Department Chart */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Kunjungan per Departemen</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={deptStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department_name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="visit_count" fill="#27AE60" name="Jumlah Kunjungan" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Visit Type Distribution */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Distribusi Tipe Kunjungan</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={visitTypeDist}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="count"
              >
                {visitTypeDist.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Log */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Aktivitas Terbaru</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {activityLogs.length > 0 ? (
              activityLogs.map((log) => (
                <div key={log.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-primary-400 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{log.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {log.username || 'System'} • {format(new Date(log.created_at), 'dd MMM yyyy, HH:mm')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">Tidak ada aktivitas</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
