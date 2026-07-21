import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  ConfigProvider,
  DatePicker,
  Form,
  Layout,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Typography,
  theme,
} from 'antd';
import {
  DownloadOutlined,
  HistoryOutlined,
  RedoOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import zhCN from 'antd/locale/zh_CN';
import 'dayjs/locale/zh-cn';

import StatusBanner from './components/StatusBanner';
import RecalculateModal from './components/RecalculateModal';
import RecentCalculationsModal from './components/RecentCalculationsModal';
import {
  ACCOUNTS,
  ENTITY_OPTIONS,
  INITIAL_BALANCES,
  INITIAL_CALC_RECORDS,
  PLATFORMS,
} from './mockData';
import type { BalanceRecord, CalcRecord, RecalcFormValues } from './types';
import './App.css';

dayjs.locale('zh-cn');

const { Header, Content } = Layout;
const { RangePicker } = DatePicker;
const { Text } = Typography;

interface FilterValues {
  platform?: string;
  accountAlias?: string;
  entityName?: string;
  currency?: string;
  dateRange?: [Dayjs, Dayjs];
}

function formatMoney(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function App() {
  const [filterForm] = Form.useForm<FilterValues>();
  const [balances, setBalances] = useState<BalanceRecord[]>(INITIAL_BALANCES);
  const [calcRecords, setCalcRecords] = useState<CalcRecord[]>(INITIAL_CALC_RECORDS);
  const [onlyNonZero, setOnlyNonZero] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recalcOpen, setRecalcOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<RecalcFormValues | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    INITIAL_CALC_RECORDS.find((r) => r.status === 'processing')?.id ?? null,
  );
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const timerRef = useRef<number | null>(null);
  const bootstrappedRef = useRef(false);

  const activeTask = useMemo(
    () => (activeTaskId ? calcRecords.find((r) => r.id === activeTaskId) ?? null : null),
    [activeTaskId, calcRecords],
  );

  const showBanner = Boolean(activeTask) && !bannerDismissed;

  const filteredBalances = useMemo(() => {
    if (!onlyNonZero) return balances;
    return balances.filter((item) => item.dayEndBalance !== 0);
  }, [balances, onlyNonZero]);

  const accountAliasOptions = useMemo(() => {
    const aliases = Array.from(new Set(balances.map((b) => b.accountAlias)));
    return aliases.map((a) => ({ value: a, label: a }));
  }, [balances]);

  const currencyFilterOptions = useMemo(() => {
    const currencies = Array.from(new Set(balances.map((b) => b.currency)));
    return currencies.map((c) => ({ value: c, label: c }));
  }, [balances]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  /** Simulate async progress for processing tasks */
  const startProcessingSimulation = useCallback(
    (taskId: string, totalCount: number, initialDone = 0) => {
      clearTimer();
      let done = initialDone;

      const tick = () => {
        done = Math.min(done + Math.max(3, Math.floor(totalCount / 8)), totalCount);
        const finished = done >= totalCount;

        setCalcRecords((prev) =>
          prev.map((item) => {
            if (item.id !== taskId) return item;
            if (finished) {
              return {
                ...item,
                status: 'success',
                finishTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                resultText: `成功更新${totalCount}条`,
                successCount: totalCount,
                totalCount,
              };
            }
            return {
              ...item,
              resultText: `已完成${done}/${totalCount}`,
              successCount: done,
              totalCount,
            };
          }),
        );

        if (!finished) {
          timerRef.current = window.setTimeout(tick, 1800);
        }
      };

      timerRef.current = window.setTimeout(tick, 2000);
    },
    [clearTimer],
  );

  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    const processing = INITIAL_CALC_RECORDS.find((r) => r.status === 'processing');
    if (processing) {
      startProcessingSimulation(
        processing.id,
        processing.totalCount ?? 57,
        processing.successCount ?? 12,
      );
    }
  }, [startProcessingSimulation]);

  const handleSearch = async () => {
    const values = await filterForm.validateFields();
    setLoading(true);
    window.setTimeout(() => {
      let next = [...INITIAL_BALANCES];
      if (values.platform) {
        next = next.filter((item) => item.platform === values.platform);
      }
      if (values.accountAlias) {
        next = next.filter((item) => item.accountAlias === values.accountAlias);
      }
      if (values.entityName) {
        const entityLabel = ENTITY_OPTIONS.find((e) => e.value === values.entityName)?.label;
        next = next.filter((item) => item.entityName === entityLabel);
      }
      if (values.currency) {
        next = next.filter((item) => item.currency === values.currency);
      }
      if (values.dateRange?.[0] && values.dateRange?.[1]) {
        const start = values.dateRange[0].format('YYYY-MM-DD');
        const end = values.dateRange[1].format('YYYY-MM-DD');
        next = next.filter((item) => item.dayEndDate >= start && item.dayEndDate <= end);
      }
      setBalances(next);
      setLoading(false);
      message.success(`查询完成，共 ${next.length} 条记录`);
    }, 400);
  };

  const handleReset = () => {
    filterForm.resetFields();
    filterForm.setFieldsValue({
      dateRange: [dayjs('2026-07-19'), dayjs('2026-07-19')],
    });
    setBalances(INITIAL_BALANCES);
    setOnlyNonZero(false);
  };

  const handleRecalcSubmit = (values: RecalcFormValues) => {
    const conflict = calcRecords.find(
      (r) =>
        r.status === 'processing' &&
        r.platform === values.platform &&
        r.accountIds.some((id) => values.accounts.includes(id)) &&
        !(r.dateRange[1] < values.dateRange[0] || r.dateRange[0] > values.dateRange[1]),
    );

    if (conflict) {
      message.warning('当前存在相同计算任务，请等待完成后再试。');
      return;
    }

    setPendingValues(values);
    setConfirmOpen(true);
  };

  const handleConfirmExecute = () => {
    if (!pendingValues) return;
    setSubmitting(true);

    window.setTimeout(() => {
      const platformLabel =
        PLATFORMS.find((p) => p.value === pendingValues.platform)?.label ?? pendingValues.platform;
      const dayCount =
        dayjs(pendingValues.dateRange[1]).diff(dayjs(pendingValues.dateRange[0]), 'day') + 1;
      const totalCount = pendingValues.accounts.length * pendingValues.currencies.length * dayCount;
      const newId = `calc-${Date.now()}`;

      const newRecord: CalcRecord = {
        id: newId,
        submitTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        submitter: '当前用户',
        dateRange: pendingValues.dateRange,
        platform: pendingValues.platform,
        platformLabel,
        accountCount: pendingValues.accounts.length,
        accountIds: pendingValues.accounts,
        currencies: pendingValues.currencies,
        status: 'processing',
        resultText: `已完成0/${totalCount}`,
        successCount: 0,
        totalCount,
        reason: pendingValues.reason,
      };

      setCalcRecords((prev) => [newRecord, ...prev].slice(0, 50));
      setActiveTaskId(newId);
      setBannerDismissed(false);
      setConfirmOpen(false);
      setRecalcOpen(false);
      setPendingValues(null);
      setSubmitting(false);
      message.success('重新计算任务已提交，系统正在后台处理中。');
      startProcessingSimulation(newId, totalCount);
    }, 500);
  };

  const handleRefreshList = () => {
    setLoading(true);
    window.setTimeout(() => {
      setBalances([...INITIAL_BALANCES]);
      setLoading(false);
      setBannerDismissed(true);
      message.success('列表已刷新');
    }, 400);
  };

  const columns: ColumnsType<BalanceRecord> = [
    {
      title: '支付平台',
      dataIndex: 'platformLabel',
      width: 150,
    },
    {
      title: '账户别名',
      dataIndex: 'accountAlias',
      width: 140,
    },
    {
      title: '主体名称',
      dataIndex: 'entityName',
      width: 140,
    },
    {
      title: '币种',
      dataIndex: 'currency',
      width: 90,
    },
    {
      title: '日终余额',
      dataIndex: 'dayEndBalance',
      width: 140,
      align: 'right',
      render: (value: number) => (
        <span className={value > 0 ? 'balance-positive' : undefined}>{formatMoney(value)}</span>
      ),
    },
    {
      title: '冻结余额',
      dataIndex: 'frozenBalance',
      width: 120,
      align: 'right',
      render: (value: number) => formatMoney(value),
    },
    {
      title: '日终日期',
      dataIndex: 'dayEndDate',
      width: 120,
    },
  ];

  const confirmSummary = pendingValues
    ? {
        date: `${pendingValues.dateRange[0]} ～ ${pendingValues.dateRange[1]}`,
        platform:
          PLATFORMS.find((p) => p.value === pendingValues.platform)?.label ?? pendingValues.platform,
        accounts: `${pendingValues.accounts.length}个`,
        currencies: pendingValues.currencies.join('、'),
        accountLabels: ACCOUNTS.filter((a) => pendingValues.accounts.includes(a.value))
          .map((a) => a.label)
          .join('、'),
      }
    : null;

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
        },
      }}
    >
      <Layout className="app-layout">
        <Header className="app-header">
          <div className="logo">FUND</div>
          <div className="header-title">资金管理系统</div>
        </Header>

        <Content className="app-content">
          <Breadcrumb
            className="page-breadcrumb"
            items={[
              { title: 'Fund' },
              { title: '公司业务' },
              { title: '收款日终余额' },
            ]}
          />

          <Tabs
            className="page-tabs"
            activeKey="balance"
            items={[
              { key: 'workbench', label: '工作台', disabled: true },
              { key: 'balance', label: '收款日终余额' },
            ]}
          />

          {showBanner && activeTask ? (
            <StatusBanner activeTask={activeTask} onRefresh={handleRefreshList} />
          ) : null}

          <Card className="filter-card" size="small">
            <Form
              form={filterForm}
              layout="vertical"
              initialValues={{
                dateRange: [dayjs('2026-07-19'), dayjs('2026-07-19')],
              }}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="支付平台" name="platform">
                    <Select allowClear placeholder="全部" options={PLATFORMS} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="账户别名" name="accountAlias">
                    <Select allowClear placeholder="全部" options={accountAliasOptions} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="主体名称" name="entityName">
                    <Select allowClear placeholder="全部" options={ENTITY_OPTIONS} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="币种" name="currency">
                    <Select allowClear placeholder="全部" options={currencyFilterOptions} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="日终日期" name="dateRange">
                    <RangePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6} className="filter-actions-col">
                  <Form.Item label=" ">
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                        搜索
                      </Button>
                      <Button onClick={handleReset}>重置</Button>
                    </Space>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>

          <Card className="table-card" size="small">
            <div className="table-toolbar">
              <div />
              <Space wrap>
                <Space size={8}>
                  <Text type="secondary">切换只看非0数据</Text>
                  <Switch checked={onlyNonZero} onChange={setOnlyNonZero} />
                </Space>
                <Button icon={<HistoryOutlined />} onClick={() => setRecentOpen(true)}>
                  最近计算
                </Button>
                <Button
                  type="primary"
                  icon={<RedoOutlined />}
                  onClick={() => setRecalcOpen(true)}
                >
                  重新计算
                </Button>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={() => message.success('导出任务已提交（演示）')}
                >
                  导出数据
                </Button>
              </Space>
            </div>

            <Table<BalanceRecord>
              rowKey="id"
              columns={columns}
              dataSource={filteredBalances}
              loading={loading}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条`,
              }}
              size="middle"
              scroll={{ x: 900 }}
            />
          </Card>
        </Content>
      </Layout>

      <RecalculateModal
        open={recalcOpen}
        submitting={submitting}
        onCancel={() => setRecalcOpen(false)}
        onSubmit={handleRecalcSubmit}
      />

      <Modal
        title="确认重新计算？"
        open={confirmOpen}
        onCancel={() => {
          if (!submitting) {
            setConfirmOpen(false);
            setPendingValues(null);
          }
        }}
        onOk={handleConfirmExecute}
        okText="确认执行"
        cancelText="取消"
        confirmLoading={submitting}
        width={480}
        maskClosable={false}
      >
        <div className="confirm-body">
          <p>重新计算将覆盖所选范围内已有的日终余额数据，但不会修改原始收款流水。</p>
          <p>请确认重新计算范围无误。</p>
          {confirmSummary ? (
            <div className="confirm-summary">
              <div className="confirm-summary-title">本次计算范围</div>
              <div className="confirm-row">
                <span className="confirm-label">日期：</span>
                <span>{confirmSummary.date}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">支付平台：</span>
                <span>{confirmSummary.platform}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">账户：</span>
                <span>{confirmSummary.accounts}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">币种：</span>
                <span>{confirmSummary.currencies}</span>
              </div>
            </div>
          ) : null}
        </div>
      </Modal>

      <RecentCalculationsModal
        open={recentOpen}
        records={calcRecords}
        onClose={() => setRecentOpen(false)}
      />
    </ConfigProvider>
  );
}

export default App;
