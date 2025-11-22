import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, Truck, AlertTriangle, Settings, DollarSign, Users, MapPin, Gauge } from 'lucide-react';

// --- MOCK DATA SIMULATION ---

const initialTrucks = [
  { id: 'FDR001', model: 'Kenworth T680', driver: 'Juan Pérez', route: 'R01-MEX-GDL', status: 'En ruta', km: 155000, lastService: '2025-09-01', nextServiceKM: 175000, fuelEfficiency: 3.2, costPerKM: 1.5, maintenanceCost: 15000, safetyScore: 92, location: 'Monterrey, NL' },
  { id: 'FDR002', model: 'Volvo VNL 760', driver: 'María López', route: 'R02-MTY-CUN', status: 'Mantenimiento', km: 98000, lastService: '2025-10-15', nextServiceKM: 110000, fuelEfficiency: 2.9, costPerKM: 1.8, maintenanceCost: 2500, safetyScore: 85, location: 'Guadalajara, JAL' },
  { id: 'FDR003', model: 'Freightliner Cascadia', driver: 'Carlos Ruiz', route: 'R03-GDL-PUE', status: 'Disponible', km: 210000, lastService: '2025-08-20', nextServiceKM: 230000, fuelEfficiency: 3.5, costPerKM: 1.3, maintenanceCost: 18000, safetyScore: 95, location: 'Puebla, PUE' },
  { id: 'FDR004', model: 'Kenworth T680', driver: 'Ana Torres', route: 'R01-MEX-GDL', status: 'En ruta', km: 180000, lastService: '2025-11-05', nextServiceKM: 200000, fuelEfficiency: 3.1, costPerKM: 1.6, maintenanceCost: 9000, safetyScore: 88, location: 'Ciudad de México, CDMX' },
  { id: 'FDR005', model: 'Volvo VNL 760', driver: 'Luis Soto', route: 'R04-VER-CHI', status: 'Inactivo', km: 55000, lastService: '2025-07-01', nextServiceKM: 70000, fuelEfficiency: 3.0, costPerKM: 1.7, maintenanceCost: 5000, safetyScore: 91, location: 'Veracruz, VER' },
];

const mockMaintenanceData = [
  { id: 'FDR002', date: '2025-10-15', type: 'Falla Menor (Frenos)', cost: 2500, description: 'Reemplazo de pastillas de freno delanteras.' },
  { id: 'FDR003', date: '2025-08-20', type: 'Servicio Mayor', cost: 18000, description: 'Cambio de aceite, filtros y revisión de transmisión.' },
  { id: 'FDR001', date: '2025-09-01', type: 'Servicio Menor', cost: 15000, description: 'Cambio de aceite y revisión de neumáticos.' },
];

const mockEfficiencyData = [
  { route: 'R01', efficiency: 3.1, onTime: 95 },
  { route: 'R02', efficiency: 2.9, onTime: 88 },
  { route: 'R03', efficiency: 3.5, onTime: 98 },
  { route: 'R04', efficiency: 3.0, onTime: 75 },
];

const mockFailureTrends = [
  { month: 'Sep', engine: 2, brakes: 1, tires: 3 },
  { month: 'Oct', engine: 1, brakes: 2, tires: 1 },
  { month: 'Nov', engine: 3, brakes: 0, tires: 2 },
];

// --- COMPONENTS ---

const KPI_COLORS = {
  'En ruta': 'bg-blue-500',
  'Mantenimiento': 'bg-red-500',
  'Disponible': 'bg-green-500',
  'Inactivo': 'bg-gray-500',
};

const Card = ({ title, value, icon: Icon, color = 'text-indigo-600', children }) => (
  <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 transition duration-300 hover:shadow-xl flex flex-col">
    <div className="flex justify-between items-start mb-2">
      <h3 className="text-sm font-semibold text-gray-500 uppercase">{title}</h3>
      {Icon && <Icon className={`w-6 h-6 ${color}`} />}
    </div>
    {value && <p className="text-3xl font-bold text-gray-800 mb-2">{value}</p>}
    {children}
  </div>
);

