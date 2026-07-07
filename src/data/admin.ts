/** The administrator persona used across the Admin portal. Distinct from Trainer and Learner. */
export interface AdminProfile {
  id: string;
  name: string;
  title: string;
  avatar: string;
}

export const admin: AdminProfile = {
  id: "admin-alex-rivera",
  name: "Alex Rivera",
  title: "Administrator",
  avatar:
    "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=200&q=60",
};
