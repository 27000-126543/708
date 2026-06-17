import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useDataStore } from '@/store/useDataStore';
import {
  generateEnergyReport,
  generateCarbonReport,
  formatDate,
  sourceTypeNames,
} from '@/lib/utils';

interface LayoutProps {
  title?: string;
  showFilters?: boolean;
}

export default function Layout({ title, showFilters }: LayoutProps) {
  const { buildingEnergyData, buildings, carbonEmissions, fetchCarbonData } =
    useDataStore();

  const handleExportEnergy = () => {
    const reportData = buildings.map((building, index) => {
      const energy = buildingEnergyData.find(
        (e) => e.buildingId === building.id
      );
      const d = new Date();
      d.setDate(d.getDate() - index);
      return {
        date: formatDate(d),
        buildingName: building.name,
        electricity: energy?.electricity || 0,
        cooling: energy?.cooling || 0,
        heating: energy?.heating || 0,
        total: energy?.total || 0,
        carbonEmission: energy
          ? Math.round(energy?.electricity * 0.5839 * 100) / 100
          : 0,
      };
    });
    generateEnergyReport(reportData);
  };

  const handleExportCarbon = async () => {
    await fetchCarbonData();
    const { carbonEmissions: emissions } = useDataStore.getState();
    const reportData = emissions.map((e) => ({
      date: e.date,
      sourceType: sourceTypeNames[e.sourceType] || e.sourceType,
      energyConsumption: e.energyConsumption,
      emissionFactor: e.emissionFactor,
      emissionAmount: e.emissionAmount,
      verified: e.verified ? '是' : '否',
    }));
    generateCarbonReport(reportData);
  };

  return (
    <div className="flex h-screen bg-dark-bg overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={title}
          showFilters={showFilters}
          onExportEnergy={handleExportEnergy}
          onExportCarbon={handleExportCarbon}
        />
        <main className="flex-1 overflow-y-auto scrollbar-thin p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
