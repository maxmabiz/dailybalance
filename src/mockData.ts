import type { Account, AccountBalanceRecord, BalanceRecord, CalcRecord, Platform } from './types';

export type PageKey =
  | 'receipt-account-balance'
  | 'receipt-balance'
  | 'advance-balance'
  | 'flow-details'
  | 'advance-flow';

export interface PageConfig {
  key: 'receipt-balance' | 'advance-balance';
  title: string;
  moduleName: string;
  breadcrumb: string[];
  flowLabel: string;
  defaultDate: string;
  platforms: Platform[];
  accounts: Account[];
  balances: BalanceRecord[];
  calcRecords: CalcRecord[];
  entityOptions: { value: string; label: string }[];
}

export const ENTITY_OPTIONS = [
  { value: 'hongqiuyun', label: '红秋云' },
  { value: 'hongqiuyun-tech', label: '红秋云科技' },
  { value: 'xinghe-global', label: '星河国际' },
];

export const RECEIPT_PLATFORMS: Platform[] = [
  { value: 'hsbc', label: '汇丰银行' },
  { value: 'citic', label: '中信银行（司库）' },
  { value: 'payoneer', label: 'Payoneer' },
  { value: 'wise', label: 'Wise' },
];

export const RECEIPT_ACCOUNTS: Account[] = [
  { value: 'hsbc-us', label: 'HSBC-US｜****3210', platform: 'hsbc', currencies: ['USD', 'EUR', 'GBP'] },
  { value: 'hsbc-hk', label: 'HSBC-HK｜****1188', platform: 'hsbc', currencies: ['USD', 'HKD', 'CNY'] },
  { value: 'citic-cn', label: 'CITIC-CN｜****6621', platform: 'citic', currencies: ['CNY', 'USD'] },
  { value: 'citic-hk', label: 'CITIC-HK｜****4409', platform: 'citic', currencies: ['HKD', 'USD', 'EUR'] },
  { value: 'payoneer-us', label: 'PAYONEER-US｜****8892', platform: 'payoneer', currencies: ['USD', 'EUR', 'GBP'] },
  { value: 'payoneer-eu', label: 'PAYONEER-EU｜****5531', platform: 'payoneer', currencies: ['EUR', 'USD', 'GBP'] },
  { value: 'payoneer-uk', label: 'PAYONEER-UK｜****7740', platform: 'payoneer', currencies: ['GBP', 'EUR', 'USD'] },
  { value: 'wise-us', label: 'WISE-US｜****2201', platform: 'wise', currencies: ['USD', 'EUR', 'AUD'] },
  { value: 'wise-eu', label: 'WISE-EU｜****3366', platform: 'wise', currencies: ['EUR', 'GBP', 'USD'] },
];

