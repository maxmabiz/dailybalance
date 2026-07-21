export type CalcStatus = 'processing' | 'success' | 'partial' | 'failed';

export interface Platform {
  value: string;
  label: string;
}

export interface Account {
  value: string;
  label: string;
  platform: string;
  currencies: string[];
}

export interface BalanceRecord {
  id: string;
  platform: string;
  platformLabel: string;
  accountAlias: string;
  entityName: string;
  currency: string;
  dayEndBalance: number;
  frozenBalance: number;
  dayEndDate: string;
}

export interface CalcRecord {
  id: string;
  submitTime: string;
  submitter: string;
  dateRange: [string, string];
  platform: string;
  platformLabel: string;
  accountCount: number;
  accountIds: string[];
  currencies: string[];
  status: CalcStatus;
  finishTime?: string;
  resultText: string;
  successCount?: number;
  failCount?: number;
  totalCount?: number;
  reason?: string;
}

export interface RecalcFormValues {
  dateRange: [string, string];
  platform: string;
  accounts: string[];
  currencies: string[];
  reason?: string;
}
