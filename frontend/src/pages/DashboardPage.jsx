import {
  useEffect,
  useState,
} from 'react';

import { motion } from 'framer-motion';

import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ListTodo,
  Users,
  FolderKanban,
  ShieldCheck,
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
 PieChart,
  Pie,
} from 'recharts';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

import { cn } from '../lib/utils';

function DashboardPage() {
  const [stats, setStats] =
    useState(null);

  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [
        statsRes,
        meRes,
        teamsRes,
        projectsRes,
      ] = await Promise.all([
        fetch('/api/stats', {
          credentials: 'include',
        }),

        fetch('/api/auth/me', {
          credentials: 'include',
        }),

        fetch('/api/teams', {
          credentials: 'include',
        }),

        fetch('/api/projects', {
          credentials: 'include',
        }),
      ]);

      const [
        statsData,
        meData,
        teamsData,
        projectsData,
      ] = await Promise.all([
        statsRes.json(),
        meRes.json(),
        teamsRes.json(),
        projectsRes.json(),
      ]);

      setUser(meData.user);

      setStats({
        ...statsData,

        total_teams:
          teamsData.length || 0,

        total_projects:
          projectsData.length || 0,
      });
    } catch (err) {
      console.error(err);

      setStats({
        total_tasks: 0,
        in_progress_tasks: 0,
        completed_tasks: 0,
        overdue_tasks: 0,
        todo_tasks: 0,
        total_projects: 0,
        total_teams: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="p-10 text-center text-slate-500 font-medium">
        Loading workspace...
      </div>
    );
  }

  const summaryStats = [
    {
      label: 'Teams',

      value:
        stats.total_teams || 0,

      icon: Users,

      color: 'bg-indigo-500',

      progress: '85%',
    },

    {
      label: 'Projects',

      value:
        stats.total_projects || 0,

      icon: FolderKanban,

      color: 'bg-violet-500',

      progress: '70%',
    },

    {
      label: 'Tasks',

      value:
        stats.total_tasks || 0,

      icon: ListTodo,

      color: 'bg-slate-500',

      progress: '100%',
    },

    {
      label: 'Completed',

      value:
        stats.completed_tasks ||
        0,

      icon: CheckCircle2,

      color: 'bg-emerald-500',

      progress: '60%',
    },

    {
      label: 'In Progress',

      value:
        stats.in_progress_tasks ||
        0,

      icon: Clock,

      color: 'bg-amber-500',

      progress: '40%',
    },

    {
      label: 'Overdue',

      value:
        stats.overdue_tasks || 0,

      icon: AlertCircle,

      color: 'bg-rose-500',

      progress: '15%',

      text: 'text-rose-600',
    },
  ];

  const chartData = [
    {
      name: 'TODO',

      value:
        stats.todo_tasks || 0,

      color: '#64748b',
    },

    {
      name: 'IN PROGRESS',

      value:
        stats.in_progress_tasks ||
        0,

      color: '#f59e0b',
    },

    {
      name: 'COMPLETED',

      value:
        stats.completed_tasks ||
        0,

      color: '#10b981',
    },
  ];

  const completionRate =
    Math.round(
      ((stats.completed_tasks ||
        0) /
        (stats.total_tasks || 1)) *
        100
    );

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 shrink-0 sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            WORK{' '}
            <span className="text-primary italic">
              OVERVIEW
            </span>
          </h1>

          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
            Workspace Analytics &
            Team Insights
          </p>
        </div>

        {/* USER ROLE */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-primary" />

          <div className="flex flex-col">
            <span className="text-xs font-bold">
              {user?.name || 'User'}
            </span>

            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              {user?.role === 'ADMIN'
                ? 'TEAM ADMIN'
                : 'MEMBER'}
            </span>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <div className="p-10 space-y-10 max-w-7xl mx-auto w-full">
        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {summaryStats.map(
            (stat, i) => (
              <motion.div
                key={stat.label}
                initial={{
                  opacity: 0,
                  scale: 0.9,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  delay: i * 0.08,
                  type: 'spring',
                  stiffness: 100,
                }}
              >
                <Card className="p-6 rounded-2xl border-slate-200/50 hover:border-primary/20 transition-all group h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <stat.icon className="w-16 h-16" />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={cn(
                          'p-2.5 rounded-xl bg-slate-100',
                          stat.text
                            ? 'bg-rose-50'
                            : ''
                        )}
                      >
                        <stat.icon
                          className={cn(
                            'w-5 h-5',
                            stat.text
                              ? 'text-rose-500'
                              : 'text-slate-700'
                          )}
                        />
                      </div>

                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        LIVE
                      </span>
                    </div>

                    <p
                      className={cn(
                        'text-[10px] font-black uppercase tracking-[0.15em] mb-1.5',
                        stat.text
                          ? stat.text
                          : 'text-slate-500'
                      )}
                    >
                      {stat.label}
                    </p>

                    <h3
                      className={cn(
                        'text-4xl font-display font-black tracking-tight',
                        stat.text
                          ? stat.text
                          : 'text-slate-900'
                      )}
                    >
                      {String(
                        stat.value
                      ).padStart(2, '0')}
                    </h3>

                    <div className="mt-6 space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                        <span>
                          PERFORMANCE
                        </span>

                        <span className="text-primary">
                          {Math.floor(
                            Math.random() *
                              20 +
                              80
                          )}
                          %
                        </span>
                      </div>

                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width:
                              stat.progress,
                          }}
                          transition={{
                            delay:
                              i * 0.1 +
                              0.5,
                            duration: 1,
                          }}
                          className={cn(
                            'h-full rounded-full',
                            stat.color
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          )}
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* BAR CHART */}
          <Card className="lg:col-span-2 rounded-2xl border-slate-200/50">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="text-sm font-display font-bold uppercase tracking-tight">
                Task Distribution
              </CardTitle>
            </CardHeader>

            <CardContent className="h-[350px] pt-8">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="value"
                    radius={[
                      8, 8, 0, 0,
                    ]}
                    barSize={40}
                  >
                    {chartData.map(
                      (
                        entry,
                        index
                      ) => (
                        <Cell
                          key={index}
                          fill={
                            entry.color
                          }
                        />
                      )
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* PIE CHART */}
          <Card className="rounded-2xl border-slate-200/50 overflow-hidden">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center space-x-2 text-sm font-display font-bold uppercase tracking-tight">
                <Users className="w-4 h-4 text-primary" />

                <span>
                  Completion Efficiency
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="h-[350px] flex flex-col items-center justify-center relative">
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className="text-3xl font-display font-black text-slate-900 leading-none">
                  {completionRate}%
                </span>

                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                  EFFICIENCY
                </span>
              </div>

              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map(
                      (
                        entry,
                        index
                      ) => (
                        <Cell
                          key={index}
                          fill={
                            entry.color
                          }
                        />
                      )
                    )}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;