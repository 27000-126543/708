export type UserRole = 'employee' | 'building_admin' | 'charging_operator' | 'energy_manager' | 'management';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  buildingId?: string;
  stationIds?: string[];
  avatar?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

export interface PageResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SolarData {
  id: string;
  timestamp: string;
  irradiance: number;
  temperature: number;
  predictedPower: number;
  actualPower: number;
  efficiency: number;
  status: 'normal' | 'degraded' | 'fault';
}

export interface SolarForecast {
  date: string;
  hourlyData: {
    hour: number;
    irradiance: number;
    power: number;
  }[];
  totalPredicted: number;
  confidence: number;
}

export interface StorageData {
  id: string;
  timestamp: string;
  soc: number;
  voltage: number;
  current: number;
  temperature: number;
  power: number;
  status: 'charging' | 'discharging' | 'idle' | 'fault';
  health: number;
}

export interface StorageSchedule {
  id: string;
  startTime: string;
  endTime: string;
  action: 'charge' | 'discharge' | 'idle';
  power: number;
  reason: string;
  status: 'pending' | 'executing' | 'completed' | 'cancelled';
}

export interface ChargingStation {
  id: string;
  name: string;
  location: string;
  totalPorts: number;
  availablePorts: number;
  power: number;
  status: 'online' | 'offline' | 'maintenance';
}

export interface ChargingPort {
  id: string;
  stationId: string;
  portNumber: number;
  status: 'available' | 'occupied' | 'charging' | 'reserved' | 'fault';
  currentPower: number;
  userId?: string;
  reservedUntil?: string;
}

export interface ChargingReservation {
  id: string;
  userId: string;
  portId: string;
  stationId: string;
  startTime: string;
  endTime: string;
  recommendedSlot: boolean;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'expired';
  createdAt: string;
  expiresAt: string;
}

export interface Building {
  id: string;
  name: string;
  floors: number;
  area: number;
  type: 'office' | 'commercial' | 'industrial' | 'residential';
  location: { x: number; y: number };
}

export interface BuildingEnergyData {
  id: string;
  buildingId: string;
  timestamp: string;
  electricity: number;
  cooling: number;
  heating: number;
  total: number;
  perArea: number;
  trend: 'up' | 'down' | 'stable';
}

export interface EnergyAlert {
  id: string;
  buildingId: string;
  type: 'electricity' | 'cooling' | 'heating' | 'total';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  value: number;
  threshold: number;
  timestamp: string;
  status: 'open' | 'acknowledged' | 'resolved';
  workOrderId?: string;
}

export interface WorkOrder {
  id: string;
  alertId: string;
  buildingId: string;
  title: string;
  description: string;
  assignee: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  recommendations: string[];
  createdAt: string;
  completedAt?: string;
  creatorId?: string;
  assigneeId?: string;
  category?: string;
  energySavedMWh?: number;
  carbonReducedT?: number;
  reductionRegisteredAt?: string;
  carbonLogId?: string;
}

export interface CarbonEmission {
  id: string;
  date: string;
  sourceType: 'electricity' | 'gas' | 'heating' | 'cooling' | 'transport';
  energyConsumption: number;
  emissionFactor: number;
  emissionAmount: number;
  buildingId?: string;
  verified: boolean;
  offsetStatus?: 'none' | 'offset_pending' | 'offset_completed';
  offsetRecordId?: string;
}

export interface CarbonQuota {
  id: string;
  year: number;
  quarter: number;
  totalQuota: number;
  usedQuota: number;
  remainingQuota: number;
  status: 'normal' | 'warning' | 'exceeded' | 'auto_offset';
}

export interface CarbonApproval {
  id: string;
  quotaId: string;
  exceededAmount: number;
  currentLevel: number;
  status: 'pending' | 'approved' | 'rejected' | 'auto_offset';
  approvals: {
    level: number;
    role: string;
    roleName?: string;
    userId?: string;
    decision?: 'approve' | 'reject' | 'auto_offset';
    comment?: string;
    createdAt: string;
    deadline: string;
    decisionAt?: string;
  }[];
  createdAt: string;
  autoPurchaseAt?: string;
}

