import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, Search, Folder, Calendar, Plus, CheckSquare, ArrowRight, Trash2 } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const Projects = () => {
  const projects = useStore((state) => state.projects);
  const tasks = useStore((state) => state.tasks);
  const employees = useStore((state) => state.employees);

  const addItem = useStore((state) => state.addItem);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const { register: regTask, handleSubmit: handleTaskSubmit, reset: resetTask } = useForm();
  const { register: regProj, handleSubmit: handleProjSubmit, reset: resetProj } = useForm();

  // Selected Project details
  const activeProject = projects.find((p) => p.id === selectedProjectId);
  const projectTasks = tasks.filter((t) => t.projectId === selectedProjectId);

  // Group tasks by status
  const columns = {
    'todo': { label: 'To Do', items: projectTasks.filter((t) => t.status === 'todo') },
    'in-progress': { label: 'In Progress', items: projectTasks.filter((t) => t.status === 'in-progress') },
    'review': { label: 'In Review', items: projectTasks.filter((t) => t.status === 'review') },
    'done': { label: 'Resolved', items: projectTasks.filter((t) => t.status === 'done') },
  };

  // Add Project
  const onSubmitProject = async (data) => {
    try {
      const savedProj = await addItem('projects', {
        name: data.name,
        description: data.description,
        status: 'Planning',
        progress: 0,
        client: data.client || 'Internal',
        dueDate: data.dueDate,
      });
      setSelectedProjectId(savedProj.id);
      setIsProjectModalOpen(false);
      resetProj();
    } catch (e) {
      console.error(e);
    }
  };

  // Add Task
  const onSubmitTask = async (data) => {
    const selectedAssignee = employees.find((e) => e.id === data.assigneeId);
    try {
      await addItem('tasks', {
        projectId: selectedProjectId,
        name: data.name,
        description: data.description,
        status: 'todo',
        priority: data.priority,
        assignee: selectedAssignee ? selectedAssignee.name : 'Unassigned',
        assigneeAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&auto=format&fit=crop&q=80',
        dueDate: data.dueDate,
      });
      setIsTaskModalOpen(false);
      resetTask();
    } catch (e) {
      console.error(e);
    }
  };

  // Move task to next stage
  const handleAdvanceTask = async (taskId, currentStatus) => {
    const statusFlow = ['todo', 'in-progress', 'review', 'done'];
    const nextIdx = statusFlow.indexOf(currentStatus) + 1;
    if (nextIdx < statusFlow.length) {
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        await updateItem('tasks', taskId, {
          ...task,
          status: statusFlow[nextIdx],
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Project Taskboards
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">
            Track workflow boards, sprint deliverables, and team deadlines.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button onClick={() => setIsProjectModalOpen(true)} variant="secondary" icon={PlusCircle}>
            Add Project
          </Button>
          <Button
            onClick={() => setIsTaskModalOpen(true)}
            variant="primary"
            icon={PlusCircle}
            disabled={!selectedProjectId}
          >
            Create Task
          </Button>
        </div>
      </div>

      {/* Project Selector dropdown */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          Select Active Project:
        </label>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-3.5 py-2 font-semibold outline-none focus:ring-2 focus:ring-brand-500/25"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          {projects.length === 0 && <option value="">No projects registered.</option>}
        </select>
      </div>

      {activeProject && (
        <Card variant="glass" className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-display flex items-center">
              <Folder className="w-4 h-4 mr-2 text-brand-500" />
              {activeProject.name}
            </h2>
            <p className="text-xs text-slate-450">{activeProject.description}</p>
          </div>
          <div className="flex items-center space-x-6 text-xs">
            <div className="text-right">
              <p className="text-slate-400">Due Threshold</p>
              <p className="font-bold text-slate-700 dark:text-slate-200 mt-0.5">{activeProject.dueDate}</p>
            </div>
            <div className="w-28">
              <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1 font-bold">
                <span>Task progress</span>
                <span>{activeProject.progress}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-brand-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${activeProject.progress}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Kanban columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Object.entries(columns).map(([colKey, col]) => (
          <div key={colKey} className="flex flex-col space-y-3 bg-slate-50/50 dark:bg-slate-900/25 p-4 rounded-xl border border-slate-200/50 dark:border-slate-850/40">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400">
                {col.label}
              </h3>
              <Badge variant={colKey === 'done' ? 'success' : colKey === 'in-progress' ? 'warning' : 'info'}>
                {col.items.length}
              </Badge>
            </div>
            <div className="flex-1 space-y-3 min-h-[300px]">
              {col.items.map((task) => (
                <div
                  key={task.id}
                  className="p-4 rounded-lg bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 shadow-sm hover:border-brand-500/30 transition-all flex flex-col justify-between space-y-3"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200">
                      {task.name}
                    </h4>
                    <p className="text-[10px] text-slate-450 mt-1">{task.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-900 pt-3">
                    <div className="flex items-center space-x-2">
                      <img src={task.assigneeAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                      <span className="text-[10px] text-slate-400 font-semibold">{task.assignee}</span>
                    </div>
                    {colKey !== 'done' ? (
                      <button
                        onClick={() => handleAdvanceTask(task.id, task.status)}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => deleteItem('tasks', task.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add Project Modal */}
      <Modal isOpen={isProjectModalOpen} onClose={() => setIsProjectModalOpen(false)} title="Register Enterprise Project">
        <form onSubmit={handleProjSubmit(onSubmitProject)} className="space-y-4">
          <Input
            {...regProj('name', { required: 'Project name is required' })}
            label="Project Title"
            placeholder="e.g. Stark Mobile App integration"
          />
          <Input
            {...regProj('description')}
            label="Brief Description"
            placeholder="e.g. Build API hooks and client handshake credentials."
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              {...regProj('client')}
              label="Client / Sponsor"
              placeholder="e.g. Stark Industries"
            />
            <Input
              {...regProj('dueDate', { required: 'Required' })}
              label="Deadline Date"
              type="date"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsProjectModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title="Create Workflow Task">
        <form onSubmit={handleTaskSubmit(onSubmitTask)} className="space-y-4">
          <Input
            {...regTask('name', { required: 'Task title is required' })}
            label="Task Name"
            placeholder="e.g. Setup SSL keys"
          />
          <Input
            {...regTask('description')}
            label="Task Description"
            placeholder="e.g. Generate and configure cert paths."
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              {...regTask('priority', { required: 'Priority is required' })}
              label="Priority Level"
              options={[
                { value: 'Low', label: 'Low priority' },
                { value: 'Medium', label: 'Medium priority' },
                { value: 'High', label: 'High priority' },
                { value: 'Urgent', label: 'Urgent priority' },
              ]}
            />
            <Select
              {...regTask('assigneeId', { required: 'Assignee is required' })}
              label="Assign Member"
              options={[
                { value: '', label: 'Select staff member...' },
                ...employees.map((e) => ({ value: e.id, label: e.name })),
              ]}
            />
          </div>
          <Input
            {...regTask('dueDate', { required: 'Required' })}
            label="Task Deadline Date"
            type="date"
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Projects;