export const RECEIPT_BALANCES: BalanceRecord[] = [
  {
    id: 'r1',
    platform: 'hsbc',
    platformLabel: '汇丰银行',
    accountAlias: 'HSBC-US',
    entityName: '红秋云',
    currency: 'USD',
    dayEndBalance: 128450.32,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r2',
    platform: 'hsbc',
    platformLabel: '汇丰银行',
    accountAlias: 'HSBC-HK',
    entityName: '红秋云科技',
    currency: 'HKD',
    dayEndBalance: 89210.0,
    frozenBalance: 1200,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r3',
    platform: 'citic',
    platformLabel: '中信银行（司库）',
    accountAlias: 'CITIC-CN',
    entityName: '红秋云',
    currency: 'CNY',
    dayEndBalance: 356780.55,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r4',
    platform: 'citic',
    platformLabel: '中信银行（司库）',
    accountAlias: 'CITIC-HK',
    entityName: '星河国际',
    currency: 'USD',
    dayEndBalance: 0,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r5',
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    accountAlias: 'PAYONEER-US',
    entityName: '红秋云',
    currency: 'USD',
    dayEndBalance: 45230.18,
    frozenBalance: 500,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r6',
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    accountAlias: 'PAYONEER-EU',
    entityName: '星河国际',
    currency: 'EUR',
    dayEndBalance: 18760.4,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r7',
    platform: 'wise',
    platformLabel: 'Wise',
    accountAlias: 'WISE-US',
    entityName: '红秋云科技',
    currency: 'USD',
    dayEndBalance: 9210.66,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
  {
    id: 'r8',
    platform: 'wise',
    platformLabel: 'Wise',
    accountAlias: 'WISE-EU',
    entityName: '星河国际',
    currency: 'EUR',
    dayEndBalance: 0,
    frozenBalance: 0,
    dayEndDate: '2026-07-19',
  },
];

export const RECEIPT_CALC_RECORDS: CalcRecord[] = [
  {
    id: 'r-calc-1',
    submitTime: '2026-07-20 10:30:00',
    submitter: '王芳',
    dateRange: ['2026-07-01', '2026-07-19'],
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    accountCount: 3,
    accountIds: ['payoneer-us', 'payoneer-eu', 'payoneer-uk'],
    currencies: ['USD'],
    status: 'success',
    finishTime: '2026-07-20 10:38:12',
    resultText: '成功更新57条',
    successCount: 57,
    totalCount: 57,
    reason: '历史流水补录',
  },
  {
    id: 'r-calc-2',
    submitTime: '2026-07-20 09:58:00',
    submitter: '李明',
    dateRange: ['2026-07-10', '2026-07-19'],
    platform: 'wise',
    platformLabel: 'Wise',
    accountCount: 1,
    accountIds: ['wise-eu'],
    currencies: ['EUR'],
    status: 'success',
    finishTime: '2026-07-20 10:02:15',
    resultText: '成功更新19条',
    successCount: 19,
    totalCount: 19,
  },
  {
    id: 'r-calc-3',
    submitTime: '2026-07-18 16:40:00',
    submitter: '王芳',
    dateRange: ['2026-07-01', '2026-07-17'],
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    accountCount: 2,
    accountIds: ['payoneer-us', 'payoneer-eu'],
    currencies: ['USD', 'EUR'],
    status: 'failed',
    finishTime: '2026-07-18 16:41:12',
    resultText: '缺少上一日日终余额',
    failCount: 34,
    totalCount: 34,
    reason: '日终计算异常重跑',
  },
];

export const ADVANCE_PLATFORMS: Platform[] = [
  { value: 'paypal', label: 'PayPal' },
  { value: 'ocean', label: 'OceanPayment' },
];

export const ADVANCE_ACCOUNTS: Account[] = [
  {
    value: 'paypal-us',
    label: 'PayPal｜paypal.account@example.com',
    platform: 'paypal',
    currencies: ['USD', 'EUR'],
  },
  {
    value: 'paypal-eu',
    label: 'PayPal｜eu.paypal@example.com',
    platform: 'paypal',
    currencies: ['EUR', 'GBP'],
  },
  {
    value: 'ocean-main',
    label: 'OceanPayment｜OP-MAIN-****8821',
    platform: 'ocean',
    currencies: ['USD', 'EUR', 'GBP'],
  },
  {
    value: 'ocean-eu',
    label: 'OceanPayment｜OP-EU-****4410',
    platform: 'ocean',
    currencies: ['EUR', 'USD'],
  },
];

export const ADVANCE_BALANCES: BalanceRecord[] = [
  {
    id: 'a1',
    platform: 'paypal',
    platformLabel: 'PayPal',
    accountAlias: 'paypal.account@example.com',
    entityName: '-',
    currency: 'USD',
    dayEndBalance: 12580.42,
    frozenBalance: 0,
    dayEndDate: '2026-07-20',
  },
  {
    id: 'a2',
    platform: 'paypal',
    platformLabel: 'PayPal',
    accountAlias: 'eu.paypal@example.com',
    entityName: '-',
    currency: 'EUR',
    dayEndBalance: 0,
    frozenBalance: 0,
    dayEndDate: '2026-07-20',
  },
  {
    id: 'a3',
    platform: 'ocean',
    platformLabel: 'OceanPayment',
    accountAlias: 'OP-MAIN',
    entityName: '-',
    currency: 'USD',
    dayEndBalance: 89640.18,
    frozenBalance: 200,
    dayEndDate: '2026-07-20',
  },
  {
    id: 'a4',
    platform: 'ocean',
    platformLabel: 'OceanPayment',
    accountAlias: 'OP-EU',
    entityName: '-',
    currency: 'EUR',
    dayEndBalance: 15220.55,
    frozenBalance: 0,
    dayEndDate: '2026-07-20',
  },
  {
    id: 'a5',
    platform: 'ocean',
    platformLabel: 'OceanPayment',
    accountAlias: 'OP-MAIN',
    entityName: '-',
    currency: 'GBP',
    dayEndBalance: 0,
    frozenBalance: 0,
    dayEndDate: '2026-07-20',
  },
];

export const ADVANCE_CALC_RECORDS: CalcRecord[] = [
  {
    id: 'a-calc-1',
    submitTime: '2026-07-20 15:20:00',
    submitter: '刘洋',
    dateRange: ['2026-07-10', '2026-07-20'],
    platform: 'paypal',
    platformLabel: 'PayPal',
    accountCount: 2,
    accountIds: ['paypal-us', 'paypal-eu'],
    currencies: ['USD', 'EUR'],
    status: 'success',
    finishTime: '2026-07-20 15:25:10',
    resultText: '成功更新22条',
    successCount: 22,
    totalCount: 22,
    reason: '垫资流水补录',
  },
  {
    id: 'a-calc-2',
    submitTime: '2026-07-19 11:08:00',
    submitter: '陈静',
    dateRange: ['2026-07-01', '2026-07-18'],
    platform: 'ocean',
    platformLabel: 'OceanPayment',
    accountCount: 2,
    accountIds: ['ocean-main', 'ocean-eu'],
    currencies: ['USD'],
    status: 'failed',
    finishTime: '2026-07-19 11:09:22',
    resultText: '缺少上一日日终余额',
    failCount: 18,
    totalCount: 18,
    reason: '垫资日终异常重跑',
  },
];

export interface AccountBalancePageConfig {
  key: 'receipt-account-balance';
  title: string;
  breadcrumb: string[];
  platforms: Platform[];
  records: AccountBalanceRecord[];
  entityOptions: { value: string; label: string }[];
}

export const ACCOUNT_BALANCE_ENTITIES = ENTITY_OPTIONS;

export const ACCOUNT_BALANCE_PLATFORMS: Platform[] = RECEIPT_PLATFORMS;

export const ACCOUNT_BALANCE_RECORDS: AccountBalanceRecord[] = [
  {
    id: 'ab-demo-1',
    entityName: '红秋云',
    accountNo: 'HSBC-US｜****3210',
    platform: 'hsbc',
    platformLabel: '汇丰银行',
    currency: 'USD',
    balance: 128450.32,
    platformUpdateTime: '2026-07-20 09:12:08',
    updateTime: '2026-07-20 09:15:22',
  },
  {
    id: 'ab-demo-2',
    entityName: '红秋云科技',
    accountNo: 'HSBC-HK｜****1188',
    platform: 'hsbc',
    platformLabel: '汇丰银行',
    currency: 'HKD',
    balance: 89210.0,
    platformUpdateTime: '2026-07-20 09:12:08',
    updateTime: '2026-07-20 09:15:22',
  },
  {
    id: 'ab-demo-3',
    entityName: '红秋云',
    accountNo: 'CITIC-CN｜****6621',
    platform: 'citic',
    platformLabel: '中信银行（司库）',
    currency: 'CNY',
    balance: 356780.55,
    updateTime: '2026-07-20 08:40:11',
  },
  {
    id: 'ab-demo-4',
    entityName: '星河国际',
    accountNo: 'CITIC-HK｜****4409',
    platform: 'citic',
    platformLabel: '中信银行（司库）',
    currency: 'USD',
    balance: 0,
    updateTime: '2026-07-20 08:40:11',
  },
  {
    id: 'ab-demo-5',
    entityName: '红秋云',
    accountNo: 'PAYONEER-US｜****8892',
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    currency: 'USD',
    balance: 45230.18,
    platformUpdateTime: '2026-07-20 10:02:44',
    updateTime: '2026-07-20 10:05:01',
  },
  {
    id: 'ab-demo-6',
    entityName: '星河国际',
    accountNo: 'PAYONEER-EU｜****5531',
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    currency: 'EUR',
    balance: 18760.4,
    platformUpdateTime: '2026-07-20 10:02:44',
    updateTime: '2026-07-20 10:05:01',
  },
  {
    id: 'ab-demo-7',
    entityName: '红秋云科技',
    accountNo: 'WISE-US｜****2201',
    platform: 'wise',
    platformLabel: 'Wise',
    currency: 'USD',
    balance: 9210.66,
    updateTime: '2026-07-20 11:18:36',
  },
  {
    id: 'ab-demo-8',
    entityName: '星河国际',
    accountNo: 'WISE-EU｜****3366',
    platform: 'wise',
    platformLabel: 'Wise',
    currency: 'EUR',
    balance: 0,
    updateTime: '2026-07-20 11:18:36',
  },
  {
    id: 'ab-demo-9',
    entityName: '红秋云',
    accountNo: 'HSBC-US｜****3210',
    platform: 'hsbc',
    platformLabel: '汇丰银行',
    currency: 'EUR',
    balance: 26480.9,
    platformUpdateTime: '2026-07-20 09:12:08',
    updateTime: '2026-07-20 09:15:22',
  },
  {
    id: 'ab-demo-10',
    entityName: '红秋云科技',
    accountNo: 'PAYONEER-UK｜****7740',
    platform: 'payoneer',
    platformLabel: 'Payoneer',
    currency: 'GBP',
    balance: 6388.12,
    platformUpdateTime: '2026-07-20 10:02:44',
    updateTime: '2026-07-20 10:05:01',
  },
  {
    id: 'ab-demo-11',
    entityName: '星河国际',
    accountNo: 'WISE-US｜****2201',
    platform: 'wise',
    platformLabel: 'Wise',
    currency: 'AUD',
    balance: 4102.5,
    updateTime: '2026-07-20 11:18:36',
  },
  {
    id: 'ab-demo-12',
    entityName: '红秋云',
    accountNo: 'CITIC-CN｜****6621',
    platform: 'citic',
    platformLabel: '中信银行（司库）',
    currency: 'USD',
    balance: 0,
    updateTime: '2026-07-20 08:40:11',
  },
];

export const ACCOUNT_BALANCE_PAGE_CONFIG: AccountBalancePageConfig = {
  key: 'receipt-account-balance',
  title: '收款账户余额',
  breadcrumb: ['Fund', '公司业务', '收款账户余额'],
  platforms: ACCOUNT_BALANCE_PLATFORMS,
  records: ACCOUNT_BALANCE_RECORDS,
  entityOptions: ACCOUNT_BALANCE_ENTITIES,
};

export const PAGE_CONFIGS: Record<'receipt-balance' | 'advance-balance', PageConfig> = {
  'receipt-balance': {
    key: 'receipt-balance',
    title: '收款日终余额',
    moduleName: '公司业务',
    breadcrumb: ['Fund', '公司业务', '收款日终余额'],
    flowLabel: '收款流水',
    defaultDate: '2026-07-19',
    platforms: RECEIPT_PLATFORMS,
    accounts: RECEIPT_ACCOUNTS,
    balances: RECEIPT_BALANCES,
    calcRecords: RECEIPT_CALC_RECORDS,
    entityOptions: ENTITY_OPTIONS,
  },
  'advance-balance': {
    key: 'advance-balance',
    title: '垫资日终余额',
    moduleName: '垫资业务',
    breadcrumb: ['Fund', '垫资业务', '垫资日终余额'],
    flowLabel: '垫资流水',
    defaultDate: '2026-07-20',
    platforms: ADVANCE_PLATFORMS,
    accounts: ADVANCE_ACCOUNTS,
    balances: ADVANCE_BALANCES,
    calcRecords: ADVANCE_CALC_RECORDS,
    entityOptions: ENTITY_OPTIONS,
  },
};

/** @deprecated use RECEIPT_* or page config */
export const PLATFORMS = RECEIPT_PLATFORMS;
/** @deprecated */
export const ACCOUNTS = RECEIPT_ACCOUNTS;
/** @deprecated */
export const INITIAL_BALANCES = RECEIPT_BALANCES;
/** @deprecated */
export const INITIAL_CALC_RECORDS = RECEIPT_CALC_RECORDS;

export const FLOW_CHANNELS = [
  { value: 'wise', label: 'Wise' },
  { value: 'airwallex', label: 'Airwallex' },
  { value: 'payoneer', label: 'Payoneer' },
  { value: 'worldfirst', label: 'WorldFirst' },
  { value: 'pingpong', label: 'PingPong' },
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'others', label: 'Others' },
  { value: 'paypal', label: 'PayPal' },
];

