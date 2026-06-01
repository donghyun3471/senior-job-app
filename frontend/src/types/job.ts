export interface Job {
  id: string;
  title: string;
  organization: string;
  region: string;
  workType: string;
  salary?: number;
  workTime?: string;
  description?: string;
  deadline?: string;
}
