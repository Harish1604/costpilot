import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  Activity,
  CreditCard,
  Database,
  LayoutDashboard,
  RefreshCw,
  Settings,
  ShieldAlert,
  TrendingDown,
  Zap,
  Box,
  Cpu,
  ArrowUpRight,
} from "lucide-react";

export default function App() {
  const [summary, setSummary] = useState({
    monthly_cost: 0,
    potential_savings: 0,
    waste_score: 0,
  });

  const [resources, setResources] = useState([]);
  const [tips, setTips] = useState([]);
  const [lastSync, setLastSync] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [resSummary, resResources, resTips] = await Promise.all([
        axios.get("http://127.0.0.1:8000/summary"),
        axios.get("http://127.0.0.1:8000/resources"),
        axios.get("http://127.0.0.1:8000/recommendations"),
      ]);

      setSummary(resSummary.data);
      setResources(resResources.data);
      setTips(resTips.data);
      setLastSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

  const trendData = [
    { name: "Mon", cost: 22 },
    { name: "Tue", cost: 25 },
    { name: "Wed", cost: 18 },
    { name: "Thu", cost: 24 },
    { name: "Fri", cost: 20 },
    { name: "Sat", cost: 15 },
    { name: "Sun", cost: Number(summary.monthly_cost) || 12 },
  ];

  const savingsCategories = [
    { name: "Idle Resources", value: 45, color: "#3b82f6" },
    { name: "Over-provisioned", value: 35, color: "#10b981" },
    { name: "Unused Storage", value: 20, color: "#f59e0b" },
  ];

  return (
    <div className="flex h-screen bg-[#050b1a] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#080f21] flex flex-col">
        <div className="p-6 flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40">
            <Zap className="text-white fill-white" size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">CostPilot</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active />
          <NavItem icon={<Box size={20} />} label="Infrastructure" />
          <NavItem icon={<TrendingDown size={20} />} label="Optimization" />
          <NavItem icon={<ShieldAlert size={20} />} label="Security" />
          <NavItem icon={<Database size={20} />} label="Storage" />
        </nav>

        <div className="p-6 border-t border-white/5">
          <NavItem icon={<Settings size={20} />} label="Settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#080f21]/50 backdrop-blur-md">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-white">Control Center</h2>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center space-x-2 text-sm text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>GCP Region: us-central1</span>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Potential Monthly Savings</p>
              <p className="text-emerald-400 font-bold text-lg">${summary.potential_savings}</p>
            </div>
            <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-400">
              <RefreshCw size={20} />
            </button>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <KpiCard
              title="Actual Spend"
              value={`$${summary.monthly_cost}`}
              icon={<CreditCard className="text-blue-400" />}
              trend="+4.2%"
              trendUp
              description="Current billing cycle"
            />
            <KpiCard
              title="Efficiency Score"
              value={`${100 - summary.waste_score}%`}
              icon={<Activity className="text-orange-400" />}
              trend="+12%"
              trendUp={true}
              description="Weighted efficiency"
            />
            <KpiCard
              title="Projected Savings"
              value={`$${summary.potential_savings}`}
              icon={<TrendingDown className="text-emerald-400" />}
              trend="Optimized"
              description="Available recommendations"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Activity size={120} />
              </div>
              <h3 className="text-lg font-medium text-white mb-6">Spend Forecast (Weekly)</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#475569" axisLine={false} tickLine={false} />
                    <YAxis stroke="#475569" axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0d1526", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                      itemStyle={{ color: "#fff" }}
                    />
                    <Area type="monotone" dataKey="cost" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCost)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/5">
              <h3 className="text-lg font-medium text-white mb-6">Savings Potential</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={savingsCategories}
                      innerRadius={80}
                      outerRadius={105}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {savingsCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0d1526", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                 {savingsCategories.map((c) => (
                    <div key={c.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full" style={{backgroundColor: c.color}} />
                        <span className="text-slate-400">{c.name}</span>
                      </div>
                      <span className="text-white font-medium">{c.value}%</span>
                    </div>
                 ))}
              </div>
            </div>
          </div>

          {/* Resources & Recommendations Split Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Resources Table */}
            <div className="glass-panel p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Box size={20} className="text-blue-400" /> Live Resources
                </h3>
                <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-slate-400 border border-white/5">
                  {resources.length} active services
                </span>
              </div>

              <div className="overflow-x-auto overflow-y-auto max-h-[400px]">
                <table className="w-full text-left">
                  <thead className="sticky top-0 bg-[#0d1526] z-10">
                    <tr className="text-slate-500 text-sm border-b border-white/5">
                      <th className="pb-4 font-medium">Service Name</th>
                      <th className="pb-4 font-medium text-center">Utilization</th>
                      <th className="pb-4 font-medium text-right">Daily Cost</th>
                      <th className="pb-4 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {resources.map((r, i) => (
                      <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="py-4 text-white font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                              <Cpu size={14} className="text-blue-400" />
                            </div>
                            {r.name}
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="w-32 mx-auto">
                            <div className="flex justify-between mb-1 text-[10px] text-slate-500 uppercase">
                              <span>CPU</span>
                              <span>{r.cpu}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 ${
                                  r.cpu > 80 ? 'bg-orange-500' : r.cpu < 15 ? 'bg-blue-400' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${Math.max(r.cpu, 5)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-right text-white font-medium">${r.cost}</td>
                        <td className="py-4 text-right">
                           <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recommendations Section */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col">
              <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                <ArrowUpRight size={20} className="text-emerald-400" /> Cost Optimizations
              </h3>

              <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px]">
                {tips.map((tip, i) => (
                  <div key={i} className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 group hover:border-emerald-500/40 transition-all cursor-pointer">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
                      <TrendingDown size={20} className="text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-slate-200 font-medium group-hover:text-white transition-colors">{tip}</p>
                      <p className="text-xs text-slate-500 mt-1 uppercase tracking-tight">Requires Action • Automated Tagging</p>
                    </div>
                  </div>
                ))}
              </div>

              <button className="mt-8 w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center space-x-2">
                <span>Authorize All Optimizations</span>
                <ArrowUpRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }) {
  return (
    <div className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all cursor-pointer group ${
      active ? "bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-[0_0_15px_rgba(37,99,235,0.1)]" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
    }`}>
      <span className={active ? "text-blue-400" : "group-hover:text-slate-300 transition-colors"}>{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  );
}

function KpiCard({ title, value, icon, trend, trendUp, description }) {
  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col relative overflow-hidden group hover:border-white/10 transition-all">
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all" />
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 rounded-xl bg-white/5 border border-white/5">
          {icon}
        </div>
        {trend && (
           <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-lg ${
             trend === "Optimized" ? "bg-emerald-500/10 text-emerald-400" :
             trendUp ? "bg-orange-500/10 text-orange-400" : "bg-emerald-500/10 text-emerald-400"
           }`}>
             {trend}
           </div>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <h4 className="text-3xl font-bold text-white mt-1">{value}</h4>
        <p className="text-slate-500 text-xs mt-2">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Idle: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    Healthy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    Unused: "bg-red-500/10 text-red-400 border-red-500/20",
    Overloaded: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${styles[status] || styles.Healthy}`}>
      {status}
    </span>
  );
}