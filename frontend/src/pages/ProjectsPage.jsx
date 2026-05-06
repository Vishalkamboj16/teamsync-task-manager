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
  FolderKanban,
  Search,
  MoreVertical,
  Calendar,
  Users,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import { Input } from '../components/ui/Input';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

export default function ProjectsPage({
  user,
}) {
  const [projects, setProjects] =
    useState([]);

  const [teams, setTeams] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [showModal, setShowModal] =
    useState(false);

  const [searchTerm, setSearchTerm] =
    useState('');

  const [newProject, setNewProject] =
    useState({
      name: '',
      description: '',
      team_id: '',
    });

  // =====================================
  // FETCH DATA
  // =====================================

  useEffect(() => {
    fetchProjects();
    fetchTeams();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch(
        '/api/projects',
        {
          credentials:
            'include',
        }
      );

      const data =
        await res.json();

      if (res.ok) {
        setProjects(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await fetch(
        '/api/teams',
        {
          credentials:
            'include',
        }
      );

      const data =
        await res.json();

      setTeams(data);
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // CREATE PROJECT
  // =====================================

  const handleCreate = async (
    e
  ) => {
    e.preventDefault();

    try {
      const res = await fetch(
        '/api/projects',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          credentials:
            'include',

          body: JSON.stringify(
            newProject
          ),
        }
      );

      if (res.ok) {
        await fetchProjects();

        setShowModal(false);

        setNewProject({
          name: '',
          description: '',
          team_id: '',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // FILTER
  // =====================================

  const filteredProjects =
    projects.filter(
      (project) =>
        project.name
          ?.toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          ) ||
        project.description
          ?.toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          )
    );

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            PROJECT{' '}
            <span className="text-primary italic">
              DIRECTORY
            </span>
          </h1>

          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
            Team Project Management
          </p>
        </div>

        {/* ADMIN ONLY */}
        {user?.isTeamAdmin && (
          <Button
            onClick={() =>
              setShowModal(true)
            }
            className="rounded-xl shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4 mr-2" />

            New Project
          </Button>
        )}
      </header>

      {/* CONTENT */}
      <div className="p-10 space-y-8 max-w-7xl mx-auto w-full">
        {/* SEARCH */}
        <div className="flex items-center justify-between gap-5">
          <div className="relative w-full max-w-sm group">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400 group-hover:text-primary transition-colors" />

            <Input
              placeholder="Search projects..."
              className="pl-11 rounded-xl border-slate-200/50 h-11"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(
                  e.target.value
                )
              }
            />
          </div>

          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-2 rounded-xl border border-slate-200/50">
            Total:{' '}
            {
              filteredProjects.length
            }
          </span>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="p-20 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>

            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Loading projects...
            </span>
          </div>
        ) : filteredProjects.length ===
          0 ? (
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
          >
            <Card className="border-dashed border-2 py-20 rounded-3xl bg-white">
              <CardContent className="flex flex-col items-center justify-center space-y-6">
                <div className="bg-primary/5 p-6 rounded-3xl">
                  <FolderKanban className="w-12 h-12 text-primary/40" />
                </div>

                <div className="text-center space-y-2">
                  <p className="text-xl font-display font-black text-slate-900 uppercase">
                    No Projects Found
                  </p>

                  <p className="text-sm text-slate-500 font-medium max-w-xs mx-auto">
                    Create your first
                    project to begin
                    team collaboration.
                  </p>
                </div>

                {user?.isTeamAdmin && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      setShowModal(
                        true
                      )
                    }
                    className="rounded-xl px-8 h-12 font-bold uppercase tracking-widest text-[11px]"
                  >
                    Create Project
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map(
                (
                  project,
                  i
                ) => (
                  <motion.div
                    key={
                      project._id
                    }
                    layout
                    initial={{
                      opacity: 0,
                      y: 20,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.9,
                    }}
                    transition={{
                      duration: 0.4,
                      delay:
                        i * 0.05,
                    }}
                  >
                    <Card className="h-full hover:shadow-2xl hover:-translate-y-2 transition-all rounded-3xl border-slate-200/50 flex flex-col relative overflow-hidden bg-white">
                      {/* BG EFFECT */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>

                      {/* HEADER */}
                      <CardHeader className="flex flex-row items-center justify-between pb-6 pt-8 px-8">
                        <div className="bg-primary p-3 rounded-2xl shadow-[0_0_15px_rgba(79,70,229,0.3)]">
                          <FolderKanban className="w-5 h-5 text-white" />
                        </div>

                        <button className="text-slate-400 hover:text-primary p-2 hover:bg-slate-50 rounded-xl transition-all">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </CardHeader>

                      {/* BODY */}
                      <CardContent className="px-8 flex-1">
                        <CardTitle className="mb-3 text-lg font-display font-black text-slate-900 uppercase tracking-tight line-clamp-1">
                          {
                            project.name
                          }
                        </CardTitle>

                        <CardDescription className="text-slate-500 font-medium text-sm leading-relaxed line-clamp-3 min-h-[4.5rem]">
                          {project.description ||
                            'No project description provided.'}
                        </CardDescription>

                        {/* TEAM */}
                        <div className="mt-5 flex items-center text-xs text-primary font-bold uppercase tracking-widest">
                          <Users className="w-3.5 h-3.5 mr-2" />

                          {project
                            .team_id
                            ?.name ||
                            'No Team'}
                        </div>
                      </CardContent>

                      {/* FOOTER */}
                      <div className="mt-8 border-t border-slate-100 px-8 py-6 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <Calendar className="w-3.5 h-3.5 mr-2 text-slate-300" />

                          {new Date(
                            project.createdAt
                          ).toLocaleDateString(
                            'en-US',
                            {
                              month:
                                'short',
                              day: 'numeric',
                              year:
                                'numeric',
                            }
                          )}
                        </div>

                        <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                          ACTIVE
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>
        )}

        {/* CREATE MODAL */}
        {showModal &&
          user?.isTeamAdmin && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.9,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
              >
                {/* HEADER */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="text-xl font-bold">
                    Create Project
                  </h2>

                  <button
                    onClick={() =>
                      setShowModal(
                        false
                      )
                    }
                    className="text-slate-400 hover:text-slate-600 text-2xl"
                  >
                    ×
                  </button>
                </div>

                {/* FORM */}
                <form
                  onSubmit={
                    handleCreate
                  }
                  className="p-6 space-y-4"
                >
                  {/* TEAM */}
                  <select
                    required
                    className="w-full h-12 px-4 rounded-xl border border-slate-200"
                    value={
                      newProject.team_id
                    }
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        team_id:
                          e.target
                            .value,
                      })
                    }
                  >
                    <option value="">
                      Select Team
                    </option>

                    {teams.map(
                      (team) => (
                        <option
                          key={
                            team._id
                          }
                          value={
                            team._id
                          }
                        >
                          {
                            team.name
                          }
                        </option>
                      )
                    )}
                  </select>

                  {/* NAME */}
                  <Input
                    required
                    placeholder="Project name"
                    value={
                      newProject.name
                    }
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        name: e.target
                          .value,
                      })
                    }
                  />

                  {/* DESCRIPTION */}
                  <textarea
                    className="w-full min-h-[120px] rounded-xl border border-slate-200 p-4 text-sm"
                    placeholder="Project description..."
                    value={
                      newProject.description
                    }
                    onChange={(e) =>
                      setNewProject({
                        ...newProject,
                        description:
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
                      Create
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