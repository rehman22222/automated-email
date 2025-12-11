export interface Lead {
  name: string;
  email: string;
  designation: string;
}

export interface EmailStatus {
  email: string;
  status: 'pending' | 'sent' | 'failed';
  error?: string;
}

export interface Analytics {
  total_sent_today: number;
  total_sent_this_week: number;
  total_sent_this_month: number;
  history: { date: string; emails_sent: number }[];
}

export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
}
