import { useRef, useEffect, useState } from 'react';
import type { Building, BuildingEnergyData } from '../../shared/types';

interface HeatmapChartProps {
  buildings: Building[];
  energyData: BuildingEnergyData[];
  width?: number;
  height?: number;
  onBuildingClick?: (building: Building) => void;
}

export default function HeatmapChart({
  buildings,
  energyData,
  width = 600,
  height = 520,
  onBuildingClick,
}: HeatmapChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<Building | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const getEnergyForBuilding = (buildingId: string) => {
    return energyData.find((e) => e.buildingId === buildingId);
  };

  const getColor = (perArea: number, maxPerArea: number) => {
    const ratio = Math.min(perArea / maxPerArea, 1);
    const hue = 120 - ratio * 120;
    return `hsla(${hue}, 70%, 50%, 0.85)`;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const maxPerArea = Math.max(...energyData.map((e) => e.perArea), 1);

    ctx.strokeStyle = 'rgba(78, 205, 196, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i <= height; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(78, 205, 196, 0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    buildings.forEach((building) => {
      const energy = getEnergyForBuilding(building.id);
      const buildingWidth = building.type === 'commercial' ? 140 : building.type === 'industrial' ? 130 : 100;
      const buildingHeight = building.type === 'industrial' ? 60 : 80;
      const x = building.location.x;
      const y = building.location.y;

      const color = energy ? getColor(energy.perArea, maxPerArea) : 'rgba(100, 100, 100, 0.5)';

      const gradient = ctx.createLinearGradient(x, y, x + buildingWidth, y + buildingHeight);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color.replace('0.85', '0.6'));

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, buildingWidth, buildingHeight, 8);
      ctx.fill();

      ctx.strokeStyle = hoveredBuilding?.id === building.id ? 'rgba(78, 205, 196, 0.8)' : 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = hoveredBuilding?.id === building.id ? 3 : 1.5;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(building.name, x + buildingWidth / 2, y + buildingHeight / 2 - 8);

      if (energy) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(`${energy.total} kWh`, x + buildingWidth / 2, y + buildingHeight / 2 + 10);
      }

      if (energy && energy.trend === 'up') {
        ctx.fillStyle = '#F87171';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText('↑', x + buildingWidth / 2 + 40, y + buildingHeight / 2 + 10);
      } else if (energy && energy.trend === 'down') {
        ctx.fillStyle = '#4ADE80';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText('↓', x + buildingWidth / 2 + 40, y + buildingHeight / 2 + 10);
      }
    });
  }, [buildings, energyData, width, height, hoveredBuilding]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

    let found: Building | null = null;
    for (const building of buildings) {
      const buildingWidth = building.type === 'commercial' ? 140 : building.type === 'industrial' ? 130 : 100;
      const buildingHeight = building.type === 'industrial' ? 60 : 80;
      const bx = building.location.x;
      const by = building.location.y;

      if (x >= bx && x <= bx + buildingWidth && y >= by && y <= by + buildingHeight) {
        found = building;
        break;
      }
    }
    setHoveredBuilding(found);
  };

  const handleClick = () => {
    if (hoveredBuilding && onBuildingClick) {
      onBuildingClick(hoveredBuilding);
    }
  };

  const hoveredEnergy = hoveredBuilding ? getEnergyForBuilding(hoveredBuilding.id) : null;

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredBuilding(null)}
        onClick={handleClick}
      />

      {hoveredBuilding && (
        <div
          className="absolute bg-dark-card border border-dark-border/30 rounded-lg shadow-lg p-3 pointer-events-none z-10 animate-fade-in"
          style={{
            left: mousePos.x + 15,
            top: mousePos.y + 15,
            minWidth: '180px',
          }}
        >
          <p className="font-semibold text-white text-sm">{hoveredBuilding.name}</p>
          <div className="mt-2 space-y-1 text-xs">
            <p className="text-dark-muted">
              类型: <span className="text-white">{hoveredBuilding.type === 'office' ? '办公楼' : hoveredBuilding.type === 'commercial' ? '商业' : hoveredBuilding.type === 'industrial' ? '工业' : '住宅'}</span>
            </p>
            <p className="text-dark-muted">
              层数: <span className="text-white">{hoveredBuilding.floors}层</span>
            </p>
            <p className="text-dark-muted">
              面积: <span className="text-white">{hoveredBuilding.area.toLocaleString()}㎡</span>
            </p>
            {hoveredEnergy && (
              <>
                <div className="border-t border-dark-border/10 my-2 pt-2">
                  <p className="text-dark-muted">
                    总能耗: <span className="text-teal-400 font-medium">{hoveredEnergy.total} kWh</span>
                  </p>
                  <p className="text-dark-muted">
                    单位面积: <span className="text-white">{hoveredEnergy.perArea} kWh/万㎡</span>
                  </p>
                  <p className="text-dark-muted">
                    用电: <span className="text-white">{hoveredEnergy.electricity} kWh</span>
                  </p>
                  <p className="text-dark-muted">
                    制冷: <span className="text-white">{hoveredEnergy.cooling} kWh</span>
                  </p>
                  <p className="text-dark-muted">
                    供热: <span className="text-white">{hoveredEnergy.heating} kWh</span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-dark-bg/80 backdrop-blur-sm px-3 py-2 rounded-lg">
        <span className="text-xs text-dark-muted">低</span>
        <div className="w-24 h-2 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
        <span className="text-xs text-dark-muted">高</span>
      </div>
    </div>
  );
}
