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

export interface AccountBalanceRecord {
  id: string;
  entityName: string;
  accountNo: string;
  platform: string;
  platformLabel: string;
  currency: string;
  balance: number;
  platformUpdateTime?: string;
  updateTime: string;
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

export type SyncStatus = 'processing' | 'success' | 'failed';

export interface FlowChannel {
  value: string;
  label: string;
}

export interface FlowRecord {
  id: string;
  channel: string;
  channelLabel: string;
  accountAlias: string;
  entityName?: string;
  tradeTime: string;
  tradeId: string;
  billNo?: string;
  orderId?: string;
  type?: string;
  secondaryType?: string;
  currency?: string;
  amount?: number;
  fee?: number;
  payerName?: string;
  payerAccount?: string;
}

export interface SyncFormValues {
  channel: string;
  dateRange: [string, string];
  remark?: string;
}

export interface SyncRecord {
  id: string;
  submitTime: string;
  submitter: string;
  channel: string;
  channelLabel: string;
  dateRange: [string, string];
  status: SyncStatus;
  finishTime?: string;
  remark?: string;
  resultText: string;
}
