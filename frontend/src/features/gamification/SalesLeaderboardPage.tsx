import React from 'react';
import {
  Trophy,
  Flame,
  Award,
  Crown,
  Medal,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card';

interface LeaderboardRep {
  rank: number;
  name: string;
  avatar: string;
  quota_attainment_pct: number;
  closed_arr: number;
  deals_won: number;
  win_rate_pct: number;
  badges: string[];
}

const SAMPLE_LEADERBOARD: LeaderboardRep[] = [
  {
    rank: 1,
    name: 'Elena Rostova',
    avatar: 'ER',
    quota_attainment_pct: 168.4,
    closed_arr: 1684000,
    deals_won: 14,
    win_rate_pct: 48.2,
    badges: ["President's Club", 'Enterprise Shark', 'Deal Hunter'],
  },
  {
    rank: 2,
    name: 'Marcus Vance',
    avatar: 'MV',
    quota_attainment_pct: 142.0,
    closed_arr: 1420000,
    deals_won: 11,
    win_rate_pct: 42.5,
    badges: ['Top Closer', 'Pipeline Master'],
  },
  {
    rank: 3,
    name: 'Sophia Chen',
    avatar: 'SC',
    quota_attainment_pct: 118.5,
    closed_arr: 1185000,
    deals_won: 9,
    win_rate_pct: 39.0,
    badges: ['Speed Demon', 'Quota Crusher'],
  },
  {
    rank: 4,
    name: 'David Kim',
    avatar: 'DK',
    quota_attainment_pct: 95.0,
    closed_arr: 950000,
    deals_won: 8,
    win_rate_pct: 35.5,
    badges: ['Rising Star'],
  },
];

export const SalesLeaderboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-400" />
            Sales Rep Leaderboard & Gamification Arena
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time quota attainment rankings, President's Club qualification, and achievement milestone badges
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 flex items-center gap-1.5 font-bold">
            <Flame className="w-4 h-4" /> Q3 2026 Sales Sprint Active
          </span>
        </div>
      </div>

      {/* Top Podium 3 Reps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {/* Rank 2 */}
        <Card className="glass-card border-slate-700 order-2 md:order-1">
          <CardContent className="p-5 text-center space-y-3">
            <div className="relative inline-block">
              <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-slate-400 flex items-center justify-center font-bold text-white text-lg mx-auto">
                {SAMPLE_LEADERBOARD[1].avatar}
              </div>
              <Medal className="w-6 h-6 text-slate-300 absolute -bottom-1 -right-1" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{SAMPLE_LEADERBOARD[1].name}</p>
              <p className="text-xs text-slate-400 mt-0.5">Rank #2 • Enterprise AE</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
              <span className="text-xs text-slate-400">Attainment: </span>
              <span className="font-bold text-amber-300">{SAMPLE_LEADERBOARD[1].quota_attainment_pct}%</span>
            </div>
          </CardContent>
        </Card>

        {/* Rank 1 Crown */}
        <Card className="glass-card border-amber-500/50 bg-gradient-to-b from-amber-500/10 to-transparent order-1 md:order-2 scale-105 shadow-xl">
          <CardContent className="p-6 text-center space-y-3">
            <div className="relative inline-block">
              <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center font-bold text-amber-300 text-xl mx-auto shadow-lg">
                {SAMPLE_LEADERBOARD[0].avatar}
              </div>
              <Crown className="w-7 h-7 text-amber-400 absolute -top-3 left-1/2 -translate-x-1/2 animate-bounce" />
            </div>
            <div>
              <p className="font-bold text-white text-base">{SAMPLE_LEADERBOARD[0].name}</p>
              <p className="text-xs text-amber-400/80 font-mono mt-0.5">👑 #1 Leader • President's Club</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/30 font-mono">
              <span className="text-xs text-slate-400">Attainment: </span>
              <span className="text-base font-bold text-emerald-400">{SAMPLE_LEADERBOARD[0].quota_attainment_pct}%</span>
              <p className="text-[11px] text-brand-300 font-bold mt-0.5">
                ${(SAMPLE_LEADERBOARD[0].closed_arr / 1000000).toFixed(2)}M Closed ARR
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Rank 3 */}
        <Card className="glass-card border-amber-900/50 order-3">
          <CardContent className="p-5 text-center space-y-3">
            <div className="relative inline-block">
              <div className="w-14 h-14 rounded-full bg-amber-950/40 border-2 border-amber-700 flex items-center justify-center font-bold text-white text-lg mx-auto">
                {SAMPLE_LEADERBOARD[2].avatar}
              </div>
              <Medal className="w-6 h-6 text-amber-600 absolute -bottom-1 -right-1" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{SAMPLE_LEADERBOARD[2].name}</p>
              <p className="text-xs text-slate-400 mt-0.5">Rank #3 • Growth AE</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
              <span className="text-xs text-slate-400">Attainment: </span>
              <span className="font-bold text-amber-500">{SAMPLE_LEADERBOARD[2].quota_attainment_pct}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboard Table */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Full Team Attainment Rankings</CardTitle>
          <CardDescription>Individual quota velocity, win conversion rates, and earned sales badges</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Account Executive</th>
                  <th className="py-3 px-4">Quota Attainment</th>
                  <th className="py-3 px-4">Closed ARR</th>
                  <th className="py-3 px-4">Deals Won</th>
                  <th className="py-3 px-4">Win Rate</th>
                  <th className="py-3 px-4">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {SAMPLE_LEADERBOARD.map((rep) => (
                  <tr key={rep.rank} className="hover:bg-slate-850/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-white">#{rep.rank}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-xs">{rep.name}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      {rep.quota_attainment_pct}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-200">
                      ${rep.closed_arr.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-cyan-300">{rep.deals_won} Deals</td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{rep.win_rate_pct}%</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {rep.badges.map((b) => (
                          <span
                            key={b}
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1"
                          >
                            <Award className="w-2.5 h-2.5" />
                            {b}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
