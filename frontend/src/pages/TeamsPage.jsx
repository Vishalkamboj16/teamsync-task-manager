import React, {
  useEffect,
  useState,
} from 'react';

import {
  Link,
} from 'react-router-dom';

import { motion } from 'framer-motion';

import {
  Users,
  Plus,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import { Input } from '../components/ui/Input';

import {
  Card,
  CardContent,
} from '../components/ui/Card';

export default function TeamsPage() {
  const [teams, setTeams] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [showModal, setShowModal] =
    useState(false);

  const [name, setName] =
    useState('');

  // =====================================
  // FETCH TEAMS
  // =====================================

  useEffect(() => {
    fetchTeams();
  }, []);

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

      if (res.ok) {
        setTeams(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // CREATE TEAM
  // =====================================

  const createTeam = async (
    e
  ) => {
    e.preventDefault();

    try {
      const res = await fetch(
        '/api/teams',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          credentials:
            'include',

          body: JSON.stringify({
            name,
          }),
        }
      );

      if (res.ok) {
        fetchTeams();

        setShowModal(false);

        setName('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>

          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Loading Teams...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            TEAM{' '}
            <span className="text-primary italic">
              HUB
            </span>
          </h1>

          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
            Team Collaboration Workspace
          </p>
        </div>

        <Button
          onClick={() =>
            setShowModal(true)
          }
          className="rounded-xl shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4 mr-2" />

          Create Team
        </Button>
      </header>

      {/* CONTENT */}
      <div className="p-10 max-w-7xl mx-auto w-full">
        {teams.length === 0 ? (
          <Card className="rounded-3xl border-dashed border-2 border-slate-200 overflow-hidden">
            <CardContent className="p-20 text-center flex flex-col items-center">
              <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-6">
                <Users className="w-12 h-12 text-primary/60" />
              </div>

              <h2 className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight mb-3">
                No Teams Found
              </h2>

              <p className="text-slate-500 max-w-md mb-8">
                Create your first
                collaboration team to
                manage projects,
                members and workflows.
              </p>

              <Button
                onClick={() =>
                  setShowModal(true)
                }
                className="rounded-2xl px-8 h-12"
              >
                <Sparkles className="w-4 h-4 mr-2" />

                Initialize Team
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {teams.map(
              (team, index) => (
                <motion.div
                  key={team._id}
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay:
                      index * 0.08,
                  }}
                  whileHover={{
                    y: -6,
                  }}
                >
                  <Link
                    to={`/teams/${team._id}`}
                  >
                    <Card className="rounded-3xl border-slate-200/50 hover:border-primary/20 transition-all hover:shadow-2xl overflow-hidden group h-full">
                      {/* TOP */}
                      <div className="p-8 relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>

                        <div className="relative z-10 flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-3xl bg-primary text-white flex items-center justify-center shadow-xl shadow-primary/20">
                              <Users className="w-7 h-7" />
                            </div>

                            <div>
                              <h2 className="text-xl font-display font-black text-slate-900 uppercase tracking-tight group-hover:text-primary transition-colors">
                                {
                                  team.name
                                }
                              </h2>

                              <div className="flex items-center mt-2 text-[10px] font-black uppercase tracking-widest text-primary">
                                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />

                                Team Workspace
                              </div>
                            </div>
                          </div>

                          <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>

                      {/* INFO */}
                      <div className="px-8 pb-8">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                                Team Admin
                              </p>

                              <p className="font-bold text-slate-900">
                                {team.admin
                                  ?.name ||
                                  'Unknown'}
                              </p>
                            </div>

                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                              <ShieldCheck className="w-5 h-5 text-primary" />
                            </div>
                          </div>

                          <div className="flex items-center justify-between px-1">
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                                Members
                              </p>

                              <h3 className="text-3xl font-display font-black text-slate-900">
                                {String(
                                  team.members
                                    ?.length ||
                                    0
                                ).padStart(
                                  2,
                                  '0'
                                )}
                              </h3>
                            </div>

                            <div className="flex -space-x-3">
                              {[
                                1, 2, 3,
                              ].map(
                                (
                                  item
                                ) => (
                                  <div
                                    key={
                                      item
                                    }
                                    className="w-10 h-10 rounded-2xl border-2 border-white bg-slate-900 text-white flex items-center justify-center text-[10px] font-black shadow-md"
                                  >
                                    {
                                      team.name?.charAt(
                                        0
                                      )
                                    }
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              )
            )}
          </div>
        )}

        {/* CREATE TEAM MODAL */}
        {showModal && (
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
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              {/* HEADER */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight">
                    Create Team
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Initialize a new
                    collaboration
                    workspace.
                  </p>
                </div>

                <button
                  onClick={() =>
                    setShowModal(
                      false
                    )
                  }
                  className="w-10 h-10 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all text-xl"
                >
                  ×
                </button>
              </div>

              {/* FORM */}
              <form
                onSubmit={
                  createTeam
                }
                className="p-6 space-y-5"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Team Name
                  </label>

                  <Input
                    placeholder="Enter team name"
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target
                          .value
                      )
                    }
                    className="h-12 rounded-2xl"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setShowModal(
                        false
                      )
                    }
                    className="rounded-xl"
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    className="rounded-xl"
                  >
                    <Plus className="w-4 h-4 mr-2" />

                    Create Team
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