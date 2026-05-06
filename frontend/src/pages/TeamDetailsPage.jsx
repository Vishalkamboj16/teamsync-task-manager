import React, {
  useEffect,
  useState,
} from 'react';

import {
  useParams,
  Link,
} from 'react-router-dom';

import { motion } from 'framer-motion';

import {
  Users,
  ShieldCheck,
  Mail,
  ArrowLeft,
  CheckCircle2,
  Clock3,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import {
  Card,
  CardContent,
} from '../components/ui/Card';

import { cn } from '../lib/utils';

export default function TeamDetailsPage() {
  const { id } = useParams();

  const [team, setTeam] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // =====================================
  // FETCH TEAM
  // =====================================

  useEffect(() => {
    fetchTeam();
  }, [id]);

  const fetchTeam = async () => {
    try {
      const res = await fetch(
        `/api/teams/${id}`,
        {
          credentials:
            'include',
        }
      );

      const data =
        await res.json();

      setTeam(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
            Loading Team...
          </span>
        </div>
      </div>
    );
  }

  // =====================================
  // EMPTY
  // =====================================

  if (!team) {
    return (
      <div className="p-10">
        <Card className="rounded-3xl border-dashed border-2 border-slate-200">
          <CardContent className="p-20 text-center">
            <Users className="w-12 h-12 text-slate-200 mx-auto mb-5" />

            <h2 className="text-xl font-black text-slate-900 uppercase mb-2">
              Team Not Found
            </h2>

            <p className="text-slate-500 text-sm mb-6">
              The requested team
              does not exist.
            </p>

            <Link to="/teams">
              <Button>
                Back to Teams
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-30">
        <div className="flex items-center gap-5">
          <Link to="/teams">
            <button className="w-11 h-11 rounded-2xl border border-slate-200 bg-white flex items-center justify-center hover:border-primary/30 hover:text-primary transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>

          <div>
            <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
              {team.name}
            </h1>

            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
              Team Workspace Details
            </p>
          </div>
        </div>

        {/* MEMBER COUNT */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200">
          <Users className="w-4 h-4 text-primary" />

          <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
            {team.members?.length || 0}{' '}
            Members
          </span>
        </div>
      </header>

      {/* CONTENT */}
      <div className="p-10 max-w-6xl mx-auto w-full space-y-8">
        {/* TEAM INFO */}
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
          <Card className="rounded-3xl border-slate-200/50 overflow-hidden">
            <CardContent className="p-8">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-3xl bg-primary text-white flex items-center justify-center text-3xl font-black shadow-xl shadow-primary/20">
                  {team.name
                    ?.charAt(0)
                    ?.toUpperCase()}
                </div>

                <div>
                  <h2 className="text-3xl font-display font-black text-slate-900 tracking-tight">
                    {team.name}
                  </h2>

                  <p className="text-slate-500 font-medium mt-2">
                    Manage members,
                    approvals and team
                    collaboration.
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4" />

                    Active Workspace
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* MEMBERS */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-display font-black text-slate-900 uppercase tracking-tight">
                Team Members
              </h2>

              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                Collaboration Network
              </p>
            </div>
          </div>

          {team.members?.length ===
          0 ? (
            <Card className="rounded-3xl border-dashed border-2 border-slate-200">
              <CardContent className="p-20 text-center">
                <Users className="w-12 h-12 text-slate-200 mx-auto mb-5" />

                <h3 className="text-lg font-black text-slate-900 uppercase">
                  No Members Yet
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  No users have joined
                  this team.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {team.members.map(
                (
                  member,
                  index
                ) => (
                  <motion.div
                    key={
                      member.user
                        ?._id
                    }
                    initial={{
                      opacity: 0,
                      y: 15,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay:
                        index * 0.08,
                    }}
                  >
                    <Card className="rounded-3xl border-slate-200/50 hover:border-primary/20 transition-all hover:shadow-xl">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          {/* USER */}
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-lg relative overflow-hidden">
                              {member.user?.name
                                ?.charAt(
                                  0
                                )
                                ?.toUpperCase()}

                              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50"></div>
                            </div>

                            <div>
                              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                                {
                                  member.user
                                    ?.name
                                }
                              </h3>

                              <div className="flex items-center text-sm text-slate-500 mt-1">
                                <Mail className="w-3.5 h-3.5 mr-2" />

                                {
                                  member.user
                                    ?.email
                                }
                              </div>
                            </div>
                          </div>

                          {/* STATUS */}
                          <div
                            className={cn(
                              'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest',
                              member.status ===
                                'APPROVED'
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-amber-50 text-amber-600'
                            )}
                          >
                            {member.status ===
                            'APPROVED' ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />

                                Approved
                              </>
                            ) : (
                              <>
                                <Clock3 className="w-4 h-4" />

                                Pending
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}