export interface CarbonOffsetRecord {
  id: string;
  approvalId: string;
  quotaId: string;
  exceededAmount: number;
  offsetAmount: number;
  carbonCreditsPurchased: number;
  unitPrice: number;
  totalCost: number;
  offsetAt: string;
  sourceType: 'auto_timeout' | 'manual_purchase';
  projectName?: string;
  transactionId?: string;
  remark?: string;
  remainingQuotaAfter: number;
  usageRateAfter: number;
}

export type CarbonAssetLogType =
  | 'quota_allocated'
  | 'emission_accounted'
  | 'approval_submitted'
  | 'approval_level_passed'
  | 'approval_approved'
  | 'approval_rejected'
  | 'auto_offset'
  | 'manual_offset'
  | 'reduction_from_workorder';

export interface CarbonAssetLog {
  id: string;
  year: number;
  quarter: number;
  periodLabel: string;
  type: CarbonAssetLogType;
  title: string;
  description: string;
  quotaChange: number;
  emissionChange: number;
  runningRemaining: number;
  runningUsageRate: number;
  refType: 'quota' | 'emission' | 'approval' | 'offset' | 'workorder';
  refId: string;
  operatorId?: string;
  operatorName?: string;
  createdAt: string;
}

export interface RetrofitProject {
  id: string;
  name: string;
  description: string;
  buildingId?: string;
  estimatedInvestment: number;
  estimatedSaving: number;
  roi: number;
  paybackPeriod: number;
  status: 'draft' | 'reviewing' | 'approved' | 'queued' | 'construction' | 'completed' | 'rejected';
  technicalReview?: {
    reviewer: string;
    comments: string;
    approved: boolean;
    reviewedAt: string;
  };
  constructionStart?: string;
  constructionEnd?: string;
  acceptanceAt?: string;
  actualSaving?: number;
  createdAt: string;
}

export interface DemandResponseEvent {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  targetLoadReduction: number;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  participants: {
    userId: string;
    buildingId?: string;
    actualReduction: number;
    pointsEarned: number;
    participated: boolean;
  }[];
  createdAt: string;
}

export interface UserPoints {
  userId: string;
  totalPoints: number;
  availablePoints: number;
  history: {
    id: string;
    eventId: string;
    points: number;
    type: 'earn' | 'redeem';
    description: string;
    createdAt: string;
  }[];
}

export interface SystemThreshold {
  id: string;
  name: string;
  category: 'energy' | 'carbon' | 'alert' | 'scheduling';
  key: string;
  value: number;
  unit: string;
  description: string;
  updatedAt: string;
  updatedBy: string;
}

export interface DashboardData {
  totalSolarPower: number;
  solarTrend: number;
  storageSoc: number;
  storageTrend: number;
  chargingUtilization: number;
  chargingTrend: number;
  buildingEnergy: number;
  buildingTrend: number;
  carbonEmission: number;
  carbonTrend: number;
  energySavingRate: number;
  savingTrend: number;
  solarForecast: SolarForecast;
  storageData: StorageData;
  buildingList: Building[];
  buildingEnergyData: BuildingEnergyData[];
  carbonTrendData: { date: string; emission: number; quota: number }[];
  chargingStations: ChargingStation[];
  chargingPorts: ChargingPort[];
  recentAlerts: EnergyAlert[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const roleNames: Record<UserRole, string> = {
  employee: '普通员工',
  building_admin: '楼宇管理员',
  charging_operator: '充电桩运营商',
  energy_manager: '能效主管',
  management: '管理层',
};

export const rolePermissions: Record<UserRole, string[]> = {
  employee: ['charging:view', 'charging:reserve', 'demand:view', 'demand:participate'],
  building_admin: ['building:view', 'building:manage', 'alert:view', 'alert:manage', 'workorder:manage'],
  charging_operator: ['charging:view', 'charging:manage', 'charging:station'],
  energy_manager: ['solar:view', 'solar:manage', 'storage:view', 'storage:manage', 'building:view', 'carbon:view', 'carbon:approve', 'retrofit:view', 'retrofit:manage', 'threshold:view'],
  management: ['*'],
};
