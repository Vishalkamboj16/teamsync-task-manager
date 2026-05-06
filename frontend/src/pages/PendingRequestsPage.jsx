import React, {
  useEffect,
  useState,
} from 'react';

import { motion } from 'framer-motion';

import {
  UserPlus,
  ShieldCheck,
  Users,
  CheckCircle2,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import {
  Card,
  CardContent,
} from '../components/ui/Card';

export default function PendingRequestsPage() {
  const [teams, setTeams] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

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

      setTeams(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // APPROVE MEMBER
  // =====================================

  const approveMember = async (
    teamId,
    userId
  ) => {
    try {
      const res = await fetch(
        `/api/teams/${teamId}/approve/${userId}`,
        {
          method: 'PATCH',

          credentials:
            'include',
        }
      );

      if (res.ok) {
        fetchTeams();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================
  // PENDING MEMBERS
  // =====================================

  const pendingMembers =
    teams.flatMap((team) =>
      (team.members || [])
        .filter(
          (member) =>
            member.status ===
            'PENDING'
        )
        .map((member) => ({
          teamId: team._id,

          teamName: team.name,

          user:
            member.user,
        }))
    );

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-10 sticky top-0 z-30">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            JOIN{' '}
            <span className="text-primary italic">
              REQUESTS
            </span>
          </h1>

          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-70">
            Team Access Approval
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-2xl border border-slate-200">
          <ShieldCheck className="w-4 h-4 text-primary" />

          <span className="text-xs font-black uppercase tracking-widest">
            ADMIN PANEL
          </span>
        </div>
      </header>

      {/* CONTENT */}
      <div className="p-10 max-w-5xl mx-auto w-full">
        {/* LOADING */}
        {loading ? (
          <div className="p-20 text-center">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>

            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Loading requests...
            </p>
          </div>
        ) : pendingMembers.length ===
          0 ? (
          <Card className="rounded-3xl border-dashed border-2 border-slate-200">
            <CardContent className="p-20 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-primary/40" />
              </div>

              <h2 className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight">
                No Pending Requests
              </h2>

              <p className="text-sm text-slate-500 mt-3 max-w-md">
                All team join requests
                have been processed.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-5">
            {pendingMembers.map(
              (
                request,
                index
              ) => (
                <motion.div
                  key={
                    request.user._id
                  }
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
                      index * 0.05,
                  }}
                >
                  <Card className="rounded-3xl border-slate-200/60 hover:border-primary/30 transition-all hover:shadow-xl">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* LEFT */}
                        <div className="flex items-center gap-5">
                          {/* AVATAR */}
                          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-lg shadow-lg shadow-primary/20">
                            {request.user.name
                              ?.charAt(
                                0
                              )
                              ?.toUpperCase()}
                          </div>

                          {/* INFO */}
                          <div>
                            <h3 className="text-lg font-black text-slate-900">
                              {
                                request.user
                                  .name
                              }
                            </h3>

                            <p className="text-sm text-slate-500">
                              {
                                request.user
                                  .email
                              }
                            </p>

                            <div className="flex items-center gap-2 mt-2 text-xs font-bold uppercase tracking-widest text-primary">
                              <Users className="w-3.5 h-3.5" />

                              Wants to join{' '}
                              {
                                request.teamName
                              }
                            </div>
                          </div>
                        </div>

                        {/* ACTION */}
                        <Button
                          onClick={() =>
                            approveMember(
                              request.teamId,
                              request.user
                                ._id
                            )
                          }
                          className="rounded-2xl h-12 px-6 font-black uppercase tracking-widest text-[11px]"
                        >
                          <UserPlus className="w-4 h-4 mr-2" />

                          Approve Member
                        </Button>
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
  );
}