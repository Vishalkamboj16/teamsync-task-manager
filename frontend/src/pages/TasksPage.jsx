import React, {
  useEffect,
  useState,
} from 'react';

import {
  motion,
  AnimatePresence,
} from 'framer-motion';

import {
  Plus,
  CheckSquare,
  Calendar,
  User as UserIcon,
  CheckCircle2,
  ShieldCheck,
  Clock3,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import { Input } from '../components/ui/Input';

import {
  Card,
  CardContent,
} from '../components/ui/Card';

import { cn } from '../lib/utils';

function TasksPage({
  user,
}) {
  const [tasks, setTasks] =
    useState([]);

  const [projects, setProjects] =
    useState([]);

  const [users, setUsers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [showModal, setShowModal] =
    useState(false);

  const [filter, setFilter] =
    useState('ALL');

  const [newTask, setNewTask] =
    useState({
      project_id: '',
      title: '',
      description: '',
      assigned_to: '',
      due_date: '',
    });

  // =====================================
  // FETCH DATA
  // =====================================

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [
        tasksRes,
        projectsRes,
        usersRes,
      ] = await Promise.all([
        fetch('/api/tasks', {
          credentials:
            'include',
        }),

        fetch('/api/projects', {
          credentials:
            'include',
        }),

        fetch('/api/users', {
          credentials:
            'include',
        }),
      ]);

      const [
        tasksData,
        projectsData,
        usersData,
      ] = await Promise.all([
        tasksRes.json(),
        projectsRes.json(),
        usersRes.json(),
      ]);

      setTasks(tasksData);

      setProjects(projectsData);

      setUsers(usersData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // CREATE TASK
  // =====================================

  const handleCreate = async (
    e
  ) => {
    e.preventDefault();

    try {
      const res = await fetch(
        '/api/tasks',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          credentials:
            'include',

          body: JSON.stringify({
            ...newTask,

            assigned_to:
              newTask.assigned_to ||
              null,

            due_date:
              newTask.due_date ||
              null,
          }),
        }
      );

      const data =
        await res.json();

      if (!res.ok) {
        alert(
          data.error ||
            'Failed to create task'
        );

        return;
      }

      await fetchData();

      setShowModal(false);

      setNewTask({
        project_id: '',
        title: '',
        description: '',
        assigned_to: '',
        due_date: '',
      });
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // UPDATE STATUS
  // =====================================

  const updateStatus = async (
    id,
    status
  ) => {
    try {
      const res = await fetch(
        `/api/tasks/${id}`,
        {
          method: 'PATCH',

          headers: {
            'Content-Type':
              'application/json',
          },

          credentials:
            'include',

          body: JSON.stringify({
            status,
          }),
        }
      );

      if (res.ok) {
        setTasks((prev) =>
          prev.map((task) =>
            task._id === id
              ? {
                  ...task,
                  status,
                }
              : task
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // FILTERS
  // =====================================

  const filteredTasks =
    tasks.filter(
      (task) =>
        filter === 'ALL' ||
        task.status === filter
    );

  // =====================================
  // STATUS BADGE
  // =====================================

  const getStatusBadge = (
    status
  ) => {
    const styles = {
      TODO:
        'bg-slate-100 text-slate-600 border-slate-200',

      IN_PROGRESS:
        'bg-amber-50 text-amber-600 border-amber-100',

      PENDING_APPROVAL:
        'bg-violet-50 text-violet-600 border-violet-100',

      COMPLETED:
        'bg-green-50 text-green-600 border-green-100',
    };

    return (
      <span
        className={cn(
          'px-2 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider',
          styles[status]
        )}
      >
        {status.replaceAll(
          '_',
          ' '
        )}
      </span>
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            TASK{' '}
            <span className="text-primary italic">
              CONTROL
            </span>
          </h1>

          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
            Team Task Workflow
          </p>
        </div>

        {/* ADMIN ONLY */}
        {user?.isTeamAdmin && (
          <Button
            onClick={() =>
              setShowModal(true)
            }
            className="rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />

            Add Task
          </Button>
        )}
      </header>

      {/* CONTENT */}
      <div className="p-10 space-y-8 max-w-7xl mx-auto w-full">
        {/* FILTERS */}
        <div className="flex flex-wrap gap-2">
          {[
            'ALL',
            'TODO',
            'IN_PROGRESS',
            'PENDING_APPROVAL',
            'COMPLETED',
          ].map((f) => (
            <button
              key={f}
              onClick={() =>
                setFilter(f)
              }
              className={cn(
                'px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                filter === f
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-400 bg-slate-100'
              )}
            >
              {f.replaceAll(
                '_',
                ' '
              )}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="p-20 text-center">
            Loading tasks...
          </div>
        ) : filteredTasks.length ===
          0 ? (
          <div className="p-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <CheckSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />

            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              No tasks found
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredTasks.map(
                (task) => {
                  const isAssignedUser =
                    task.assigned_to ===
                    user?.id;

                  return (
                    <motion.div
                      key={task._id}
                      layout
                      initial={{
                        opacity: 0,
                        y: 10,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                      }}
                    >
                      <Card className="rounded-2xl hover:border-primary/40 transition-all">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row gap-5 lg:items-center">
                            {/* STATUS ICON */}
                            <div
                              className={cn(
                                'w-10 h-10 rounded-2xl flex items-center justify-center',
                                task.status ===
                                  'COMPLETED'
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-slate-100 text-slate-600'
                              )}
                            >
                              {task.status ===
                              'COMPLETED' ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <Clock3 className="w-5 h-5" />
                              )}
                            </div>

                            {/* TASK INFO */}
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h3 className="text-lg font-bold text-slate-900">
                                  {
                                    task.title
                                  }
                                </h3>

                                {getStatusBadge(
                                  task.status
                                )}
                              </div>

                              <p className="text-sm text-slate-500">
                                {
                                  task.description
                                }
                              </p>

                              <div className="flex flex-wrap items-center gap-5 mt-4 text-xs text-slate-500">
                                <div className="flex items-center">
                                  <CheckSquare className="w-3 h-3 mr-1" />

                                  {
                                    task.project_name
                                  }
                                </div>

                                <div className="flex items-center">
                                  <UserIcon className="w-3 h-3 mr-1" />

                                  {task.assigned_name ||
                                    'Unassigned'}
                                </div>

                                {task.due_date && (
                                  <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />

                                    {new Date(
                                      task.due_date
                                    ).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex flex-wrap gap-2">
                              {/* MEMBER */}
                              {!user?.isTeamAdmin &&
                                isAssignedUser && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        updateStatus(
                                          task._id,
                                          'IN_PROGRESS'
                                        )
                                      }
                                    >
                                      Start
                                    </Button>

                                    <Button
                                      size="sm"
                                      onClick={() =>
                                        updateStatus(
                                          task._id,
                                          'PENDING_APPROVAL'
                                        )
                                      }
                                    >
                                      Submit
                                    </Button>
                                  </>
                                )}

                              {/* ADMIN */}
                              {user?.isTeamAdmin &&
                                task.status ===
                                  'PENDING_APPROVAL' && (
                                  <Button
                                    size="sm"
                                    className="bg-emerald-600 hover:bg-emerald-700"
                                    onClick={() =>
                                      updateStatus(
                                        task._id,
                                        'COMPLETED'
                                      )
                                    }
                                  >
                                    <ShieldCheck className="w-4 h-4 mr-2" />

                                    Approve
                                  </Button>
                                )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                }
              )}
            </AnimatePresence>
          </div>
        )}

        {/* MODAL */}
        {showModal &&
          user?.isTeamAdmin && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.9,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="text-xl font-bold">
                    Create Task
                  </h2>

                  <button
                    onClick={() =>
                      setShowModal(
                        false
                      )
                    }
                    className="text-slate-400 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <form
                  onSubmit={
                    handleCreate
                  }
                  className="p-6 space-y-4"
                >
                  {/* PROJECT */}
                  <select
                    required
                    className="w-full h-12 px-4 rounded-xl border border-slate-200"
                    value={
                      newTask.project_id
                    }
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        project_id:
                          e.target
                            .value,
                      })
                    }
                  >
                    <option value="">
                      Select Project
                    </option>

                    {projects.map(
                      (
                        project
                      ) => (
                        <option
                          key={
                            project._id
                          }
                          value={
                            project._id
                          }
                        >
                          {
                            project.name
                          }
                        </option>
                      )
                    )}
                  </select>

                  {/* TITLE */}
                  <Input
                    required
                    placeholder="Task title"
                    value={
                      newTask.title
                    }
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        title:
                          e.target
                            .value,
                      })
                    }
                  />

                  {/* DESCRIPTION */}
                  <textarea
                    className="w-full min-h-[120px] rounded-xl border border-slate-200 p-4 text-sm"
                    placeholder="Task description..."
                    value={
                      newTask.description
                    }
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        description:
                          e.target
                            .value,
                      })
                    }
                  />

                  {/* ASSIGN */}
                  <select
                    className="w-full h-12 px-4 rounded-xl border border-slate-200"
                    value={
                      newTask.assigned_to
                    }
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        assigned_to:
                          e.target
                            .value,
                      })
                    }
                  >
                    <option value="">
                      Assign Member
                    </option>

                    {users.map(
                      (user) => (
                        <option
                          key={
                            user._id
                          }
                          value={
                            user._id
                          }
                        >
                          {
                            user.name
                          }
                        </option>
                      )
                    )}
                  </select>

                  {/* DATE */}
                  <Input
                    type="date"
                    value={
                      newTask.due_date
                    }
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        due_date:
                          e.target
                            .value,
                      })
                    }
                  />

                  {/* BUTTONS */}
                  <div className="flex justify-end gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setShowModal(
                          false
                        )
                      }
                    >
                      Cancel
                    </Button>

                    <Button type="submit">
                      Create Task
                    </Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
      </div>
    </div>
  );
}

export default TasksPage;