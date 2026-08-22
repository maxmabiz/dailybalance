import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
} from 'antd';
import {
  DownloadOutlined,
  HistoryOutlined,
  RedoOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import RecalculateModal from '../components/RecalculateModal';
import RecentCalculationsModal from '../components/RecentCalculationsModal';
import { matchZeroFilter, QuickZeroFilter, type ZeroFilter } from '../components/QuickZeroFilter';
import type { PageConfig } from '../mockData';
import type { BalanceRecord, CalcRecord, RecalcFormValues } from '../types';

const { RangePicker } = DatePicker;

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

interface DayEndBalancePageProps {
  config: PageConfig;
}

export default function DayEndBalancePage({ config }: DayEndBalancePageProps) {
  const [filterForm] = Form.useForm<FilterValues>();
  const [balances, setBalances] = useState<BalanceRecord[]>(config.balances);
  const [calcRecords, setCalcRecords] = useState<CalcRecord[]>(config.calcRecords);
  const [dayEndFilter, setDayEndFilter] = useState<ZeroFilter>('all');
  const [frozenFilter, setFrozenFilter] = useState<ZeroFilter>('all');
  const [loading, setLoading] = useState(false);
  const [recalcOpen, setRecalcOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<RecalcFormValues | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setBalances(config.balances);
    setCalcRecords(config.calcRecords);
    setDayEndFilter('all');
    setFrozenFilter('all');
    setRecalcOpen(false);
    setRecentOpen(false);
    setConfirmOpen(false);
    setPendingValues(null);
    filterForm.resetFields();
    filterForm.setFieldsValue({
      dateRange: [dayjs(config.defaultDate), dayjs(config.defaultDate)],
    });
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [config, filterForm]);

  const filteredBalances = useMemo(() => {
    return balances.filter(
      (item) =>
        matchZeroFilter(item.dayEndBalance, dayEndFilter) &&
        matchZeroFilter(item.frozenBalance, frozenFilter),
    );
  }, [balances, dayEndFilter, frozenFilter]);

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

  const startProcessingSimulation = useCallback(
    (taskId: string, totalCount: number, initialDone = 0) => {
      clearTimer();
      let done = initialDone;

      const finishSuccess = () => {
        setCalcRecords((prev) =>
          prev.map((item) => {
            if (item.id !== taskId) return item;
            return {
              ...item,
              status: 'success',
              finishTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
              resultText: `成功更新${totalCount}条`,
              successCount: totalCount,
              totalCount,
            };
          }),
        );
      };

      const tick = () => {
        done = Math.min(done + Math.max(3, Math.floor(totalCount / 8)), totalCount);
        const reachedEnd = done >= totalCount;

        setCalcRecords((prev) =>
          prev.map((item) => {
            if (item.id !== taskId) return item;
            return {
              ...item,
              status: 'processing',
              resultText: `已完成${done}/${totalCount}`,
              successCount: done,
              totalCount,
            };
          }),
        );

        if (reachedEnd) {
          timerRef.current = window.setTimeout(finishSuccess, 600);
        } else {
          timerRef.current = window.setTimeout(tick, 1800);
        }
      };

      timerRef.current = window.setTimeout(tick, 1200);
    },
    [clearTimer],
  );

  const handleSearch = async () => {
    const values = await filterForm.validateFields();
    setLoading(true);
    window.setTimeout(() => {
      let next = [...config.balances];
      if (values.platform) {
        next = next.filter((item) => item.platform === values.platform);
      }
      if (values.accountAlias) {
        next = next.filter((item) => item.accountAlias === values.accountAlias);
      }
      if (values.entityName) {
        const entityLabel = config.entityOptions.find((e) => e.value === values.entityName)?.label;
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
      dateRange: [dayjs(config.defaultDate), dayjs(config.defaultDate)],
    });
    setBalances(config.balances);
    setDayEndFilter('all');
    setFrozenFilter('all');
  };

  const handleOpenRecalc = () => {
    const processing = calcRecords.some((r) => r.status === 'processing');
    if (processing) {
      message.warning('当前有任务正在进行中，无法重新计算，请等待完成后再试。');
      return;
    }
    setRecalcOpen(true);
  };

  const handleRecalcSubmit = (values: RecalcFormValues) => {
    const processing = calcRecords.some((r) => r.status === 'processing');
    if (processing) {
      message.warning('当前有任务正在进行中，无法重新计算，请等待完成后再试。');
      return;
    }
    setPendingValues(values);
    setConfirmOpen(true);
  };

  const handleConfirmExecute = () => {
    if (!pendingValues) return;

    const processing = calcRecords.some((r) => r.status === 'processing');
    if (processing) {
      message.warning('当前有任务正在进行中，无法重新计算，请等待完成后再试。');
      setConfirmOpen(false);
      setPendingValues(null);
      return;
    }

    setSubmitting(true);

    window.setTimeout(() => {
      const platformLabel =
        config.platforms.find((p) => p.value === pendingValues.platform)?.label ??
        pendingValues.platform;
      const dayCount =
        dayjs(pendingValues.dateRange[1]).diff(dayjs(pendingValues.dateRange[0]), 'day') + 1;
      const totalCount = pendingValues.accounts.length * pendingValues.currencies.length * dayCount;
      const newId = `${config.key}-calc-${Date.now()}`;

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
      setConfirmOpen(false);
      setRecalcOpen(false);
      setPendingValues(null);
      setSubmitting(false);
      message.success('重新计算任务已提交，可在「最近计算」中查看进度。');
      startProcessingSimulation(newId, totalCount);
    }, 500);
  };

  const columns: ColumnsType<BalanceRecord> = [
    {
      title: '支付平台',
      dataIndex: 'platformLabel',
      width: 150,
      sorter: (a, b) => a.platformLabel.localeCompare(b.platformLabel, 'zh-CN'),
    },
    { title: '账户别名', dataIndex: 'accountAlias', width: 200 },
    {
      title: '主体名称',
      dataIndex: 'entityName',
      width: 140,
      sorter: (a, b) => a.entityName.localeCompare(b.entityName, 'zh-CN'),
    },
    { title: '币种', dataIndex: 'currency', width: 90 },
    {
      title: '日终余额',
      dataIndex: 'dayEndBalance',
      width: 140,
      align: 'right',
      sorter: (a, b) => a.dayEndBalance - b.dayEndBalance,
      render: (value: number) => (
        <span className={value > 0 ? 'balance-positive' : undefined}>{formatMoney(value)}</span>
      ),
    },
    {
      title: '冻结余额',
      dataIndex: 'frozenBalance',
      width: 120,
      align: 'right',
      sorter: (a, b) => a.frozenBalance - b.frozenBalance,
      render: (value: number) => formatMoney(value),
    },
    { title: '日终日期', dataIndex: 'dayEndDate', width: 120 },
  ];

  const confirmSummary = pendingValues
    ? {
        date:
          pendingValues.dateRange[0] === pendingValues.dateRange[1]
            ? pendingValues.dateRange[0]
            : `${pendingValues.dateRange[0]} ～ ${pendingValues.dateRange[1]}`,
        platform:
          config.platforms.find((p) => p.value === pendingValues.platform)?.label ??
          pendingValues.platform,
        accounts: `${pendingValues.accounts.length}个`,
        currencies: pendingValues.currencies.join('、'),
      }
    : null;

  return (
    <>
      <Breadcrumb
        className="page-breadcrumb"
        items={config.breadcrumb.map((title) => ({ title }))}
      />

      <Tabs
        className="page-tabs"
        activeKey="balance"
        items={[
          { key: 'workbench', label: '工作台', disabled: true },
          { key: 'balance', label: config.title },
        ]}
      />

      <Card className="filter-card" size="small">
        <Form
          form={filterForm}
          layout="vertical"
          initialValues={{
            dateRange: [dayjs(config.defaultDate), dayjs(config.defaultDate)],
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="支付平台" name="platform">
                <Select allowClear placeholder="全部" options={config.platforms} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="主体名称" name="entityName">
                <Select allowClear placeholder="全部" options={config.entityOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="账户别名" name="accountAlias">
                <Select allowClear placeholder="全部" options={accountAliasOptions} />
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
          <Space wrap size={16} align="center" className="table-toolbar-actions">
            <QuickZeroFilter label="日终余额" value={dayEndFilter} onChange={setDayEndFilter} />
            <QuickZeroFilter label="冻结余额" value={frozenFilter} onChange={setFrozenFilter} />
            <Space wrap>
              <Button icon={<HistoryOutlined />} onClick={() => setRecentOpen(true)}>
                最近计算
              </Button>
              <Button type="primary" icon={<RedoOutlined />} onClick={handleOpenRecalc}>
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

      <RecalculateModal
        open={recalcOpen}
        submitting={submitting}
        platforms={config.platforms}
        accounts={config.accounts}
        flowLabel={config.flowLabel}
        singleDate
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
        mask={{ closable: false }}
      >
        <div className="confirm-body">
          <p>
            重新计算将覆盖所选范围内已有的日终余额数据，但不会修改原始
            {config.flowLabel}。
          </p>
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
        platforms={config.platforms}
        onClose={() => setRecentOpen(false)}
      />
    </>
  );
}
