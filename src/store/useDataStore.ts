import { create } from 'zustand';
import type {
  DashboardData,
  SolarForecast,
  StorageData,
  Building,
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
import {
  generateDashboardData,
  generateSolarForecast,
  generateStorageData,
  generateBuildingEnergyData,
  generateChargingPorts,
  generateReservations,
  generateWorkOrders,
  mockBuildings,
  mockChargingStations,
  mockCarbonQuota,
  generateCarbonEmissions,
  mockRetrofitProjects,
  mockDemandEvents,
  mockSystemThresholds,
  mockUsers,
  generateSolarDevices,
  generateSolarHistoryData,
  generateDispatchAdvices,
  generateStorageSOCTrend,
  generateStorageSchedule,
  generateStorageHistory,
  generateStorageDailyData,
} from '../mock/data';
import type {
  SolarDevice,
  SolarHistoryData,
  DispatchAdvice,
  StorageSOCData,
  StorageHistoryRecord,
} from '../mock/data';

interface DataState {
  dashboardData: DashboardData | null;
  solarForecast: SolarForecast | null;
  storageData: StorageData | null;
  solarDevices: SolarDevice[];
  solarHistoryData: SolarHistoryData[];
  dispatchAdvices: DispatchAdvice[];
  storageSOCTrend: StorageSOCData[];
  storageSchedule: StorageSchedule[];
  storageHistory: StorageHistoryRecord[];
  storageDailyData: { todayCharge: number; todayDischarge: number } | null;
  buildings: Building[];
  buildingEnergyData: BuildingEnergyData[];
  chargingStations: ChargingStation[];
  chargingPorts: ChargingPort[];
  chargingReservations: ChargingReservation[];
  energyAlerts: EnergyAlert[];
  workOrders: WorkOrder[];
  carbonQuota: CarbonQuota | null;
  carbonEmissions: CarbonEmission[];
  retrofitProjects: RetrofitProject[];
  demandEvents: DemandResponseEvent[];
  systemThresholds: SystemThreshold[];
  users: User[];
  isLoading: boolean;
  lastUpdate: number;
  fetchDashboardData: () => Promise<void>;
  fetchSolarForecast: () => Promise<void>;
  fetchStorageData: () => Promise<void>;
  fetchSolarDevices: () => Promise<void>;
  fetchSolarHistoryData: () => Promise<void>;
  fetchDispatchAdvices: () => Promise<void>;
  fetchStorageSOCTrend: () => Promise<void>;
  fetchStorageSchedule: () => Promise<void>;
  fetchStorageHistory: () => Promise<void>;
  fetchStorageDailyData: () => Promise<void>;
  fetchBuildingEnergyData: () => Promise<void>;
  fetchChargingData: () => Promise<void>;
  fetchCarbonData: () => Promise<void>;
  fetchRetrofitProjects: () => Promise<void>;
  fetchDemandEvents: () => Promise<void>;
  fetchSystemThresholds: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  refreshAll: () => Promise<void>;
  createReservation: (data: { portId: string; stationId: string; startTime: string; endTime: string }) => Promise<boolean>;
  cancelReservation: (reservationId: string) => Promise<boolean>;
  updateAlertStatus: (alertId: string, status: EnergyAlert['status']) => Promise<boolean>;
  createWorkOrder: (data: Omit<WorkOrder, 'id' | 'createdAt'>) => Promise<boolean>;
  updateThreshold: (id: string, value: number) => Promise<boolean>;
  participateDemandEvent: (eventId: string, userId: string) => Promise<boolean>;
  approveCarbon: (approvalId: string, level: number, decision: 'approve' | 'reject', comment?: string) => Promise<boolean>;
}

export const useDataStore = create<DataState>((set, get) => ({
  dashboardData: null,
  solarForecast: null,
  storageData: null,
  solarDevices: [],
  solarHistoryData: [],
  dispatchAdvices: [],
  storageSOCTrend: [],
  storageSchedule: [],
  storageHistory: [],
  storageDailyData: null,
  buildings: mockBuildings,
  buildingEnergyData: [],
  chargingStations: mockChargingStations,
  chargingPorts: [],
  chargingReservations: [],
  energyAlerts: [],
  workOrders: [],
  carbonQuota: mockCarbonQuota,
  carbonEmissions: [],
  retrofitProjects: mockRetrofitProjects,
  demandEvents: mockDemandEvents,
  systemThresholds: mockSystemThresholds,
  users: mockUsers,
  isLoading: false,
  lastUpdate: 0,

  fetchDashboardData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    const data = generateDashboardData();
    set({
      dashboardData: data,
      solarForecast: data.solarForecast,
      storageData: data.storageData,
      buildingEnergyData: data.buildingEnergyData,
      chargingPorts: data.chargingPorts,
      energyAlerts: data.recentAlerts,
      isLoading: false,
      lastUpdate: Date.now(),
    });
  },

  fetchSolarForecast: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ solarForecast: generateSolarForecast(), isLoading: false });
  },

  fetchStorageData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ storageData: generateStorageData(), isLoading: false });
  },

  fetchSolarDevices: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ solarDevices: generateSolarDevices(), isLoading: false });
  },

  fetchSolarHistoryData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ solarHistoryData: generateSolarHistoryData(), isLoading: false });
  },

  fetchDispatchAdvices: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ dispatchAdvices: generateDispatchAdvices(), isLoading: false });
  },

  fetchStorageSOCTrend: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ storageSOCTrend: generateStorageSOCTrend(), isLoading: false });
  },

  fetchStorageSchedule: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ storageSchedule: generateStorageSchedule(), isLoading: false });
  },

  fetchStorageHistory: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ storageHistory: generateStorageHistory(), isLoading: false });
  },

  fetchStorageDailyData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ storageDailyData: generateStorageDailyData(), isLoading: false });
  },

  fetchBuildingEnergyData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const { buildings } = get();
    const energyData = generateBuildingEnergyData(buildings);
    set({ buildingEnergyData: energyData, isLoading: false });
  },

  fetchChargingData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const { chargingStations } = get();
    set({
      chargingPorts: generateChargingPorts(chargingStations),
      chargingReservations: generateReservations(),
      isLoading: false,
    });
  },

  fetchCarbonData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ carbonEmissions: generateCarbonEmissions(), isLoading: false });
  },

  fetchRetrofitProjects: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ isLoading: false });
  },

  fetchDemandEvents: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ isLoading: false });
  },

  fetchSystemThresholds: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ isLoading: false });
  },

  fetchUsers: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    set({ isLoading: false });
  },

  refreshAll: async () => {
    await get().fetchDashboardData();
  },

  createReservation: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newReservation: ChargingReservation = {
      id: `res-${Date.now()}`,
      userId: 'emp-001',
      ...data,
      recommendedSlot: false,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
    set((state) => ({
      chargingReservations: [...state.chargingReservations, newReservation],
    }));
    return true;
  },

  cancelReservation: async (reservationId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => ({
      chargingReservations: state.chargingReservations.map((r) =>
        r.id === reservationId ? { ...r, status: 'cancelled' as const } : r
      ),
    }));
    return true;
  },

  updateAlertStatus: async (alertId, status) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => ({
      energyAlerts: state.energyAlerts.map((a) =>
        a.id === alertId ? { ...a, status } : a
      ),
    }));
    return true;
  },

  createWorkOrder: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newWorkOrder: WorkOrder = {
      id: `wo-${Date.now()}`,
      ...data,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      workOrders: [...state.workOrders, newWorkOrder],
    }));
    return true;
  },

  updateThreshold: async (id, value) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => ({
      systemThresholds: state.systemThresholds.map((t) =>
        t.id === id ? { ...t, value, updatedAt: new Date().toISOString() } : t
      ),
    }));
    return true;
  },

  participateDemandEvent: async (eventId, userId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => ({
      demandEvents: state.demandEvents.map((e) => {
        if (e.id !== eventId) return e;
        const existingParticipant = e.participants.find((p) => p.userId === userId);
        if (existingParticipant) {
          return {
            ...e,
            participants: e.participants.map((p) =>
              p.userId === userId ? { ...p, participated: true } : p
            ),
          };
        }
        return {
          ...e,
          participants: [...e.participants, { userId, actualReduction: 0, pointsEarned: 0, participated: true }],
        };
      }),
    }));
    return true;
  },

  approveCarbon: async (approvalId, level, decision, comment) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return true;
  },
}));
