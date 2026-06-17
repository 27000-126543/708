import { v4 as uuidv4 } from 'uuid';
import type {
  User,
  Building,
  ChargingStation,
  ChargingPort,
  SolarForecast,
  StorageData,
  BuildingEnergyData,
  EnergyAlert,
  DashboardData,
  SystemThreshold,
  CarbonQuota,
  CarbonEmission,
  RetrofitProject,
  DemandResponseEvent,
  WorkOrder,
  ChargingReservation,
} from '../../shared/types';

export const mockUsers: User[] = [
  {
    id: 'admin-001',
    username: 'admin',
    name: '张管理',
    role: 'management',
    email: 'admin@park.com',
    phone: '13800138000',
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'manager-001',
    username: 'energy_manager',
    name: '李能效',
    role: 'energy_manager',
    email: 'energy@park.com',
    phone: '13800138001',
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'building-001',
    username: 'building_admin',
    name: '王楼宇',
    role: 'building_admin',
    email: 'building@park.com',
    phone: '13800138002',
    buildingId: 'bld-001',
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'charging-001',
    username: 'charging_op',
    name: '赵充电',
    role: 'charging_operator',
    email: 'charging@park.com',
    phone: '13800138003',
    stationIds: ['stn-001', 'stn-002'],
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'emp-001',
    username: 'employee1',
    name: '刘员工',
    role: 'employee',
    email: 'emp1@park.com',
    phone: '13800138004',
    status: 'active',
    createdAt: '2025-01-01T00:00:00Z',
  },
];

export const mockBuildings: Building[] = [
  { id: 'bld-001', name: '创新大厦A座', floors: 25, area: 25000, type: 'office', location: { x: 100, y: 100 } },
  { id: 'bld-002', name: '创新大厦B座', floors: 20, area: 20000, type: 'office', location: { x: 250, y: 100 } },
  { id: 'bld-003', name: '研发中心', floors: 15, area: 18000, type: 'office', location: { x: 400, y: 100 } },
  { id: 'bld-004', name: '商业综合体', floors: 8, area: 30000, type: 'commercial', location: { x: 100, y: 280 } },
  { id: 'bld-005', name: '生产车间1号', floors: 3, area: 15000, type: 'industrial', location: { x: 280, y: 280 } },
  { id: 'bld-006', name: '生产车间2号', floors: 3, area: 15000, type: 'industrial', location: { x: 450, y: 280 } },
  { id: 'bld-007', name: '人才公寓', floors: 18, area: 22000, type: 'residential', location: { x: 180, y: 430 } },
  { id: 'bld-008', name: '专家楼', floors: 12, area: 12000, type: 'residential', location: { x: 380, y: 430 } },
];

export const mockChargingStations: ChargingStation[] = [
  { id: 'stn-001', name: '东区充电站', location: '创新大厦A座东侧', totalPorts: 20, availablePorts: 8, power: 120, status: 'online' },
  { id: 'stn-002', name: '西区充电站', location: '研发中心西侧', totalPorts: 16, availablePorts: 5, power: 120, status: 'online' },
  { id: 'stn-003', name: '南区充电站', location: '商业综合体南侧', totalPorts: 24, availablePorts: 12, power: 120, status: 'online' },
  { id: 'stn-004', name: '北区充电站', location: '生产车间北侧', totalPorts: 12, availablePorts: 3, power: 180, status: 'maintenance' },
];

export const generateChargingPorts = (stations: ChargingStation[]): ChargingPort[] => {
  const ports: ChargingPort[] = [];
  const statuses: ChargingPort['status'][] = ['available', 'occupied', 'charging', 'reserved', 'fault'];
  stations.forEach((station) => {
    for (let i = 1; i <= station.totalPorts; i++) {
      const rand = Math.random();
      let status: ChargingPort['status'];
      if (rand < 0.4) status = 'available';
      else if (rand < 0.65) status = 'charging';
      else if (rand < 0.85) status = 'occupied';
      else if (rand < 0.95) status = 'reserved';
      else status = 'fault';

      ports.push({
        id: `port-${station.id}-${i}`,
        stationId: station.id,
        portNumber: i,
        status,
        currentPower: status === 'charging' ? Math.round(Math.random() * 60 + 30) : 0,
      });
    }
  });
  return ports;
};

