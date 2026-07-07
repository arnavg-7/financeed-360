export interface LeaderboardPeer {
  id: string;
  name: string;
  avatarColor: string;
  coursesCertified: number;
}

/** Same cohort learners appear as in group assignments (see mockTeammates in data/learning.ts). */
export const mockPeers: LeaderboardPeer[] = [
  { id: "p1", name: "Priya Nair", avatarColor: "bg-rose-400", coursesCertified: 4 },
  { id: "p2", name: "Marcus Lee", avatarColor: "bg-sky-400", coursesCertified: 2 },
  { id: "p3", name: "Elena Ruiz", avatarColor: "bg-amber-400", coursesCertified: 3 },
];