export const FLOW_ENTITY_OPTIONS = ENTITY_OPTIONS;

export const FLOW_ACCOUNT_OPTIONS = [
  { value: 'pp-us', label: 'PingPong-US' },
  { value: 'pp-hk', label: 'PingPong-HK' },
  { value: 'awx-main', label: 'Airwallex-MAIN' },
  { value: 'po-us', label: 'Payoneer-US' },
  { value: 'wise-us', label: 'Wise-US' },
];

export const FLOW_RECORDS: import('./types').FlowRecord[] = [
  {
    id: 'f1',
    channel: 'pingpong',
    channelLabel: 'PingPong',
    accountAlias: 'PingPong-US',
    entityName: '红秋云',
    tradeTime: '2026-07-21 15:36:54',
    tradeId: '8829103746510293',
    billNo: '-',
  },
  {
    id: 'f2',
    channel: 'pingpong',
    channelLabel: 'PingPong',
    accountAlias: 'PingPong-US',
    entityName: '红秋云',
    tradeTime: '2026-07-21 14:12:08',
    tradeId: '8829103746510188',
    billNo: '-',
  },
  {
    id: 'f3',
    channel: 'pingpong',
    channelLabel: 'PingPong',
    accountAlias: 'PingPong-HK',
    entityName: '红秋云科技',
    tradeTime: '2026-07-21 11:05:33',
    tradeId: '7718204639501120',
    billNo: '-',
  },
  {
    id: 'f4',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    accountAlias: 'Airwallex-MAIN',
    entityName: '星河国际',
    tradeTime: '2026-07-20 18:22:41',
    tradeId: 'AWX20260720182241001',
    billNo: 'BILL-8821',
  },
  {
    id: 'f5',
    channel: 'payoneer',
    channelLabel: 'Payoneer',
    accountAlias: 'Payoneer-US',
    entityName: '红秋云',
    tradeTime: '2026-07-20 09:40:15',
    tradeId: 'PO990183746251',
    billNo: '-',
  },
  {
    id: 'f6',
    channel: 'wise',
    channelLabel: 'Wise',
    accountAlias: 'Wise-US',
    entityName: '红秋云科技',
    tradeTime: '2026-07-19 16:08:02',
    tradeId: 'WISE-778291004',
    billNo: '-',
  },
];