export const generateSolarForecast = (): SolarForecast => {
  const hourlyData: { hour: number; irradiance: number; power: number }[] = [];
  for (let h = 0; h < 24; h++) {
    let irradiance = 0;
    if (h >= 6 && h <= 18) {
      const hourFactor = Math.sin(((h - 6) / 12) * Math.PI);
      irradiance = Math.round(hourFactor * 800 + Math.random() * 100);
    }
    const power = Math.round(irradiance * 0.85 * 1.2);
    hourlyData.push({ hour: h, irradiance, power });
  }
  const totalPredicted = hourlyData.reduce((sum, d) => sum + d.power, 0);
  return {
    date: new Date().toISOString().split('T')[0],
    hourlyData,
    totalPredicted,
    confidence: 85 + Math.random() * 10,
  };
};

export const generateStorageData = (): StorageData => ({
  id: uuidv4(),
  timestamp: new Date().toISOString(),
  soc: Math.round(45 + Math.random() * 35),
  voltage: 650 + Math.random() * 50,
  current: Math.round((Math.random() - 0.5) * 200),
  temperature: 25 + Math.random() * 15,
  power: Math.round((Math.random() - 0.5) * 500),
  status: Math.random() > 0.8 ? 'idle' : Math.random() > 0.5 ? 'charging' : 'discharging',
  health: 92 + Math.random() * 8,
});

export const generateBuildingEnergyData = (buildings: Building[]): BuildingEnergyData[] => {
  return buildings.map((b) => {
    const electricity = Math.round((b.area / 100) * (15 + Math.random() * 10));
    const cooling = b.type === 'industrial' ? 0 : Math.round((b.area / 100) * (8 + Math.random() * 6));
    const heating = Math.round((b.area / 100) * (5 + Math.random() * 5));
    const total = electricity + cooling + heating;
    const trends: BuildingEnergyData['trend'][] = ['up', 'down', 'stable'];
    return {
      id: uuidv4(),
      buildingId: b.id,
      timestamp: new Date().toISOString(),
      electricity,
      cooling,
      heating,
      total,
      perArea: Math.round((total / b.area) * 10000) / 100,
      trend: trends[Math.floor(Math.random() * 3)],
    };
  });
};