const FilterBar = ({ filters, setFilters, trucks }) => {
  const uniqueOptions = (key) => [...new Set(trucks.map(t => t[key]))].filter(Boolean);

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-md mb-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
      <select
        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        value={filters.status}
        onChange={(e) => handleChange('status', e.target.value)}
      >
        <option value="">Filtro Estado</option>
        {Object.keys(KPI_COLORS).map(status => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>
      <select
        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        value={filters.model}
        onChange={(e) => handleChange('model', e.target.value)}
      >
        <option value="">Filtro Modelo</option>
        {uniqueOptions('model').map(model => (
          <option key={model} value={model}>{model}</option>
        ))}
      </select>
      <select
        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        value={filters.driver}
        onChange={(e) => handleChange('driver', e.target.value)}
      >
        <option value="">Filtro Conductor</option>
        {uniqueOptions('driver').map(driver => (
          <option key={driver} value={driver}>{driver}</option>
        ))}
      </select>
      <select
        className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        value={filters.route}
        onChange={(e) => handleChange('route', e.target.value)}
      >
        <option value="">Filtro Ruta</option>
        {uniqueOptions('route').map(route => (
          <option key={route} value={route}>{route}</option>
        ))}
      </select>
      <button
        className="col-span-2 md:col-span-1 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        onClick={() => setFilters({ status: '', model: '', driver: '', route: '' })}
      >
        Limpiar Filtros
      </button>
    </div>
  );
};

// --- MAIN DASHBOARD COMPONENT ---

const App = () => { // Renamed from FleetDashboard to App for standard Vite setup
  const [filters, setFilters] = useState({
    status: '',
    model: '',
    driver: '',
    route: '',
  });
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [showAlert, setShowAlert] = useState(true);

  // Apply filters to the mock data
  const filteredTrucks = useMemo(() => {
    return initialTrucks.filter(truck => {
      return (
        (!filters.status || truck.status === filters.status) &&
        (!filters.model || truck.model === filters.model) &&
        (!filters.driver || truck.driver === filters.driver) &&
        (!filters.route || truck.route === filters.route)
      );
    });
  }, [filters]);

  // --- KPI CALCULATIONS ---
  const totalTrucks = initialTrucks.length;
  const trucksInOperation = initialTrucks.filter(t => t.status === 'En ruta' || t.status === 'Disponible').length;
  const operationalPercentage = ((trucksInOperation / totalTrucks) * 100).toFixed(1);

  // Simple MTBF simulation (based on current status and a fixed mock value for simplicity)
  const mtbfDays = 90; // Mock value for MTBF (Mean Time Between Failures)
  const routeCompliance = 93.5; // Mock value for Route Compliance

  const maintenanceAverage = initialTrucks.reduce((sum, t) => sum + t.maintenanceCost, 0) / totalTrucks;

  // --- MODULE 1: Real-Time Operational Status ---

  const StatusSemaphore = () => (
    <div className="flex flex-col space-y-2">
      {Object.keys(KPI_COLORS).map(status => {
        const count = initialTrucks.filter(t => t.status === status).length;
        return (
          <div key={status} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
            <div className="flex items-center">
              <span className={`w-3 h-3 rounded-full mr-2 ${KPI_COLORS[status].replace('bg', 'bg-opacity-10').replace('500', '600')} ${KPI_COLORS[status]}`} />
              <span className="text-sm font-medium text-gray-700">{status}</span>
            </div>
            <span className="text-lg font-bold text-gray-800">{count}</span>
          </div>
        );
      })}
    </div>
  );

  const FleetLocationMap = () => (
    <Card title="Mapa de Calor y Ubicación" icon={MapPin} color="text-red-600">
      <p className="text-gray-600 text-sm mb-2">Representación simplificada de la ubicación de la flota en tiempo real.</p>
      <div className="bg-gray-200 h-28 flex items-center justify-center rounded-lg text-gray-500 font-medium">
        [Simulación de Mapa de Calor de Ubicación]
      </div>
      <div className="text-xs mt-2 text-gray-500">
        Unidades en ruta activas: {initialTrucks.filter(t => t.status === 'En ruta').length}
      </div>
    </Card>
  );

  // --- MODULE 2: Predictive Maintenance Analysis ---

  const PredictiveAlerts = () => {
    const proactiveAlerts = filteredTrucks.filter(t => t.nextServiceKM - t.km <= 20000 && t.status !== 'Mantenimiento');
    return (
      <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded-lg">
        <div className="flex items-center text-yellow-800 font-semibold mb-2">
          <AlertTriangle className="w-5 h-5 mr-2" />
          Alertas Proactivas ({proactiveAlerts.length})
        </div>
        {proactiveAlerts.length > 0 ? (
          <ul className="list-disc pl-5 text-sm text-yellow-700">
            {proactiveAlerts.map(t => (
              <li key={t.id}>Unidad **{t.id}** ({t.model}) requiere servicio en **{t.nextServiceKM - t.km} KM**.</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-yellow-700">No hay alertas de servicio críticas por kilometraje.</p>
        )}
      </div>
    );
  };

  const NextServiceProjection = () => {
    const serviceData = filteredTrucks.map(t => ({
      name: t.id,
      'KM a Servicio': t.nextServiceKM - t.km,
    })).sort((a, b) => a['KM a Servicio'] - b['KM a Servicio']).slice(0, 5); // Top 5 urgency

    return (
      <Card title="Proyección Próximos Servicios" color="text-indigo-600">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={serviceData} margin={{ top: 10, right: 0, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" angle={-15} textAnchor="end" height={40} style={{ fontSize: '10px' }} />
            <YAxis stroke="#6b7280" style={{ fontSize: '10px' }} />
            <Tooltip formatter={(value) => [`${value.toLocaleString()} KM`]} />
            <Bar dataKey="KM a Servicio" fill="#4f46e5" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    );
  };

  // --- MODULE 3: Operational Efficiency and Costs ---

  const CostPerKMChart = () => {
    const costData = filteredTrucks.map(t => ({
      name: t.id,
      'Costo/KM': t.costPerKM,
      'Promedio Flota': 1.6
    })).sort((a, b) => b['Costo/KM'] - a['Costo/KM']);

    return (
      <Card title="Costo Operativo por Kilómetro" color="text-green-600">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={costData} margin={{ top: 10, right: 0, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px' }} />
            <YAxis stroke="#6b7280" domain={[1.0, 2.5]} style={{ fontSize: '10px' }} />
            <Tooltip formatter={(value) => [`$${value.toFixed(2)}`]} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Line type="monotone" dataKey="Costo/KM" stroke="#10b981" strokeWidth={2} />
            <Line type="monotone" dataKey="Promedio Flota" stroke="#ef4444" strokeWidth={1} strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    );
  };

  const DriverEfficiencyChart = () => {
    const driverData = initialTrucks.map(t => ({
      name: t.driver.split(' ')[0], // Use first name
      safety: t.safetyScore,
      fuel: t.fuelEfficiency,
    })).sort((a, b) => b.safety - a.safety);

    return (
      <Card title="Comparativa Conductor (Seguridad y Eficiencia)" color="text-blue-600">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={driverData} margin={{ top: 10, right: 0, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px' }} />
            <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" label={{ value: 'Seguridad', angle: -90, position: 'insideLeft', fontSize: '10px' }} domain={[80, 100]} style={{ fontSize: '10px' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#f97316" label={{ value: 'Rend. Comb.', angle: 90, position: 'insideRight', fontSize: '10px' }} domain={[2.5, 4.0]} style={{ fontSize: '10px' }} />
            <Tooltip formatter={(value, name) => [`${name === 'safety' ? `${value} %` : `${value} KM/L`}`, name === 'safety' ? 'Seguridad' : 'Rend. Comb.']} />
            <Bar yAxisId="left" dataKey="safety" fill="#3b82f6" name="Seguridad" radius={[5, 5, 0, 0]} />
            <Line yAxisId="right" type="monotone" dataKey="fuel" stroke="#f97316" name="Rend. Comb." strokeWidth={2} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    );
  };

  // --- MODULE 4: Continuous Improvement Indicators ---

  const FailureTrendsChart = () => (
    <Card title="Tendencias de Fallas Recurrentes" color="text-yellow-600">
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={mockFailureTrends} margin={{ top: 10, right: 0, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: '10px' }} />
          <YAxis stroke="#6b7280" label={{ value: 'Fallas', angle: -90, position: 'insideLeft', fontSize: '10px' }} style={{ fontSize: '10px' }} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line type="monotone" dataKey="engine" stroke="#ef4444" name="Motor" strokeWidth={2} />
          <Line type="monotone" dataKey="brakes" stroke="#3b82f6" name="Frenos" strokeWidth={2} />
          <Line type="monotone" dataKey="tires" stroke="#f97316" name="Neumáticos" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );

  const RouteEfficiencyPie = () => {
    const totalCompliance = mockEfficiencyData.reduce((sum, d) => sum + d.onTime, 0);
    const pieData = mockEfficiencyData.map(d => ({
      name: d.route,
      value: d.onTime,
    }));
    const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

    return (
      <Card title="Rutas Más Eficientes (Cumplimiento)" color="text-teal-600">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              labelLine={false}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value, name) => [`${value.toFixed(1)}%`, `Ruta ${name}`]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="text-sm mt-3 text-gray-600">
          <p>Ruta R04 tiene el menor cumplimiento (75%).</p>
          <p className="text-indigo-600 font-medium">Oportunidad de Optimización: R04-VER-CHI.</p>
        </div>
      </Card>
    );
  };

  // --- DRILL-DOWN MODAL (Simulated) ---

  const TruckDetail = ({ truck, onClose }) => {
    const history = mockMaintenanceData.filter(m => m.id === truck.id);
    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
          <div className="flex justify-between items-center border-b pb-3 mb-4">
            <h2 className="text-2xl font-bold text-indigo-700 flex items-center">
              <Truck className="w-6 h-6 mr-2" />
              Detalle de Unidad: {truck.id} - {truck.model}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-3xl leading-none">
              &times;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card title="Conductor" value={truck.driver} icon={Users} color="text-gray-700" />
            <Card title="Estado Actual" value={truck.status} icon={Activity} color={KPI_COLORS[truck.status] ? KPI_COLORS[truck.status].replace('bg', 'text') : 'text-gray-500'} />
            <Card title="Próx. Servicio (KM)" value={truck.nextServiceKM.toLocaleString()} icon={Settings} color="text-yellow-600" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-3 text-gray-700 border-b pb-1">Métricas Operativas</h3>
              <div className="space-y-2">
                <p>Ruta Asignada: <span className="font-medium">{truck.route}</span></p>
                <p>KM Actual: <span className="font-medium">{truck.km.toLocaleString()} KM</span></p>
                <p>Rendimiento Combustible: <span className="font-medium text-green-600">{truck.fuelEfficiency} KM/L</span></p>
                <p>Costo Operativo/KM: <span className="font-medium text-red-600">${truck.costPerKM.toFixed(2)}</span></p>
                <p>Puntuación de Seguridad: <span className="font-medium text-blue-600">{truck.safetyScore}%</span></p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 text-gray-700 border-b pb-1">Historial de Mantenimiento</h3>
              {history.length > 0 ? (
                <ul className="space-y-2">
                  {history.map((item, index) => (
                    <li key={index} className="p-3 bg-gray-50 border-l-4 border-indigo-500 rounded-lg">
                      <p className="font-medium">{item.type} - {item.date}</p>
                      <p className="text-sm text-gray-600">Costo: ${item.cost.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{item.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No hay registros de mantenimiento recientes.</p>
              )}
            </div>
          </div>
          <div className="mt-8 pt-4 border-t text-right">
            <button onClick={onClose} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- TABLE: Drill-down and Report Generation ---

  const FleetTable = () => (
    <div className="bg-white p-5 rounded-xl shadow-lg mt-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex justify-between items-center">
        Flota {filters.status ? `(${filters.status})` : 'Completa'}
        <button
          className="px-4 py-1 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          onClick={() => console.log('Simulando exportación de reporte...')}
        >
          Exportar Reporte
        </button>
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['ID', 'Modelo', 'Conductor', 'Ruta', 'Estado', 'KM', 'Rend. Comb.', 'Acciones'].map(header => (
                <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredTrucks.map(truck => (
              <tr key={truck.id} className="hover:bg-indigo-50 transition duration-150">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{truck.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{truck.model}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{truck.driver}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{truck.route}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${KPI_COLORS[truck.status] ? KPI_COLORS[truck.status].replace('bg', 'bg-opacity-10').replace('500', '700') : 'bg-gray-100 text-gray-800'} ${KPI_COLORS[truck.status] ? KPI_COLORS[truck.status].replace('bg', 'text') : 'text-gray-800'}`}>
                    {truck.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{truck.km.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{truck.fuelEfficiency} KM/L</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => setSelectedTruck(truck)}
                    className="text-indigo-600 hover:text-indigo-900 font-medium text-xs uppercase"
                  >
                    Drill-down
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filteredTrucks.length === 0 && (
        <div className="text-center py-6 text-gray-500">
          No hay unidades que coincidan con los filtros seleccionados.
        </div>
      )}
    </div>
  );

  useEffect(() => {
    // Simple alert banner simulation
    setTimeout(() => setShowAlert(false), 5000);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
          Panel de Gestión de Flota FDR Logistics
        </h1>
        <p className="text-gray-500">Análisis Operacional y Predictivo en Tiempo Real</p>
        {showAlert && (
          <div className="mt-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg flex items-center justify-between">
            <p className="text-sm font-medium">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              **Alerta:** La unidad FDR002 ha superado el tiempo de inactividad programado.
            </p>
            <button onClick={() => setShowAlert(false)} className="text-red-500 hover:text-red-800">
              &times;
            </button>
          </div>
        )}
      </header>

      <FilterBar filters={filters} setFilters={setFilters} trucks={initialTrucks} />

      {/* MODULO 1: Estado Operativo y KPIs */}
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">1. Estado Operativo en Tiempo Real</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card title="% Flota Operativa" value={`${operationalPercentage}%`} icon={Truck} color="text-green-600" />
        <Card title="T. Prom. Entre Fallas (MTBF)" value={`${mtbfDays} Días`} icon={Activity} color="text-indigo-600" />
        <Card title="Cumplimiento de Rutas" value={`${routeCompliance}%`} icon={Gauge} color="text-blue-600" />
        <Card title="Costo Promedio Mantenimiento" value={`$${maintenanceAverage.toLocaleString()}`} icon={DollarSign} color="text-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <FleetLocationMap />
        </div>
        <Card title="Semáforo de Estado de Flota" icon={Truck} color="text-indigo-600">
          <StatusSemaphore />
        </Card>
      </div>

      {/* MODULO 2: Análisis de Mantenimiento Predictivo */}
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">2. Análisis de Mantenimiento Predictivo</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-1">
          <Card title="Alertas Proactivas" color="text-yellow-600">
            <PredictiveAlerts />
          </Card>
        </div>
        <div className="md:col-span-2">
          <NextServiceProjection />
        </div>
      </div>

      {/* MODULO 3: Eficiencia Operacional y Costos */}
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">3. Eficiencia Operacional y Costos</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <CostPerKMChart />
        <div className="lg:col-span-2">
          <DriverEfficiencyChart />
        </div>
      </div>

      {/* MODULO 4: Indicadores de Mejora Continua */}
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">4. Indicadores de Mejora Continua</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <FailureTrendsChart />
        <RouteEfficiencyPie />
      </div>

      {/* Tabla de Flota con Drill-Down */}
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">5. Gestión de Unidades y Reportes</h2>
      <FleetTable />

      {/* Modal de Drill-Down */}
      {selectedTruck && (
        <TruckDetail
          truck={selectedTruck}
          onClose={() => setSelectedTruck(null)}
        />
      )}
    </div>
  );
};

export default App;