export const FLOW_SYNC_RECORDS: import('./types').SyncRecord[] = [
  {
    id: 's1',
    submitTime: '2026-07-21 10:18:00',
    submitter: '王芳',
    channel: 'pingpong',
    channelLabel: 'PingPong',
    dateRange: ['2026-07-20', '2026-07-20'],
    status: 'success',
    finishTime: '2026-07-21 10:19:22',
    remark: '补同步漏数',
    resultText: '成功同步 36 条',
  },
  {
    id: 's2',
    submitTime: '2026-07-20 17:05:00',
    submitter: '李明',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    dateRange: ['2026-07-15', '2026-07-19'],
    status: 'failed',
    finishTime: '2026-07-20 17:05:40',
    remark: '渠道接口超时后重试',
    resultText: '渠道接口异常',
  },
  {
    id: 's3',
    submitTime: '2026-07-19 14:30:00',
    submitter: '陈静',
    channel: 'payoneer',
    channelLabel: 'Payoneer',
    dateRange: ['2026-07-18', '2026-07-18'],
    status: 'success',
    finishTime: '2026-07-19 14:31:05',
    resultText: '成功同步 12 条',
  },
];

export const ADVANCE_FLOW_CHANNELS = [
  { value: 'airwallex', label: 'Airwallex' },
  { value: 'pingpong', label: 'PingPong' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'ocean', label: 'OceanPayment' },
];