export const generateRecentAlerts = (buildings: Building[]): EnergyAlert[] => {
  const types: EnergyAlert['type'][] = ['electricity', 'cooling', 'heating', 'total'];
  const severities: EnergyAlert['severity'][] = ['info', 'warning', 'critical'];
  const messages = {
    electricity: ['用电负荷异常升高', '峰时段用电超阈值', '夜间待机能耗偏高'],
    cooling: ['制冷负荷突增', '空调系统能效下降', '制冷能耗超基准'],
    heating: ['供热能耗异常', '采暖温度偏低', '供热系统效率下降'],
    total: ['总能耗超月度目标', '综合能效下降', '能耗波动异常'],
  };

  const alerts: EnergyAlert[] = [];
  for (let i = 0; i < 8; i++) {
    const building = buildings[Math.floor(Math.random() * buildings.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const threshold = 100 + Math.random() * 30;
    const value = threshold * (1 + Math.random() * 0.3);
    alerts.push({
      id: `alert-${uuidv4()}`,
      buildingId: building.id,
      type,
      severity,
      message: messages[type][Math.floor(Math.random() * messages[type].length)],
      value: Math.round(value * 100) / 100,
      threshold: Math.round(threshold * 100) / 100,
      timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      status: Math.random() > 0.6 ? 'open' : 'acknowledged',
    });
  }
  return alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const generateCarbonTrendData = () => {
  const data: { date: string; emission: number; quota: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const baseEmission = 450 + Math.sin(i * 0.5) * 100;
    data.push({
      date: monthStr,
      emission: Math.round(baseEmission + Math.random() * 50),
      quota: 500,
    });
  }
  return data;
};

export const generateDashboardData = (): DashboardData => {
  const buildings = mockBuildings;
  const stations = mockChargingStations;
  const ports = generateChargingPorts(stations);
  const buildingEnergyData = generateBuildingEnergyData(buildings);

  const totalPorts = ports.length;
  const usedPorts = ports.filter((p) => p.status === 'charging' || p.status === 'occupied' || p.status === 'reserved').length;
  const totalEnergy = buildingEnergyData.reduce((sum, b) => sum + b.total, 0);

  return {
    totalSolarPower: Math.round(800 + Math.random() * 400),
    solarTrend: Math.round((Math.random() - 0.4) * 20),
    storageSoc: Math.round(55 + Math.random() * 30),
    storageTrend: Math.round((Math.random() - 0.5) * 10),
    chargingUtilization: Math.round((usedPorts / totalPorts) * 100),
    chargingTrend: Math.round((Math.random() - 0.5) * 10),
    buildingEnergy: totalEnergy,
    buildingTrend: Math.round((Math.random() - 0.5) * 10),
    carbonEmission: Math.round(420 + Math.random() * 80),
    carbonTrend: Math.round((0.4 - Math.random()) * 10),
    energySavingRate: Math.round(18 + Math.random() * 8),
    savingTrend: Math.round((Math.random() - 0.3) * 10),
    solarForecast: generateSolarForecast(),
    storageData: generateStorageData(),
    buildingList: buildings,
    buildingEnergyData,
    carbonTrendData: generateCarbonTrendData(),
    chargingStations: stations,
    chargingPorts: ports,
    recentAlerts: generateRecentAlerts(buildings),
  };
};

export const mockSystemThresholds: SystemThreshold[] = [
  { id: 'th-001', name: '能耗告警阈值', category: 'alert', key: 'energy_alert_threshold', value: 120, unit: '%', description: '超出基准值百分比触发告警', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
  { id: 'th-002', name: '碳配额预警线', category: 'carbon', key: 'carbon_quota_warning', value: 80, unit: '%', description: '配额使用率达到此值触发预警', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
  { id: 'th-003', name: '碳配额超限线', category: 'carbon', key: 'carbon_quota_exceed', value: 100, unit: '%', description: '配额使用率达到此值触发审批', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
  { id: 'th-004', name: '储能充电上限', category: 'scheduling', key: 'storage_max_soc', value: 95, unit: '%', description: '储能充电SOC上限', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
  { id: 'th-005', name: '储能放电下限', category: 'scheduling', key: 'storage_min_soc', value: 20, unit: '%', description: '储能放电SOC下限', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
  { id: 'th-006', name: '预约锁定时长', category: 'scheduling', key: 'reservation_lock_time', value: 15, unit: '分钟', description: '充电桩预约锁定时长', updatedAt: '2025-01-01T00:00:00Z', updatedBy: 'admin-001' },
];

export const mockCarbonQuota: CarbonQuota = {
  id: 'quota-2026-q2',
  year: 2026,
  quarter: 2,
  totalQuota: 2000,
  usedQuota: 1580,
  remainingQuota: 420,
  status: 'normal',
};

export const generateCarbonEmissions = (): CarbonEmission[] => {
  const sourceTypes: CarbonEmission['sourceType'][] = ['electricity', 'gas', 'heating', 'cooling', 'transport'];
  const factors: Record<string, number> = {
    electricity: 0.5839,
    gas: 2.1622,
    heating: 0.11,
    cooling: 0.08,
    transport: 2.31,
  };
  const emissions: CarbonEmission[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const sourceType = sourceTypes[Math.floor(Math.random() * sourceTypes.length)];
    const consumption = Math.round(10 + Math.random() * 100);
    emissions.push({
      id: `carbon-${uuidv4()}`,
      date: d.toISOString().split('T')[0],
      sourceType,
      energyConsumption: consumption,
      emissionFactor: factors[sourceType],
      emissionAmount: Math.round(consumption * factors[sourceType] * 100) / 100,
      verified: Math.random() > 0.2,
    });
  }
  return emissions;
};

export const mockRetrofitProjects: RetrofitProject[] = [
  {
    id: 'proj-001',
    name: '创新大厦A座LED照明改造',
    description: '将传统荧光灯更换为智能LED照明，加装人体感应和光照传感器',
    buildingId: 'bld-001',
    estimatedInvestment: 580000,
    estimatedSaving: 180000,
    roi: 31.03,
    paybackPeriod: 3.22,
    status: 'completed',
    technicalReview: { reviewer: 'manager-001', comments: '方案合理，预期收益可靠', approved: true, reviewedAt: '2025-06-15T00:00:00Z' },
    constructionStart: '2025-07-01',
    constructionEnd: '2025-08-15',
    acceptanceAt: '2025-08-20',
    actualSaving: 195000,
    createdAt: '2025-05-20T00:00:00Z',
  },
  {
    id: 'proj-002',
    name: '研发中心中央空调智能改造',
    description: '加装变频控制系统，优化运行策略，实现按需供冷',
    buildingId: 'bld-003',
    estimatedInvestment: 1200000,
    estimatedSaving: 350000,
    roi: 29.17,
    paybackPeriod: 3.43,
    status: 'construction',
    technicalReview: { reviewer: 'manager-001', comments: '技术方案可行，投资回报良好', approved: true, reviewedAt: '2025-08-20T00:00:00Z' },
    constructionStart: '2025-10-01',
    constructionEnd: '2025-12-31',
    createdAt: '2025-07-15T00:00:00Z',
  },
  {
    id: 'proj-003',
    name: '生产车间屋顶光伏扩容',
    description: '在生产车间1号、2号屋顶新增光伏装机500kW',
    buildingId: 'bld-005',
    estimatedInvestment: 2500000,
    estimatedSaving: 650000,
    roi: 26,
    paybackPeriod: 3.85,
    status: 'approved',
    technicalReview: { reviewer: 'manager-001', comments: '收益率可观，建议尽快实施', approved: true, reviewedAt: '2025-11-10T00:00:00Z' },
    createdAt: '2025-10-01T00:00:00Z',
  },
  {
    id: 'proj-004',
    name: '商业综合体围护结构节能改造',
    description: '更换Low-E中空玻璃，加装外遮阳系统',
    buildingId: 'bld-004',
    estimatedInvestment: 3200000,
    estimatedSaving: 480000,
    roi: 15,
    paybackPeriod: 6.67,
    status: 'reviewing',
    createdAt: '2025-12-01T00:00:00Z',
  },
];

export const mockDemandEvents: DemandResponseEvent[] = [
  {
    id: 'demand-001',
    title: '夏季用电高峰需方响应',
    description: '今日14:00-16:00电网高峰，邀请园区企业参与负荷削减，目标降低2000kW',
    startTime: new Date(Date.now() + 3600000).toISOString(),
    endTime: new Date(Date.now() + 7200000).toISOString(),
    targetLoadReduction: 2000,
    status: 'upcoming',
    participants: [
      { userId: 'building-001', buildingId: 'bld-001', actualReduction: 0, pointsEarned: 0, participated: false },
      { userId: 'emp-001', actualReduction: 0, pointsEarned: 0, participated: false },
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'demand-002',
    title: '冬季采暖负荷响应',
    description: '明日18:00-20:00晚高峰，参与企业可获得双倍积分奖励',
    startTime: new Date(Date.now() + 86400000 + 18 * 3600000).toISOString(),
    endTime: new Date(Date.now() + 86400000 + 20 * 3600000).toISOString(),
    targetLoadReduction: 1500,
    status: 'upcoming',
    participants: [],
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'demand-003',
    title: '紧急负荷响应',
    description: '电网突发故障紧急调荷，感谢各企业积极响应配合',
    startTime: new Date(Date.now() - 86400000).toISOString(),
    endTime: new Date(Date.now() - 79200000).toISOString(),
    targetLoadReduction: 3000,
    status: 'completed',
    participants: [
      { userId: 'building-001', buildingId: 'bld-001', actualReduction: 450, pointsEarned: 450, participated: true },
      { userId: 'emp-001', actualReduction: 120, pointsEarned: 120, participated: true },
    ],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const generateWorkOrders = (alerts: EnergyAlert[]): WorkOrder[] => {
  return alerts.slice(0, 5).map((alert, idx) => ({
    id: `wo-${uuidv4()}`,
    alertId: alert.id,
    buildingId: alert.buildingId,
    title: `能耗异常处理 - ${alert.type}`,
    description: alert.message,
    assignee: ['building-001', 'building-001', 'manager-001', 'building-001', 'manager-001'][idx],
    status: idx < 2 ? 'in_progress' : idx < 4 ? 'pending' : 'completed',
    priority: alert.severity === 'critical' ? 'high' : alert.severity === 'warning' ? 'medium' : 'low',
    recommendations: ['检查设备运行状态', '优化运行策略', '安排维护检修', '更新控制参数', '提交能效分析报告'],
    createdAt: alert.timestamp,
    completedAt: idx === 4 ? new Date().toISOString() : undefined,
  }));
};

export const generateReservations = (): ChargingReservation[] => {
  const now = new Date();
  return [
    {
      id: 'res-001',
      userId: 'emp-001',
      portId: 'port-stn-001-5',
      stationId: 'stn-001',
      startTime: new Date(now.getTime() + 3600000).toISOString(),
      endTime: new Date(now.getTime() + 7200000).toISOString(),
      recommendedSlot: true,
      status: 'pending',
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 900000).toISOString(),
    },
  ];
};

export interface SolarDevice {
  id: string;
  deviceId: string;
  location: string;
  currentPower: number;
  efficiency: number;
  status: 'normal' | 'degraded' | 'fault';
  temperature: number;
  lastMaintenance: string;
}

export interface SolarHistoryData {
  id: string;
  date: string;
  irradiance: number;
  powerGeneration: number;
  efficiency: number;
  weather: string;
}

export interface DispatchAdvice {
  id: string;
  type: 'storage_charge' | 'grid_sell' | 'load_shift';
  title: string;
  description: string;
  recommendedTime: string;
  expectedBenefit: string;
  priority: 'high' | 'medium' | 'low';
}

export const generateSolarDevices = (): SolarDevice[] => {
  const locations = ['创新大厦A座屋顶', '创新大厦B座屋顶', '研发中心屋顶', '商业综合体屋顶', '生产车间1号屋顶', '生产车间2号屋顶', '人才公寓屋顶', '专家楼屋顶'];
  const statuses: SolarDevice['status'][] = ['normal', 'normal', 'normal', 'normal', 'degraded', 'fault'];
  const devices: SolarDevice[] = [];
  
  for (let i = 0; i < 12; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const basePower = status === 'fault' ? 0 : status === 'degraded' ? 30 : 50;
    devices.push({
      id: `solar-dev-${i + 1}`,
      deviceId: `PV-${String(i + 1).padStart(4, '0')}`,
      location: locations[i % locations.length],
      currentPower: Math.round(basePower + Math.random() * 30),
      efficiency: Math.round((status === 'fault' ? 0 : status === 'degraded' ? 75 : 92 + Math.random() * 5) * 10) / 10,
      status,
      temperature: Math.round(25 + Math.random() * 35),
      lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });
  }
  return devices;
};

export const generateSolarHistoryData = (): SolarHistoryData[] => {
  const data: SolarHistoryData[] = [];
  const weathers = ['晴', '多云', '阴', '小雨', '晴转多云'];
  
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const weather = weathers[Math.floor(Math.random() * weathers.length)];
    const weatherFactor = weather === '晴' ? 1 : weather === '多云' ? 0.7 : weather === '晴转多云' ? 0.8 : weather === '阴' ? 0.4 : 0.2;
    const irradiance = Math.round((600 + Math.random() * 300) * weatherFactor);
    const powerGeneration = Math.round(irradiance * 0.85 * 1.2);
    
    data.push({
      id: `solar-history-${i}`,
      date: d.toISOString().split('T')[0],
      irradiance,
      powerGeneration,
      efficiency: Math.round((85 + Math.random() * 10) * weatherFactor * 10) / 10,
      weather,
    });
  }
  return data;
};

export const generateDispatchAdvices = (): DispatchAdvice[] => {
  const advices: DispatchAdvice[] = [
    {
      id: 'advice-001',
      type: 'storage_charge',
      title: '储能充电建议',
      description: '当前光伏发电充足且电价处于谷时段，建议将多余电力存储至储能系统',
      recommendedTime: '10:00 - 16:00',
      expectedBenefit: '预计节省电费 ¥2,500',
      priority: 'high',
    },
    {
      id: 'advice-002',
      type: 'grid_sell',
      title: '并网售电建议',
      description: '预计今日14:00-16:00电网处于高峰时段，电价上浮30%，建议 surplus 电力并网销售',
      recommendedTime: '14:00 - 16:00',
      expectedBenefit: '预计收益 ¥3,200',
      priority: 'high',
    },
    {
      id: 'advice-003',
      type: 'load_shift',
      title: '负荷转移建议',
      description: '建议将部分非关键生产负荷转移至光伏发电高峰期，降低电网用电成本',
      recommendedTime: '11:00 - 15:00',
      expectedBenefit: '预计节省电费 ¥1,800',
      priority: 'medium',
    },
  ];
  return advices;
};

export interface StorageSOCData {
  hour: number;
  soc: number;
  predicted: number;
}

export const generateStorageSOCTrend = (): StorageSOCData[] => {
  const data: StorageSOCData[] = [];
  let currentSOC = 65;
  
  for (let h = 0; h < 24; h++) {
    let predicted = currentSOC;
    if (h >= 10 && h < 16) {
      predicted = Math.min(95, currentSOC + (h - 10) * 5);
    } else if (h >= 18 && h < 22) {
      predicted = Math.max(20, currentSOC - (h - 18) * 8);
    }
    data.push({
      hour: h,
      soc: h <= new Date().getHours() ? currentSOC + Math.round((Math.random() - 0.5) * 5) : null as unknown as number,
      predicted: Math.round(predicted),
    });
    if (h >= 10 && h < 16) currentSOC = Math.min(95, currentSOC + 5);
    else if (h >= 18 && h < 22) currentSOC = Math.max(20, currentSOC - 8);
  }
  return data;
};

export const generateStorageSchedule = (): StorageSchedule[] => {
  const schedules: StorageSchedule[] = [];
  const now = new Date();
  
  const scheduleData = [
    { start: '00:00', end: '06:00', action: 'idle', power: 0, reason: '夜间低负荷，待机待命', status: 'completed' },
    { start: '06:00', end: '10:00', action: 'discharge', power: 200, reason: '早高峰用电，释放储能', status: 'completed' },
    { start: '10:00', end: '16:00', action: 'charge', power: 300, reason: '光伏发电高峰期，储能充电', status: 'executing' },
    { start: '16:00', end: '18:00', action: 'idle', power: 0, reason: '等待晚高峰', status: 'pending' },
    { start: '18:00', end: '22:00', action: 'discharge', power: 250, reason: '晚高峰用电，释放储能', status: 'pending' },
    { start: '22:00', end: '24:00', action: 'charge', power: 150, reason: '谷电价时段，电网充电', status: 'pending' },
  ];
  
  scheduleData.forEach((item, index) => {
    const startDate = new Date(now);
    const [startH, startM] = item.start.split(':').map(Number);
    const [endH, endM] = item.end.split(':').map(Number);
    startDate.setHours(startH, startM, 0, 0);
    const endDate = new Date(now);
    endDate.setHours(endH, endM, 0, 0);
    
    schedules.push({
      id: `schedule-${index + 1}`,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      action: item.action as StorageSchedule['action'],
      power: item.power,
      reason: item.reason,
      status: item.status as StorageSchedule['status'],
    });
  });
  
  return schedules;
};

export interface StorageHistoryRecord {
  id: string;
  date: string;
  action: 'charge' | 'discharge';
  energy: number;
  startTime: string;
  endTime: string;
  efficiency: number;
  cost: number;
}

export const generateStorageHistory = (): StorageHistoryRecord[] => {
  const data: StorageHistoryRecord[] = [];
  
  for (let i = 0; i < 15; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const isCharge = Math.random() > 0.5;
    
    data.push({
      id: `storage-history-${i}`,
      date: d.toISOString().split('T')[0],
      action: isCharge ? 'charge' : 'discharge',
      energy: Math.round(800 + Math.random() * 600),
      startTime: isCharge ? '10:00' : '18:00',
      endTime: isCharge ? '16:00' : '22:00',
      efficiency: Math.round((88 + Math.random() * 8) * 10) / 10,
      cost: Math.round((isCharge ? -500 : 800) + Math.random() * 300),
    });
  }
  return data;
};

export const generateStorageDailyData = () => {
  let chargeTotal = 0;
  let dischargeTotal = 0;
  for (let i = 0; i < 24; i++) {
    if (i >= 10 && i < 16) chargeTotal += 300;
    if (i >= 6 && i < 10) dischargeTotal += 200;
    if (i >= 18 && i < 22) dischargeTotal += 250;
    if (i >= 22) chargeTotal += 150;
  }
  return {
    todayCharge: chargeTotal,
    todayDischarge: dischargeTotal,
  };
};
