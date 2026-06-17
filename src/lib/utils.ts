import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumber(num: number, decimals = 2): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(decimals) + '万';
  }
  return num.toFixed(decimals);
}

export function generateCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generateEnergyReport(
  data: {
    date: string;
    buildingName: string;
    electricity: number;
    cooling: number;
    heating: number;
    total: number;
    carbonEmission: number;
  }[]
): void {
  const headers = [
    '日期',
    '楼宇名称',
    '用电量(kWh)',
    '制冷量(kWh)',
    '供热量(kWh)',
    '总能耗(kWh)',
    '碳排放(tCO₂)',
  ];
  const rows = data.map((d) => [
    d.date,
    d.buildingName,
    d.electricity,
    d.cooling,
    d.heating,
    d.total,
    d.carbonEmission,
  ]);
  generateCSV(`月度能效分析报告_${formatDate(new Date())}.csv`, headers, rows);
}

export function generateCarbonReport(
  data: {
    date: string;
    sourceType: string;
    energyConsumption: number;
    emissionFactor: number;
    emissionAmount: number;
    verified: string;
  }[]
): void {
  const headers = [
    '日期',
    '能源类型',
    '能耗量',
    '排放因子',
    '排放量(tCO₂)',
    '是否核实',
  ];
  const rows = data.map((d) => [
    d.date,
    d.sourceType,
    d.energyConsumption,
    d.emissionFactor,
    d.emissionAmount,
    d.verified,
  ]);
  generateCSV(`碳资产管理明细_${formatDate(new Date())}.csv`, headers, rows);
}

export const sourceTypeNames: Record<string, string> = {
  electricity: '电力',
  gas: '燃气',
  heating: '供热',
  cooling: '制冷',
  transport: '交通',
};

export const buildingTypeNames: Record<string, string> = {
  office: '办公楼',
  commercial: '商业',
  industrial: '工业',
  residential: '住宅',
};

export const statusColors: Record<string, string> = {
  normal: 'bg-forest-500/20 text-forest-400',
  warning: 'bg-warning-500/20 text-warning-400',
  exceeded: 'bg-red-500/20 text-red-400',
  online: 'bg-forest-500/20 text-forest-400',
  offline: 'bg-red-500/20 text-red-400',
  maintenance: 'bg-gray-500/20 text-gray-400',
  charging: 'bg-teal-500/20 text-teal-400',
  discharging: 'bg-warning-500/20 text-warning-400',
  idle: 'bg-gray-500/20 text-gray-400',
  fault: 'bg-red-500/20 text-red-400',
  available: 'bg-forest-500/20 text-forest-400',
  occupied: 'bg-warning-500/20 text-warning-400',
  reserved: 'bg-blue-500/20 text-blue-400',
  pending: 'bg-warning-500/20 text-warning-400',
  active: 'bg-teal-500/20 text-teal-400',
  completed: 'bg-forest-500/20 text-forest-400',
  cancelled: 'bg-gray-500/20 text-gray-400',
  expired: 'bg-red-500/20 text-red-400',
  open: 'bg-red-500/20 text-red-400',
  acknowledged: 'bg-warning-500/20 text-warning-400',
  resolved: 'bg-forest-500/20 text-forest-400',
  in_progress: 'bg-teal-500/20 text-teal-400',
  reviewing: 'bg-blue-500/20 text-blue-400',
  approved: 'bg-forest-500/20 text-forest-400',
  rejected: 'bg-red-500/20 text-red-400',
  queued: 'bg-warning-500/20 text-warning-400',
  construction: 'bg-teal-500/20 text-teal-400',
  draft: 'bg-gray-500/20 text-gray-400',
  upcoming: 'bg-blue-500/20 text-blue-400',
  auto_purchased: 'bg-purple-500/20 text-purple-400',
};