export const ADVANCE_FLOW_ACCOUNT_OPTIONS = [
  { value: 'awx-main', label: 'Airwallex-MAIN' },
  { value: 'awx-eu', label: 'Airwallex-EU' },
  { value: 'pp-adv', label: 'PingPong-ADV' },
  { value: 'paypal-adv', label: 'PayPal-ADV' },
  { value: 'ocean-adv', label: 'OceanPayment-ADV' },
];

export const ADVANCE_FLOW_CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
  { value: 'HKD', label: 'HKD' },
];

export const ADVANCE_FLOW_TYPE_OPTIONS = [
  { value: 'Payment', label: 'Payment' },
  { value: 'Payment Reserve Release', label: 'Payment Reserve Release' },
  { value: 'Refund', label: 'Refund' },
  { value: 'Fee', label: 'Fee' },
];

export const ADVANCE_FLOW_RECORDS: import('./types').FlowRecord[] = [
  {
    id: 'af1',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    accountAlias: 'Airwallex-MAIN',
    tradeTime: '2026-07-20 16:22:18',
    tradeId: 'AWX-ORD-882910',
    orderId: 'AWX-ORD-882910',
    type: 'Payment',
    currency: 'USD',
    amount: 1280.5,
    fee: -12.8,
    payerName: 'ACME LTD',
    payerAccount: '****8892',
  },
  {
    id: 'af2',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    accountAlias: 'Airwallex-MAIN',
    tradeTime: '2026-07-20 14:05:41',
    tradeId: 'AWX-ORD-882855',
    orderId: 'AWX-ORD-882855',
    type: 'Payment Reserve Release',
    currency: 'USD',
    amount: 320.0,
    fee: 0,
    payerName: 'ACME LTD',
    payerAccount: '****8892',
  },
  {
    id: 'af3',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    accountAlias: 'Airwallex-EU',
    tradeTime: '2026-07-19 11:40:09',
    tradeId: 'AWX-ORD-771203',
    orderId: 'AWX-ORD-771203',
    type: 'Payment',
    currency: 'EUR',
    amount: 860.25,
    fee: -8.6,
    payerName: 'EU TRADE GmbH',
    payerAccount: '****4410',
  },
  {
    id: 'af4',
    channel: 'pingpong',
    channelLabel: 'PingPong',
    accountAlias: 'PingPong-ADV',
    tradeTime: '2026-07-18 09:18:33',
    tradeId: 'PP-ADV-990182',
    orderId: 'PP-ADV-990182',
    type: 'Payment',
    currency: 'USD',
    amount: 2100.0,
    fee: -21.0,
    payerName: 'NORTH STAR INC',
    payerAccount: '****2201',
  },
  {
    id: 'af5',
    channel: 'paypal',
    channelLabel: 'PayPal',
    accountAlias: 'PayPal-ADV',
    tradeTime: '2026-07-17 20:05:12',
    tradeId: 'PPAL-ADV-551029',
    orderId: 'PPAL-ADV-551029',
    type: 'Refund',
    currency: 'USD',
    amount: -150.0,
    fee: -0.5,
    payerName: 'BUYER STORE',
    payerAccount: '****7740',
  },
  {
    id: 'af6',
    channel: 'ocean',
    channelLabel: 'OceanPayment',
    accountAlias: 'OceanPayment-ADV',
    tradeTime: '2026-07-16 13:28:55',
    tradeId: 'OP-ADV-336601',
    orderId: 'OP-ADV-336601',
    type: 'Payment',
    currency: 'USD',
    amount: 540.8,
    fee: -5.4,
    payerName: 'OCEAN BUYER',
    payerAccount: '****1188',
  },
];

