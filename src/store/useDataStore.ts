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
  CarbonApproval,
  StorageSchedule,
  CarbonOffsetRecord,
  CarbonAssetLog,
  CarbonAssetLogType,
} from '../../shared/types';
import {
  generateDashboardData,
  generateSolarForecast,
  generateStorageData,
  generateBuildingEnergyData,
  generateChargingPorts,
  generateReservations,
  generateWorkOrders,
  generateRecentAlerts,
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

const WORKORDERS_KEY = 'park_workorders';
const RESERVATIONS_KEY = 'park_reservations';
const PORTS_KEY = 'park_ports';
export const CARBONAPPROVALS_KEY = 'park_carbon_approvals';
export const CARBONOFFSETS_KEY = 'park_carbon_offsets';
export const CARBONLOGS_KEY = 'park_carbon_logs';
export const CARBONQUOTA_KEY = 'park_carbon_quota';

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {}
  return fallback;
};

const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const API_BASE = '/api/carbon';
const syncToApi = async (path: string, data: any) => {
  try {
    fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch(() => {});
  } catch {}
};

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
  carbonApprovals: CarbonApproval[];
  carbonOffsetRecords: CarbonOffsetRecord[];
  carbonAssetLogs: CarbonAssetLog[];
  isLoading: boolean;
  lastUpdate: number;
  currentUserId: string | null;
  setCurrentUser: (userId: string | null) => void;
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
  expireReservation: (reservationId: string) => void;
  checkExpiredReservations: () => void;
  updateAlertStatus: (alertId: string, status: EnergyAlert['status']) => Promise<boolean>;
  createWorkOrder: (data: Omit<WorkOrder, 'id' | 'createdAt'>) => Promise<boolean>;
  updateWorkOrder: (orderId: string, updates: Partial<WorkOrder>) => Promise<boolean>;
  registerWorkOrderReduction: (orderId: string, energySavedMWh: number, carbonReducedT: number) => Promise<boolean>;
  syncCarbonToApi: () => void;
  updateThreshold: (id: string, value: number) => Promise<boolean>;
  participateDemandEvent: (eventId: string, userId: string) => Promise<boolean>;
  approveCarbon: (approvalId: string, level: number, decision: 'approve' | 'reject', comment?: string) => Promise<boolean>;
  checkCarbonApprovalsTimeout: () => void;
  setCarbonApprovalOffset: (approvalId: string, offsetMs: number) => void;
  ensureCarbonQuota: () => void;
  checkAndInitCarbonApproval: () => CarbonApproval | null;
  addCarbonAssetLog: (payload: Omit<CarbonAssetLog, 'id' | 'createdAt' | 'year' | 'quarter' | 'periodLabel' | 'runningRemaining' | 'runningUsageRate'> & { year?: number; quarter?: number }) => void;
  performCarbonOffset: (approvalId: string, sourceType: 'auto_timeout' | 'manual_purchase') => CarbonOffsetRecord | null;
  getFilteredCarbonLogs: (options?: { quarter?: string; type?: CarbonAssetLogType }) => { logs: CarbonAssetLog[]; summaryRemaining: number; summaryUsageRate: number };
  updateCarbonQuotaStatus: () => void;
  manualPurchaseCarbonCredits: (tons: number, unitPrice?: number) => CarbonOffsetRecord | null;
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
  chargingPorts: loadFromStorage<ChargingPort[]>(PORTS_KEY, []),
  chargingReservations: loadFromStorage<ChargingReservation[]>(RESERVATIONS_KEY, []),
  energyAlerts: [],
  workOrders: loadFromStorage<WorkOrder[]>(WORKORDERS_KEY, []),
  carbonQuota: (() => {
    try {
      const stored = localStorage.getItem(CARBONQUOTA_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return mockCarbonQuota;
  })(),
  carbonEmissions: [],
  retrofitProjects: mockRetrofitProjects,
  demandEvents: mockDemandEvents,
  systemThresholds: mockSystemThresholds,
  users: mockUsers,
  carbonApprovals: loadFromStorage<CarbonApproval[]>(CARBONAPPROVALS_KEY, []),
  carbonOffsetRecords: loadFromStorage<CarbonOffsetRecord[]>(CARBONOFFSETS_KEY, []),
  carbonAssetLogs: loadFromStorage<CarbonAssetLog[]>(CARBONLOGS_KEY, []),
  isLoading: false,
  lastUpdate: 0,
  currentUserId: (() => {
    try {
      return localStorage.getItem('currentUserId');
    } catch {
      return null;
    }
  })(),
  setCurrentUser: (userId) => set({ currentUserId: userId }),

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
    const { buildings, workOrders } = get();
    const energyData = generateBuildingEnergyData(buildings);
    const alerts = generateRecentAlerts(buildings);
    let orders = workOrders;
    if (orders.length === 0) {
      orders = generateWorkOrders(alerts);
      saveToStorage(WORKORDERS_KEY, orders);
    }
    set({
      buildingEnergyData: energyData,
      energyAlerts: alerts,
      workOrders: orders,
      isLoading: false,
    });
  },

  fetchChargingData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const { chargingStations, chargingPorts, chargingReservations } = get();
    let ports = chargingPorts;
    let reservations = chargingReservations;
    if (ports.length === 0) {
      ports = generateChargingPorts(chargingStations);
      saveToStorage(PORTS_KEY, ports);
    }
    if (reservations.length === 0) {
      reservations = generateReservations();
      saveToStorage(RESERVATIONS_KEY, reservations);
    }
    set({
      chargingPorts: ports,
      chargingReservations: reservations,
      isLoading: false,
    });
    setTimeout(() => get().checkExpiredReservations(), 100);
  },

  fetchCarbonData: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const s0 = get();
    let quota = s0.carbonQuota || mockCarbonQuota;
    quota = {
      ...quota,
      remainingQuota: quota.totalQuota - quota.usedQuota,
      status: (() => {
        if (quota.status === 'auto_offset') return 'auto_offset';
        const rate = (quota.usedQuota / quota.totalQuota) * 100;
        if (rate > 100) return 'exceeded';
        if (rate >= 90) return 'warning';
        return 'normal';
      })(),
    };
    saveToStorage(CARBONQUOTA_KEY, quota);

    const emissions = loadFromStorage<CarbonEmission[]>('park_carbon_emissions', null) || generateCarbonEmissions();

    // 初始化碳资产流水：如果没有就生成初始记录（配额分配 + 历史排放）
    let logs = s0.carbonAssetLogs;
    if (logs.length === 0) {
      const now = new Date();
      const year = now.getFullYear();
      const quarter = Math.floor(now.getMonth() / 3) + 1;
      const periodLabel = `${year}年Q${quarter}`;
      let runningRemaining = quota.totalQuota;
      let runningUsed = 0;
      logs = [
        {
          id: `log-${Date.now()}-01`,
          year, quarter, periodLabel,
          type: 'quota_allocated',
          title: `${periodLabel} 配额下发`,
          description: `园区季度碳配额共计 ${quota.totalQuota.toFixed(0)} tCO₂，已按园区能耗结构分配`,
          quotaChange: quota.totalQuota,
          emissionChange: 0,
          runningRemaining: quota.totalQuota,
          runningUsageRate: 0,
          refType: 'quota',
          refId: quota.id,
          operatorId: 'system',
          operatorName: '系统初始化',
          createdAt: new Date(now.getTime() - 86400000 * 80).toISOString(),
        },
        ...emissions.slice(0, 12).map((em, i) => {
          runningUsed += em.emissionAmount;
          runningRemaining = quota.totalQuota - runningUsed;
          const usageRate = Math.min(999, (runningUsed / quota.totalQuota) * 100);
          return {
            id: `log-${Date.now()}-em-${i}`,
            year, quarter, periodLabel,
            type: 'emission_accounted' as const,
            title: `${em.date} ${em.sourceType} 排放核算`,
            description: `基于能耗自动核算，排放 ${em.emissionAmount.toFixed(2)} tCO₂，能耗 ${em.energyConsumption.toFixed(1)} kWh`,
            quotaChange: 0,
            emissionChange: em.emissionAmount,
            runningRemaining,
            runningUsageRate: usageRate,
            refType: 'emission' as const,
            refId: em.id,
            operatorId: 'system',
            operatorName: '系统核算',
            createdAt: new Date(now.getTime() - 86400000 * (60 - i)).toISOString(),
          };
        }),
      ];
      saveToStorage(CARBONLOGS_KEY, logs);
    }

    let approvals = s0.carbonApprovals;
    if (approvals.length === 0 && quota.status === 'exceeded') {
      const exceededAmount = quota.usedQuota - quota.totalQuota;
      const approvalLevels = [
        { level: 1, role: '能效主管', roleKey: 'energy_manager' },
        { level: 2, role: '绿色认证委员会', roleKey: 'green_committee' },
        { level: 3, role: '管理层', roleKey: 'management' },
      ];
      approvals = [
        {
          id: `approval-${Date.now()}`,
          quotaId: quota.id,
          exceededAmount,
          currentLevel: 1,
          status: 'pending',
          approvals: approvalLevels.map((level, idx) => ({
            level: level.level,
            role: level.roleKey,
            roleName: level.role,
            userId: idx === 0 ? 'manager-001' : undefined,
            decision: undefined,
            comment: undefined,
            createdAt: new Date().toISOString(),
            deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          })),
          createdAt: new Date().toISOString(),
        },
      ];
      saveToStorage(CARBONAPPROVALS_KEY, approvals);
    }

    saveToStorage('park_carbon_emissions', emissions);
    set({
      carbonQuota: quota,
      carbonEmissions: emissions,
      carbonApprovals: approvals,
      carbonAssetLogs: logs,
      isLoading: false,
    });
    setTimeout(() => get().checkCarbonApprovalsTimeout(), 200);
  },

  ensureCarbonQuota: () => {
    const s0 = get();
    if (!s0.carbonQuota) {
      set({ carbonQuota: mockCarbonQuota });
      saveToStorage(CARBONQUOTA_KEY, mockCarbonQuota);
    }
  },

  updateCarbonQuotaStatus: () => {
    set((state) => {
      if (!state.carbonQuota) return {};
      const q = state.carbonQuota;
      const rate = (q.usedQuota / q.totalQuota) * 100;
      const status = q.status === 'auto_offset' ? 'auto_offset' : rate > 100 ? 'exceeded' : rate >= 90 ? 'warning' : 'normal';
      const remaining = q.totalQuota - q.usedQuota;
      const newQuota = { ...q, status, remainingQuota: remaining };
      saveToStorage(CARBONQUOTA_KEY, newQuota);
      return { carbonQuota: newQuota };
    });
  },

  checkAndInitCarbonApproval: () => {
    const s0 = get();
    if (!s0.carbonQuota) return null;
    s0.updateCarbonQuotaStatus();
    const quota = get().carbonQuota;
    if (!quota || quota.status !== 'exceeded') return null;
    // 已存在未处理完的审批就返回
    const existing = s0.carbonApprovals.find((a) => a.status === 'pending');
    if (existing) return existing;

    const exceededAmount = Math.max(0, quota.usedQuota - quota.totalQuota);
    const approvalLevels = [
      { level: 1, role: '能效主管', roleKey: 'energy_manager' },
      { level: 2, role: '绿色认证委员会', roleKey: 'green_committee' },
      { level: 3, role: '管理层', roleKey: 'management' },
    ];
    const now = new Date();
    const approval: CarbonApproval = {
      id: `approval-${now.getTime()}`,
      quotaId: quota.id,
      exceededAmount,
      currentLevel: 1,
      status: 'pending',
      approvals: approvalLevels.map((level) => ({
        level: level.level,
        role: level.roleKey,
        roleName: level.role,
        userId: level.level === 1 ? 'manager-001' : undefined,
        decision: undefined,
        comment: undefined,
        createdAt: now.toISOString(),
        deadline: new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString(),
      })),
      createdAt: now.toISOString(),
    };
    set((state) => {
      const newApprovals = [...state.carbonApprovals, approval];
      saveToStorage(CARBONAPPROVALS_KEY, newApprovals);
      return { carbonApprovals: newApprovals };
    });

    get().addCarbonAssetLog({
      type: 'approval_submitted',
      title: '超配额审批已发起',
      description: `本季度配额使用率 ${((quota.usedQuota / quota.totalQuota) * 100).toFixed(1)}%，超 ${exceededAmount.toFixed(2)} tCO₂，进入三级审批`,
      quotaChange: 0,
      emissionChange: 0,
      refType: 'approval',
      refId: approval.id,
      operatorId: 'system',
      operatorName: '系统触发',
    });
    get().syncCarbonToApi();
    return approval;
  },

  addCarbonAssetLog: (payload) => {
    set((state) => {
      if (!state.carbonQuota) return {};
      const now = new Date();
      const year = payload.year ?? now.getFullYear();
      const quarter = payload.quarter ?? Math.floor(now.getMonth() / 3) + 1;
      const periodLabel = `${year}年Q${quarter}`;
      const currentTotal = state.carbonQuota.totalQuota;
      const totalEmissionChangeSoFar = state.carbonAssetLogs.reduce((sum, l) => sum + l.emissionChange, 0) + payload.emissionChange;
      const totalQuotaChangeSoFar = state.carbonAssetLogs.reduce((sum, l) => sum + l.quotaChange, 0) + payload.quotaChange;
      const remaining = Math.max(0, totalQuotaChangeSoFar - totalEmissionChangeSoFar);
      const usageRate = totalQuotaChangeSoFar > 0 ? Math.min(9999, (totalEmissionChangeSoFar / totalQuotaChangeSoFar) * 100) : 0;
      const log: CarbonAssetLog = {
        id: `log-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        year,
        quarter,
        periodLabel,
        type: payload.type,
        title: payload.title,
        description: payload.description,
        quotaChange: payload.quotaChange,
        emissionChange: payload.emissionChange,
        runningRemaining: remaining,
        runningUsageRate: usageRate,
        refType: payload.refType,
        refId: payload.refId,
        operatorId: payload.operatorId || state.currentUserId || undefined,
        operatorName: payload.operatorName,
        createdAt: now.toISOString(),
      };
      const newLogs = [...state.carbonAssetLogs, log];
      saveToStorage(CARBONLOGS_KEY, newLogs);
      return { carbonAssetLogs: newLogs };
    });
  },

  performCarbonOffset: (approvalId, sourceType) => {
    let result: CarbonOffsetRecord | null = null;
    set((state) => {
      const approval = state.carbonApprovals.find((a) => a.id === approvalId);
      if (!approval || approval.status === 'approved' || approval.status === 'rejected') return {};
      if (!state.carbonQuota) return {};
      const quota = state.carbonQuota;
      const now = new Date();
      const exceededTons = Math.max(0, approval.exceededAmount);
      const unitPrice = 180;
      const credits = Math.ceil(exceededTons * 1.05);
      const totalCost = credits * unitPrice;
      const offsetAmount = credits;
      const remainingAfter = quota.totalQuota - quota.usedQuota + credits;
      const usageRateAfter = (quota.usedQuota / (quota.totalQuota + credits)) * 100;

      const record: CarbonOffsetRecord = {
        id: `offset-${now.getTime()}`,
        approvalId,
        quotaId: quota.id,
        exceededAmount: exceededTons,
        offsetAmount,
        carbonCreditsPurchased: credits,
        unitPrice,
        totalCost,
        offsetAt: now.toISOString(),
        sourceType,
        projectName: '云南风电+竹林碳汇组合项目',
        transactionId: `TX-${now.getTime()}`,
        remark: sourceType === 'auto_timeout' ? '48小时无人处理，系统自动购碳抵消' : '管理层手动购碳',
        remainingQuotaAfter: remainingAfter,
        usageRateAfter,
      };
      result = record;

      const newApprovals = state.carbonApprovals.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: 'auto_offset' as const,
              autoPurchaseAt: now.toISOString(),
              approvals: a.approvals.map((ap) =>
                !ap.decision
                  ? { ...ap, decision: 'auto_offset' as const, decisionAt: now.toISOString(), comment: '系统自动购碳抵消' }
                  : ap
              ),
            }
          : a
      );
      const newQuota = {
        ...quota,
        totalQuota: quota.totalQuota + credits,
        remainingQuota: remainingAfter,
        status: 'auto_offset' as const,
      };
      const newOffsets = [...state.carbonOffsetRecords, record];

      const newEmissions = state.carbonEmissions.map((e) => {
        if (!e.offsetStatus || e.offsetStatus === 'none') {
          return { ...e, offsetStatus: 'offset_completed' as const, offsetRecordId: record.id };
        }
        return e;
      });
      saveToStorage('park_carbon_emissions', newEmissions);

      saveToStorage(CARBONAPPROVALS_KEY, newApprovals);
      saveToStorage(CARBONQUOTA_KEY, newQuota);
      saveToStorage(CARBONOFFSETS_KEY, newOffsets);

      return {
        carbonApprovals: newApprovals,
        carbonQuota: newQuota,
        carbonOffsetRecords: newOffsets,
        carbonEmissions: newEmissions,
      };
    });

    if (result) {
      get().addCarbonAssetLog({
        type: sourceType === 'auto_timeout' ? 'auto_offset' : 'manual_offset',
        title: sourceType === 'auto_timeout' ? '48小时无人处理 系统自动购碳抵消' : '手动购碳抵消',
        description: `超 ${result.exceededAmount.toFixed(2)} tCO₂，购入 ${result.carbonCreditsPurchased} t碳信用，单价 ¥${result.unitPrice}/t，合计 ¥${result.totalCost.toLocaleString()}`,
        quotaChange: result.carbonCreditsPurchased,
        emissionChange: 0,
        refType: 'offset',
        refId: result.id,
        operatorId: sourceType === 'auto_timeout' ? 'system' : get().currentUserId || undefined,
        operatorName: sourceType === 'auto_timeout' ? '系统自动处理' : undefined,
      });
    }
    get().syncCarbonToApi();
    return result;
  },

  manualPurchaseCarbonCredits: (tons, unitPrice = 180) => {
    let result: CarbonOffsetRecord | null = null;
    set((state) => {
      if (!state.carbonQuota) return {};
      const quota = state.carbonQuota;
      const now = new Date();
      const exceededTons = Math.max(0, quota.usedQuota - quota.totalQuota);
      const credits = Math.max(1, Math.ceil(tons));
      const totalCost = credits * unitPrice;
      const remainingAfter = quota.totalQuota - quota.usedQuota + credits;
      const usageRateAfter = (quota.usedQuota / (quota.totalQuota + credits)) * 100;

      const record: CarbonOffsetRecord = {
        id: `offset-${now.getTime()}`,
        approvalId: 'manual',
        quotaId: quota.id,
        exceededAmount: exceededTons,
        offsetAmount: credits,
        carbonCreditsPurchased: credits,
        unitPrice,
        totalCost,
        offsetAt: now.toISOString(),
        sourceType: 'manual_purchase',
        projectName: '云南风电+竹林碳汇组合项目',
        transactionId: `TX-${now.getTime()}`,
        remark: '管理层手动购碳',
        remainingQuotaAfter: remainingAfter,
        usageRateAfter,
      };
      result = record;
      const newQuota = {
        ...quota,
        totalQuota: quota.totalQuota + credits,
        remainingQuota: remainingAfter,
        status: 'auto_offset' as const,
      };
      const newOffsets = [...state.carbonOffsetRecords, record];

      const newEmissions = state.carbonEmissions.map((e) => {
        if (!e.offsetStatus || e.offsetStatus === 'none') {
          return { ...e, offsetStatus: 'offset_completed' as const, offsetRecordId: record.id };
        }
        return e;
      });
      saveToStorage('park_carbon_emissions', newEmissions);

      saveToStorage(CARBONQUOTA_KEY, newQuota);
      saveToStorage(CARBONOFFSETS_KEY, newOffsets);
      return { carbonQuota: newQuota, carbonOffsetRecords: newOffsets, carbonEmissions: newEmissions };
    });
    if (result) {
      get().addCarbonAssetLog({
        type: 'manual_offset',
        title: '管理层手动购碳',
        description: `购入 ${result.carbonCreditsPurchased} t碳信用，单价 ¥${result.unitPrice}/t，合计 ¥${result.totalCost.toLocaleString()}`,
        quotaChange: result.carbonCreditsPurchased,
        emissionChange: 0,
        refType: 'offset',
        refId: result.id,
      });
    }
    get().syncCarbonToApi();
    return result;
  },

  getFilteredCarbonLogs: (options) => {
    const { carbonAssetLogs, carbonQuota } = get();
    const filtered = carbonAssetLogs
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((l) => {
        if (options?.quarter && l.periodLabel !== options.quarter) return false;
        if (options?.type && l.type !== options.type) return false;
        return true;
      });
    const totalQuotaChange = filtered.reduce((s, l) => s + l.quotaChange, 0);
    const totalEmission = filtered.reduce((s, l) => s + l.emissionChange, 0);
    const summaryRemaining = Math.max(0, totalQuotaChange - totalEmission);
    const summaryUsageRate = totalQuotaChange > 0 ? Math.min(9999, (totalEmission / totalQuotaChange) * 100) : 0;
    return { logs: filtered, summaryRemaining, summaryUsageRate };
  },

  registerWorkOrderReduction: async (orderId, energySavedMWh, carbonReducedT) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    let created = false;
    set((state) => {
      const order = state.workOrders.find((o) => o.id === orderId);
      if (!order) return {};
      const now = new Date();
      const logId = `log-${now.getTime()}-wo`;
      const updatedOrder: WorkOrder = {
        ...order,
        status: 'completed',
        completedAt: order.completedAt || now.toISOString(),
        energySavedMWh,
        carbonReducedT,
        reductionRegisteredAt: now.toISOString(),
        carbonLogId: logId,
      };
      const newOrders = state.workOrders.map((o) => (o.id === orderId ? updatedOrder : o));
      saveToStorage(WORKORDERS_KEY, newOrders);

      // 碳资产流水：负排放（减排贡献）
      let newLogs = state.carbonAssetLogs;
      let newQuota = state.carbonQuota;
      if (state.carbonQuota && carbonReducedT > 0) {
        const quota = state.carbonQuota;
        const newUsed = Math.max(0, quota.usedQuota - carbonReducedT);
        const remaining = quota.totalQuota - newUsed;
        const usageRate = (newUsed / quota.totalQuota) * 100;
        newQuota = {
          ...quota,
          usedQuota: newUsed,
          remainingQuota: remaining,
          status: quota.status === 'auto_offset' ? 'auto_offset' : usageRate > 100 ? 'exceeded' : usageRate >= 90 ? 'warning' : 'normal',
        };
        const year = now.getFullYear();
        const quarter = Math.floor(now.getMonth() / 3) + 1;
        const periodLabel = `${year}年Q${quarter}`;
        const totalQuotaChange = newLogs.reduce((s, l) => s + l.quotaChange, 0);
        const totalEmission = Math.max(0, newLogs.reduce((s, l) => s + l.emissionChange, 0) - carbonReducedT);
        const runningRemaining = Math.max(0, totalQuotaChange - totalEmission);
        const runningUsageRate = totalQuotaChange > 0 ? Math.min(9999, (totalEmission / totalQuotaChange) * 100) : 0;
        newLogs = [
          ...newLogs,
          {
            id: logId,
            year, quarter, periodLabel,
            type: 'reduction_from_workorder' as const,
            title: `能效工单减排 ${order.title}`,
            description: `完成后预计节能 ${energySavedMWh.toFixed(2)} MWh，减排 ${carbonReducedT.toFixed(2)} tCO₂`,
            quotaChange: 0,
            emissionChange: -carbonReducedT,
            runningRemaining,
            runningUsageRate,
            refType: 'workorder' as const,
            refId: orderId,
            operatorId: state.currentUserId || undefined,
            createdAt: now.toISOString(),
          },
        ];
        saveToStorage(CARBONLOGS_KEY, newLogs);
        saveToStorage(CARBONQUOTA_KEY, newQuota);
      }
      created = true;
      return { workOrders: newOrders, carbonAssetLogs: newLogs, carbonQuota: newQuota };
    });
    if (created) get().syncCarbonToApi();
    return created;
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
    const { currentUserId } = get();
    if (!currentUserId) return false;
    const newReservation: ChargingReservation = {
      id: `res-${Date.now()}`,
      userId: currentUserId,
      ...data,
      recommendedSlot: false,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
    set((state) => {
      const newReservations = [...state.chargingReservations, newReservation];
      const newPorts = state.chargingPorts.map((p) =>
        p.id === data.portId ? { ...p, status: 'reserved' as const } : p
      );
      saveToStorage(RESERVATIONS_KEY, newReservations);
      saveToStorage(PORTS_KEY, newPorts);
      return {
        chargingReservations: newReservations,
        chargingPorts: newPorts,
      };
    });
    setTimeout(() => get().checkExpiredReservations(), 1000);
    return true;
  },

  cancelReservation: async (reservationId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => {
      const reservation = state.chargingReservations.find((r) => r.id === reservationId);
      const newReservations = state.chargingReservations.map((r) =>
        r.id === reservationId ? { ...r, status: 'cancelled' as const } : r
      );
      const newPorts = reservation
        ? state.chargingPorts.map((p) =>
            p.id === reservation.portId && p.status === 'reserved' ? { ...p, status: 'available' as const } : p
          )
        : state.chargingPorts;
      saveToStorage(RESERVATIONS_KEY, newReservations);
      saveToStorage(PORTS_KEY, newPorts);
      return {
        chargingReservations: newReservations,
        chargingPorts: newPorts,
      };
    });
    return true;
  },

  expireReservation: (reservationId) => {
    set((state) => {
      const reservation = state.chargingReservations.find((r) => r.id === reservationId);
      if (!reservation || reservation.status !== 'pending') return {};
      const newReservations = state.chargingReservations.map((r) =>
        r.id === reservationId ? { ...r, status: 'expired' as const } : r
      );
      const newPorts = state.chargingPorts.map((p) =>
        p.id === reservation.portId && p.status === 'reserved' ? { ...p, status: 'available' as const } : p
      );
      saveToStorage(RESERVATIONS_KEY, newReservations);
      saveToStorage(PORTS_KEY, newPorts);
      return {
        chargingReservations: newReservations,
        chargingPorts: newPorts,
      };
    });
  },

  checkExpiredReservations: () => {
    const { chargingReservations } = get();
    const now = new Date().getTime();
    chargingReservations.forEach((r) => {
      if (r.status === 'pending' && new Date(r.expiresAt).getTime() <= now) {
        get().expireReservation(r.id);
      } else if (r.status === 'pending') {
        const delay = new Date(r.expiresAt).getTime() - now;
        if (delay < 60000) {
          setTimeout(() => get().expireReservation(r.id), delay + 100);
        }
      }
    });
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
    const { currentUserId } = get();
    const newWorkOrder: WorkOrder = {
      id: `wo-${Date.now()}`,
      ...data,
      status: data.status || 'pending',
      creatorId: currentUserId || undefined,
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const newOrders = [...state.workOrders, newWorkOrder];
      saveToStorage(WORKORDERS_KEY, newOrders);
      return {
        workOrders: newOrders,
      };
    });
    return true;
  },

  updateWorkOrder: async (orderId, updates) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    set((state) => {
      const newOrders = state.workOrders.map((o) =>
        o.id === orderId ? { ...o, ...updates } : o
      );
      saveToStorage(WORKORDERS_KEY, newOrders);
      return { workOrders: newOrders };
    });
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
    set((state) => {
      const newApprovals = state.carbonApprovals.map((approval) => {
        if (approval.id !== approvalId) return approval;
        const updatedApprovals = approval.approvals.map((a) =>
          a.level === level
            ? { ...a, decision, comment, decisionAt: new Date().toISOString() }
            : a
        );
        let newCurrentLevel = approval.currentLevel;
        let newStatus = approval.status;

        if (decision === 'reject') {
          newStatus = 'rejected';
        } else if (decision === 'approve') {
          if (level < 3) {
            newCurrentLevel = level + 1;
          } else {
            newStatus = 'approved';
          }
        }

        return {
          ...approval,
          approvals: updatedApprovals,
          currentLevel: newCurrentLevel,
          status: newStatus,
        };
      });
      saveToStorage(CARBONAPPROVALS_KEY, newApprovals);
      return { carbonApprovals: newApprovals };
    });

    const approval = get().carbonApprovals.find((a) => a.id === approvalId);
    if (approval) {
      const levelInfo = approval.approvals.find((a) => a.level === level);
      if (decision === 'approve' && level < 3) {
        get().addCarbonAssetLog({
          type: 'approval_level_passed',
          title: `${levelInfo?.roleName || `第${level}级`} 审批通过`,
          description: comment || `已进入下一级审批（当前：第 ${level + 1} 级）`,
          quotaChange: 0,
          emissionChange: 0,
          refType: 'approval',
          refId: approvalId,
        });
      } else if (decision === 'approve' && level === 3) {
        get().addCarbonAssetLog({
          type: 'approval_approved',
          title: '三级审批全部通过',
          description: comment || `管理层最终批准，流程闭环`,
          quotaChange: 0,
          emissionChange: 0,
          refType: 'approval',
          refId: approvalId,
        });
      } else if (decision === 'reject') {
        get().addCarbonAssetLog({
          type: 'approval_rejected',
          title: `${levelInfo?.roleName || `第${level}级`} 审批驳回`,
          description: comment || '审批被驳回，流程终止',
          quotaChange: 0,
          emissionChange: 0,
          refType: 'approval',
          refId: approvalId,
        });
      }
    }
    get().syncCarbonToApi();
    return true;
  },

  checkCarbonApprovalsTimeout: () => {
    const { carbonApprovals } = get();
    const now = new Date().getTime();
    carbonApprovals.forEach((approval) => {
      if (approval.status !== 'pending') return;
      const currentApproval = approval.approvals.find(
        (a) => a.level === approval.currentLevel
      );
      if (!currentApproval) return;
      const deadline = new Date(currentApproval.deadline).getTime();
      if (deadline <= now) {
        get().performCarbonOffset(approval.id, 'auto_timeout');
      } else {
        const delay = deadline - now;
        if (delay < 60000) {
          setTimeout(() => get().checkCarbonApprovalsTimeout(), delay + 500);
        }
      }
    });
  },

  setCarbonApprovalOffset: (approvalId, offsetMs) => {
    set((state) => {
      const newApprovals = state.carbonApprovals.map((approval) => {
        if (approval.id !== approvalId) return approval;
        return {
          ...approval,
          approvals: approval.approvals.map((a) => ({
            ...a,
            deadline: new Date(new Date(a.deadline).getTime() + offsetMs).toISOString(),
          })),
        };
      });
      saveToStorage(CARBONAPPROVALS_KEY, newApprovals);
      return { carbonApprovals: newApprovals };
    });
    setTimeout(() => get().checkCarbonApprovalsTimeout(), 500);
  },

  syncCarbonToApi: () => {
    const { carbonApprovals, carbonQuota, carbonOffsetRecords, carbonAssetLogs } = get();
    syncToApi('/approvals', carbonApprovals);
    syncToApi('/quota', carbonQuota);
    syncToApi('/offsets', carbonOffsetRecords);
    syncToApi('/logs', carbonAssetLogs);
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('auth-change', ((e: CustomEvent) => {
    const { userId } = e.detail || {};
    useDataStore.getState().setCurrentUser(userId);
  }) as EventListener);
  setTimeout(() => {
    try {
      const saved = localStorage.getItem('currentUserId');
      if (saved) useDataStore.getState().setCurrentUser(saved);
    } catch {}
  }, 0);
  (window as any).__dataStore = useDataStore;
}
