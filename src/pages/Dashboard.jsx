import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  Clock,
  PlusCircle,
  FileText,
  UserPlus,
  Play,
  CheckCircle,
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { RevenueExpenseChart, CashFlowBarChart } from '../components/charts/DashboardCharts';

export const Dashboard = () => {
  const navigate = useNavigate();

  const user = useStore((state) => state.user);
  const company = useStore((state) => state.company);
  const products = useStore((state) => state.products);
  const sales = useStore((state) => state.sales);
  const transactions = useStore((state) => state.transactions);
  const tasks = useStore((state) => state.tasks);
  const auditLogs = useStore((state) => state.auditLogs);
  const attendance = useStore((state) => state.attendance);
  const fetchAllTenantData = useStore((state) => state.fetchAllTenantData);
  const addItem = useStore((state) => state.addItem);

  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInId, setClockInId] = useState(null);

  // Sync data on page load
  useEffect(() => {
    fetchAllTenantData();
  }, [fetchAllTenantData]);

  // Check today's clock in status
  useEffect(() => {
    if (attendance && attendance.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const todayLog = attendance.find((a) => a.date === today);
      if (todayLog) {
        setIsClockedIn(todayLog.checkOut === '-');
        setClockInId(todayLog.id);
      }
    }
  }, [attendance]);

  // Calculations
  const totalRevenue = sales.reduce((acc, sale) => acc + (sale.grandTotal || 0), 0);
  const totalExpenses = transactions
    .filter((tx) => tx.type === 'Expense')
    .reduce((acc, tx) => acc + (tx.amount || 0), 0);
  const netProfit = totalRevenue - totalExpenses;

  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const pendingPayments = sales
    .filter((s) => s.status === 'Unpaid' || s.status === 'Partially Paid')
    .reduce((acc, s) => acc + (s.grandTotal - s.amountPaid), 0);

  // Today's tasks assigned to active user
  const myTasks = tasks.filter(
    (t) =>
      t.status !== 'done' &&
      (!t.assignee || t.assignee.toLowerCase().includes(user?.displayName?.toLowerCase()))
  );

  // Clock In Action
  const handleClockToggle = async () => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (!isClockedIn) {
      // Clock In
      const log = await addItem('attendance', {
        employeeId: user?.uid || 'emp-user',
        date: today,
        checkIn: nowTime,
        checkOut: '-',
        hoursWorked: 0,
        status: 'On Time',
      });
      setClockInId(log.id);
      setIsClockedIn(true);
    } else if (clockInId) {
      // Clock Out
      const attendanceLogs = useStore.getState().attendance;
      const currentLog = attendanceLogs.find((a) => a.id === clockInId);
      if (currentLog) {
        // Calculate hours roughly
        await useStore.getState().updateItem('attendance', clockInId, {
          ...currentLog,
          checkOut: nowTime,
          hoursWorked: 8, // mocked 8 hours
        });
        setIsClockedIn(false);
        setClockInId(null);
      }
    }
  };

  // Mock data mapping for charts (adds dynamic feel based on aggregate values)
  const chartData = [
    { name: 'Jan', Revenue: 8000, Expenses: 4000 },
    { name: 'Feb', Revenue: 12000, Expenses: 6500 },
    { name: 'Mar', Revenue: 18000, Expenses: 11000 },
    { name: 'Apr', Revenue: 21000, Expenses: 14000 },
    { name: 'May', Revenue: 25000, Expenses: 15000 },
    { name: 'Jun', Revenue: totalRevenue > 0 ? totalRevenue * 0.4 : 29000, Expenses: totalExpenses > 0 ? totalExpenses * 0.4 : 17000 },
    { name: 'Jul', Revenue: totalRevenue > 0 ? totalRevenue * 0.6 : 34000, Expenses: totalExpenses > 0 ? totalExpenses * 0.6 : 19000 },
  ];

  const barChartData = [
    { name: 'Mon', Inflow: 4000, Outflow: 2400 },
    { name: 'Tue', Inflow: 3000, Outflow: 1398 },
    { name: 'Wed', Inflow: 2000, Outflow: 9800 },
    { name: 'Thu', Inflow: 2780, Outflow: 3908 },
    { name: 'Fri', Inflow: 1890, Outflow: 4800 },
    { name: 'Sat', Inflow: 2390, Outflow: 3800 },
    { name: 'Sun', Inflow: 3490, Outflow: 4300 },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Workspace Hub
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Realtime operations summary for <span className="font-semibold text-brand-500">{company?.name || 'Loading Company...'}</span>
          </p>
        </div>

        {/* Action Widgets */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleClockToggle}
            variant={isClockedIn ? 'danger' : 'success'}
            icon={Clock}
            size="sm"
          >
            {isClockedIn ? 'Clock Out Status' : 'Clock In Shift'}
          </Button>
          <Button onClick={() => navigate('/sales')} variant="primary" icon={PlusCircle} size="sm">
            Emit Invoice
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card variant="glass" hoverEffect>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Revenue (FY26)
              </p>
              <h3 className="text-2xl font-bold font-display text-slate-900 dark:text-white mt-1">
                ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-emerald-500 font-semibold mt-3 flex items-center">
            <span>+12.4% vs last quarter</span>
          </p>
        </Card>

        <Card variant="glass" hoverEffect>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Operating Cost
              </p>
              <h3 className="text-2xl font-bold font-display text-slate-900 dark:text-white mt-1">
                ${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-2 bg-rose-500/10 text-rose-500 rounded-lg">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3">
            Sum of transaction ledger costs
          </p>
        </Card>

        <Card variant="glass" hoverEffect>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Net Margin
              </p>
              <h3 className="text-2xl font-bold font-display text-slate-900 dark:text-white mt-1">
                ${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-2 bg-brand-500/10 text-brand-500 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-brand-500 font-semibold mt-3">
            Realtime margin calculation
          </p>
        </Card>

        <Card variant="glass" hoverEffect>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Low Stock Warning
              </p>
              <h3 className="text-2xl font-bold font-display text-slate-900 dark:text-white mt-1">
                {lowStockCount} items
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${lowStockCount > 0 ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 text-slate-400'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-3">
            Threshold warnings trigger alerts
          </p>
        </Card>
      </div>

      {/* Charts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="glass">
          <h4 className="text-sm font-semibold text-slate-950 dark:text-slate-100 mb-4 font-display">
            Revenue vs Operational Cost
          </h4>
          <RevenueExpenseChart data={chartData} />
        </Card>

        <Card variant="glass">
          <h4 className="text-sm font-semibold text-slate-950 dark:text-slate-100 mb-4 font-display">
            Weekly Transaction Cash Flow
          </h4>
          <CashFlowBarChart data={barChartData} />
        </Card>
      </div>

      {/* Lower Details: Tasks, Notifications, Audit logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Tasks */}
        <Card variant="glass" className="lg:col-span-1">
          <h4 className="text-sm font-semibold text-slate-950 dark:text-slate-100 mb-3 font-display">
            Today's Assignments ({myTasks.length})
          </h4>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {myTasks.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">
                All assigned duties resolved!
              </p>
            ) : (
              myTasks.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-lg bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/10 flex items-start space-x-3"
                >
                  <CheckCircle className="w-4 h-4 text-slate-400 mt-0.5 cursor-pointer hover:text-brand-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-150 truncate">
                      {t.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">
                      Limit: {t.dueDate}
                    </p>
                  </div>
                  <Badge variant={t.priority === 'Urgent' ? 'danger' : t.priority === 'High' ? 'warning' : 'info'}>
                    {t.priority}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Audit Logs */}
        <Card variant="glass" className="lg:col-span-2">
          <h4 className="text-sm font-semibold text-slate-950 dark:text-slate-100 mb-3 font-display">
            Tenant Audit Trail
          </h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">
                No ledger actions recorded.
              </p>
            ) : (
              auditLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-900/60 bg-slate-50/30 dark:bg-slate-950/20 text-xs"
                >
                  <div className="min-w-0 pr-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-250 truncate">
                      {log.details}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Triggered by {log.userName} ({log.action})
                    </p>
                  </div>
                  <span className="text-slate-450 text-[10px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