export const ADVANCE_FLOW_SYNC_RECORDS: import('./types').SyncRecord[] = [
  {
    id: 'as1',
    submitTime: '2026-07-21 09:12:00',
    submitter: '刘洋',
    channel: 'airwallex',
    channelLabel: 'Airwallex',
    dateRange: ['2026-07-18', '2026-07-20'],
    status: 'success',
    finishTime: '2026-07-21 09:14:20',
    remark: '垫资流水补同步',
    resultText: '成功同步 28 条',
  },
  {
    id: 'as2',
    submitTime: '2026-07-19 16:40:00',
    submitter: '赵丽',
    channel: 'ocean',
    channelLabel: 'OceanPayment',
    dateRange: ['2026-07-19', '2026-07-19'],
    status: 'failed',
    finishTime: '2026-07-19 16:40:45',
    remark: '渠道超时',
    resultText: '渠道接口异常',
  },
];

export type FlowPageVariant = 'receipt' | 'advance';

export interface FlowPageConfig {
  key: 'flow-details' | 'advance-flow';
  title: string;
  breadcrumb: string[];
  variant: FlowPageVariant;
  channels: { value: string; label: string }[];
  defaultChannel: string;
  accountOptions: { value: string; label: string }[];
  entityOptions?: { value: string; label: string }[];
  currencyOptions?: { value: string; label: string }[];
  typeOptions?: { value: string; label: string }[];
  records: import('./types').FlowRecord[];
  syncRecords: import('./types').SyncRecord[];
  defaultDateRange: [string, string];
  showExcelActions: boolean;
  syncTargetLabel: string;
}

