import axios from 'axios';
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  DashboardData,
  SolarForecast,
  StorageData,
  BuildingEnergyData,
  ChargingStation,
  ChargingPort,
  ChargingReservation,
  EnergyAlert,
  WorkOrder,
  CarbonQuota,
  CarbonEmission,
  RetrofitProject,
  DemandResponseEvent,
  SystemThreshold,
  User,
} from '../../shared/types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<LoginResponse>>('/auth/login', data).then((res) => res.data),

  getCurrentUser: () =>
    api.get<ApiResponse<User>>('/auth/me').then((res) => res.data),
};

export const dashboardApi = {
  getRealtimeData: () =>
    api.get<ApiResponse<DashboardData>>('/dashboard/realtime').then((res) => res.data),
};

export const solarApi = {
  getForecast: () =>
    api.get<ApiResponse<SolarForecast>>('/solar/forecast').then((res) => res.data),

  getHistory: (params?: { startDate?: string; endDate?: string }) =>
    api.get<ApiResponse<any[]>>('/solar/history', { params }).then((res) => res.data),

  createSchedule: (data: any) =>
    api.post<ApiResponse<any>>('/solar/schedule', data).then((res) => res.data),
};

export const storageApi = {
  getRealtime: () =>
    api.get<ApiResponse<StorageData>>('/storage/realtime').then((res) => res.data),

  getHistory: (params?: { startDate?: string; endDate?: string }) =>
    api.get<ApiResponse<any[]>>('/storage/history', { params }).then((res) => res.data),

  control: (data: { action: 'charge' | 'discharge' | 'idle'; power: number }) =>
    api.post<ApiResponse<any>>('/storage/control', data).then((res) => res.data),
};

export const chargingApi = {
  getStations: () =>
    api.get<ApiResponse<ChargingStation[]>>('/charging/stations').then((res) => res.data),

  getPorts: (stationId?: string) =>
    api.get<ApiResponse<ChargingPort[]>>('/charging/ports', { params: { stationId } }).then((res) => res.data),

  getReservations: () =>
    api.get<ApiResponse<ChargingReservation[]>>('/charging/reservations').then((res) => res.data),

  createReservation: (data: { portId: string; stationId: string; startTime: string; endTime: string }) =>
    api.post<ApiResponse<ChargingReservation>>('/charging/reserve', data).then((res) => res.data),

  cancelReservation: (reservationId: string) =>
    api.post<ApiResponse<any>>('/charging/cancel-reservation', { reservationId }).then((res) => res.data),

  getRecommendedSlots: (stationId: string, duration: number) =>
    api.get<ApiResponse<any[]>>('/charging/recommended-slots', { params: { stationId, duration } }).then((res) => res.data),
};

export const buildingApi = {
  getBuildings: () =>
    api.get<ApiResponse<any[]>>('/building/list').then((res) => res.data),

  getEnergyData: (params?: { buildingId?: string; startDate?: string; endDate?: string }) =>
    api.get<ApiResponse<BuildingEnergyData[]>>('/building/energy', { params }).then((res) => res.data),

  getAlerts: (params?: { buildingId?: string; status?: string }) =>
    api.get<ApiResponse<EnergyAlert[]>>('/building/alerts', { params }).then((res) => res.data),

  updateAlertStatus: (alertId: string, status: EnergyAlert['status']) =>
    api.put<ApiResponse<any>>('/building/alert-status', { alertId, status }).then((res) => res.data),

  getWorkOrders: (params?: { buildingId?: string; assignee?: string }) =>
    api.get<ApiResponse<WorkOrder[]>>('/building/work-orders', { params }).then((res) => res.data),

  createWorkOrder: (data: Omit<WorkOrder, 'id' | 'createdAt'>) =>
    api.post<ApiResponse<WorkOrder>>('/building/work-order', data).then((res) => res.data),

  updateWorkOrder: (id: string, data: Partial<WorkOrder>) =>
    api.put<ApiResponse<any>>(`/building/work-order/${id}`, data).then((res) => res.data),
};

export const carbonApi = {
  getEmissions: (params?: { startDate?: string; endDate?: string; sourceType?: string }) =>
    api.get<ApiResponse<CarbonEmission[]>>('/carbon/emissions', { params }).then((res) => res.data),

  getQuota: () =>
    api.get<ApiResponse<CarbonQuota>>('/carbon/quota').then((res) => res.data),

  getApprovals: () =>
    api.get<ApiResponse<any[]>>('/carbon/approvals').then((res) => res.data),

  approve: (data: { approvalId: string; level: number; decision: 'approve' | 'reject'; comment?: string }) =>
    api.post<ApiResponse<any>>('/carbon/approve', data).then((res) => res.data),
};

export const retrofitApi = {
  getProjects: (params?: { status?: string }) =>
    api.get<ApiResponse<RetrofitProject[]>>('/retrofit/projects', { params }).then((res) => res.data),

  createProject: (data: Omit<RetrofitProject, 'id' | 'createdAt'>) =>
    api.post<ApiResponse<RetrofitProject>>('/retrofit/projects', data).then((res) => res.data),

  updateProject: (id: string, data: Partial<RetrofitProject>) =>
    api.put<ApiResponse<any>>(`/retrofit/projects/${id}`, data).then((res) => res.data),

  reviewProject: (id: string, data: { approved: boolean; comments: string }) =>
    api.post<ApiResponse<any>>(`/retrofit/projects/${id}/review`, data).then((res) => res.data),
};

export const demandApi = {
  getEvents: (params?: { status?: string }) =>
    api.get<ApiResponse<DemandResponseEvent[]>>('/demand/events', { params }).then((res) => res.data),

  participate: (data: { eventId: string; userId: string }) =>
    api.post<ApiResponse<any>>('/demand/participate', data).then((res) => res.data),

  getUserPoints: (userId: string) =>
    api.get<ApiResponse<any>>(`/demand/points/${userId}`).then((res) => res.data),

  redeemPoints: (data: { userId: string; points: number; type: string }) =>
    api.post<ApiResponse<any>>('/demand/redeem', data).then((res) => res.data),
};

export const systemApi = {
  getUsers: () =>
    api.get<ApiResponse<User[]>>('/system/users').then((res) => res.data),

  createUser: (data: Omit<User, 'id' | 'createdAt'> & { password: string }) =>
    api.post<ApiResponse<User>>('/system/users', data).then((res) => res.data),

  updateUser: (id: string, data: Partial<User>) =>
    api.put<ApiResponse<any>>(`/system/users/${id}`, data).then((res) => res.data),

  getThresholds: () =>
    api.get<ApiResponse<SystemThreshold[]>>('/system/thresholds').then((res) => res.data),

  updateThreshold: (id: string, value: number) =>
    api.put<ApiResponse<any>>('/system/thresholds', { id, value }).then((res) => res.data),
};

export const reportsApi = {
  exportEnergyEfficiency: (params?: { month?: string; format?: 'pdf' | 'excel' }) =>
    api.get('/reports/energy-efficiency', { params, responseType: 'blob' }),

  exportCarbonAsset: (params?: { quarter?: string; format?: 'pdf' | 'excel' }) =>
    api.get('/reports/carbon-asset', { params, responseType: 'blob' }),
};

export default api;
