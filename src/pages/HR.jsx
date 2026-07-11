import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, UserCheck, Calendar, DollarSign, Users, Briefcase, FileSignature } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const HR = () => {
  const employees = useStore((state) => state.employees);
  const attendance = useStore((state) => state.attendance);
  const leaves = useStore((state) => state.leaves);
  const bankAccounts = useStore((state) => state.bankAccounts);

  const addItem = useStore((state) => state.addItem);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [activeTab, setActiveTab] = useState('directory'); // directory | attendance | leaves | payroll
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmitEmployee = async (data) => {
    const newEmp = {
      name: data.name,
      department: data.department,
      designation: data.designation,
      email: data.email,
      salary: Number(data.salary),
      status: 'Active',
      joinDate: data.joinDate,
    };

    try {
      await addItem('employees', newEmp);
      setIsModalOpen(false);
      reset();
    } catch (e) {
      console.error(e);
    }
  };

  // Disburse Monthly Payroll Action
  const handleDisbursePayroll = async () => {
    const totalPayrollAmt = employees.reduce((sum, emp) => sum + emp.salary, 0);

    try {
      // Log payroll expense to accounting ledger
      await addItem('transactions', {
        date: new Date().toISOString().split('T')[0],
        description: `Monthly Salary Disbursement - All Departments`,
        category: 'Payroll Expense',
        type: 'Expense',
        amount: totalPayrollAmt,
        accountId: 'bank-1', // Silicon Valley Bank checking
        referenceId: '',
      });

      // Update SVB balance
      const svbAccount = bankAccounts.find((b) => b.id === 'bank-1');
      if (svbAccount) {
        await updateItem('bankAccounts', 'bank-1', {
          ...svbAccount,
          balance: svbAccount.balance - totalPayrollAmt,
        });
      }

      useStore.getState().addToast(`Disbursed salary totaling $${totalPayrollAmt.toLocaleString()}!`, 'success');
    } catch (e) {
      console.error(e);
    }
  };

  // Leave Approval Action
  const handleApproveLeave = async (leaveId) => {
    const leaveLog = leaves.find((l) => l.id === leaveId);
    if (leaveLog) {
      await updateItem('leaves', leaveId, {
        ...leaveLog,
        status: 'Approved',
        approvedBy: 'Sophia Alvarez (HR Manager)',
      });
    }
  };

  const employeeColumns = [
    { key: 'name', label: 'Name' },
    { key: 'department', label: 'Department' },
    { key: 'designation', label: 'Designation' },
    { key: 'email', label: 'Email' },
    {
      key: 'salary',
      label: 'Monthly Salary',
      render: (row) => `$${row.salary.toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'danger'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          onClick={() => deleteItem('employees', row.id)}
          className="text-xs text-rose-500 hover:underline"
        >
          Remove
        </button>
      ),
    },
  ];

  const attendanceColumns = [
    {
      key: 'employeeId',
      label: 'Employee Name',
      render: (row) => {
        const emp = employees.find((e) => e.userId === row.employeeId || e.id === row.employeeId);
        return emp ? emp.name : 'Unknown Employee';
      },
    },
    { key: 'date', label: 'Date' },
    { key: 'checkIn', label: 'Clock In' },
    { key: 'checkOut', label: 'Clock Out' },
    {
      key: 'hoursWorked',
      label: 'Hours Worked',
      render: (row) => `${row.hoursWorked} hrs`,
    },
    {
      key: 'status',
      label: 'Shift Status',
      render: (row) => {
        const variant = row.status === 'On Time' || row.status === 'Present' ? 'success' : 'warning';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
  ];

  const leaveColumns = [
    { key: 'employeeName', label: 'Employee' },
    { key: 'type', label: 'Leave Type' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    { key: 'totalDays', label: 'Days' },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variant = row.status === 'Approved' ? 'success' : 'warning';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.status === 'Pending' ? (
          <Button onClick={() => handleApproveLeave(row.id)} variant="success" size="sm">
            Approve
          </Button>
        ) : (
          <span className="text-[10px] text-slate-400 italic">Approved by HR</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Human Resources Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Staff rosters, attendance check-ins, leave approvals, and payroll dispersals.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" icon={PlusCircle}>
          Register Employee
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'directory'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Staff Directory
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'attendance'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Attendance Sheets
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'leaves'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Leave Applications
        </button>
        <button
          onClick={() => setActiveTab('payroll')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'payroll'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Payroll Center
        </button>
      </div>

      {/* Directories */}
      {activeTab === 'directory' && (
        <Card variant="glass">
          <Table
            columns={employeeColumns}
            data={employees}
            searchPlaceholder="Search employees by name, role or department..."
            searchKeys={['name', 'department', 'designation', 'email']}
          />
        </Card>
      )}

      {/* Attendance sheets */}
      {activeTab === 'attendance' && (
        <Card variant="glass">
          <Table
            columns={attendanceColumns}
            data={attendance}
            searchPlaceholder="Search attendance logs..."
            searchKeys={['date', 'status']}
          />
        </Card>
      )}

      {/* Leaves applications */}
      {activeTab === 'leaves' && (
        <Card variant="glass">
          <Table
            columns={leaveColumns}
            data={leaves}
            searchPlaceholder="Search leave requests..."
            searchKeys={['employeeName', 'type', 'status']}
          />
        </Card>
      )}

      {/* Payroll center */}
      {activeTab === 'payroll' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card variant="glass">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display">
                Current Roster Monthly Payroll
              </h3>
              <div className="space-y-4">
                {employees.map((emp) => (
                  <div key={emp.id} className="flex justify-between items-center p-3 rounded-lg border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/30 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{emp.name}</p>
                      <p className="text-[10px] text-slate-400">{emp.department} — {emp.designation}</p>
                    </div>
                    <div className="text-right font-semibold">
                      <p className="text-slate-900 dark:text-white">${emp.salary.toLocaleString()}</p>
                      <p className="text-[9px] text-emerald-500">Auto Disbursed</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card variant="glass">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display flex items-center">
                <FileSignature className="w-4 h-4 mr-2 text-brand-500" />
                Payroll Calculations
              </h3>
              <div className="space-y-3 text-xs font-semibold">
                <div className="flex justify-between text-slate-500">
                  <span>Active Workers Count:</span>
                  <span>{employees.length} employees</span>
                </div>
                <div className="flex justify-between text-slate-900 dark:text-white font-bold border-t border-slate-200 dark:border-slate-800 pt-3 text-sm">
                  <span>Grand Total Payroll Cost:</span>
                  <span>${employees.reduce((sum, emp) => sum + emp.salary, 0).toLocaleString()}</span>
                </div>
                <div className="pt-4">
                  <Button onClick={handleDisbursePayroll} variant="primary" className="w-full" icon={DollarSign}>
                    Disburse Department Salaries
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Roster Employee">
        <form onSubmit={handleSubmit(onSubmitEmployee)} className="space-y-4">
          <Input
            {...register('name', { required: 'Name is required' })}
            label="Full Name"
            placeholder="e.g. Sarah Jenkins"
            error={errors.name}
          />

          <Input
            {...register('email', { required: 'Email is required' })}
            label="Work Email"
            placeholder="e.g. employee@acme.com"
            type="email"
            error={errors.email}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              {...register('department', { required: 'Department is required' })}
              label="Staff Department"
              options={[
                { value: 'Executive', label: 'Executive Management' },
                { value: 'Engineering', label: 'Engineering Development' },
                { value: 'Finance', label: 'Finance & Accounting' },
                { value: 'Human Resources', label: 'Human Resources' },
                { value: 'Operations', label: 'Logistics Operations' },
              ]}
              error={errors.department}
            />
            <Input
              {...register('designation', { required: 'Designation is required' })}
              label="Job Designation"
              placeholder="e.g. Senior Frontend Engineer"
              error={errors.designation}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              {...register('salary', { required: 'Salary is required' })}
              label="Monthly Salary ($)"
              type="number"
              error={errors.salary}
            />
            <Input
              {...register('joinDate', { required: 'Join Date is required' })}
              label="Hire Date"
              type="date"
              error={errors.joinDate}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Register Employee
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HR;