export const FLOW_PAGE_CONFIGS: Record<'flow-details' | 'advance-flow', FlowPageConfig> = {
  'flow-details': {
    key: 'flow-details',
    title: '流水明细',
    breadcrumb: ['Fund', '公司业务', '流水明细'],
    variant: 'receipt',
    channels: FLOW_CHANNELS,
    defaultChannel: 'pingpong',
    accountOptions: FLOW_ACCOUNT_OPTIONS,
    entityOptions: FLOW_ENTITY_OPTIONS,
    records: FLOW_RECORDS,
    syncRecords: FLOW_SYNC_RECORDS,
    defaultDateRange: ['2026-06-21', '2026-07-21'],
    showExcelActions: true,
    syncTargetLabel: '流水明细',
  },
  'advance-flow': {
    key: 'advance-flow',
    title: '垫资交易明细',
    breadcrumb: ['Fund', '垫资业务', '垫资交易明细'],
    variant: 'advance',
    channels: ADVANCE_FLOW_CHANNELS,
    defaultChannel: 'airwallex',
    accountOptions: ADVANCE_FLOW_ACCOUNT_OPTIONS,
    currencyOptions: ADVANCE_FLOW_CURRENCY_OPTIONS,
    typeOptions: ADVANCE_FLOW_TYPE_OPTIONS,
    records: ADVANCE_FLOW_RECORDS,
    syncRecords: ADVANCE_FLOW_SYNC_RECORDS,
    defaultDateRange: ['2026-06-21', '2026-07-21'],
    showExcelActions: false,
    syncTargetLabel: '垫资交易明细',
  },
};
