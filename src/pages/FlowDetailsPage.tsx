import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tabs,
} from 'antd';
import {
  CloudSyncOutlined,
  DownloadOutlined,
  DownOutlined,
  HistoryOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import SyncFlowModal from '../components/SyncFlowModal';
import RecentSyncModal from '../components/RecentSyncModal';
import type { FlowPageConfig } from '../mockData';
import type { FlowRecord, SyncFormValues, SyncRecord } from '../types';

const { RangePicker } = DatePicker;

interface FilterValues {
  accountAlias?: string;
  entityName?: string;
  tradeTime?: [Dayjs, Dayjs];
  tradeId?: string;
  billNo?: string;
  amountMin?: number;
  amountMax?: number;
  currency?: string;
  payerName?: string;
  payerAccount?: string;
  type?: string;
  secondaryType?: string;
}

function formatMoney(value?: number) {
  if (value === undefined || value === null) return '-';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface FlowDetailsPageProps {
  config: FlowPageConfig;
}

export default function FlowDetailsPage({ config }: FlowDetailsPageProps) {
  const [filterForm] = Form.useForm<FilterValues>();
  const [activeChannel, setActiveChannel] = useState(config.defaultChannel);
  const [records, setRecords] = useState<FlowRecord[]>(config.records);
  const [syncRecords, setSyncRecords] = useState<SyncRecord[]>(config.syncRecords);
  const [loading, setLoading] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<SyncFormValues | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveChannel(config.defaultChannel);
    setRecords(config.records);
    setSyncRecords(config.syncRecords);
    setFiltersExpanded(false);
    setSyncOpen(false);
    setRecentOpen(false);
    setConfirmOpen(false);
    setPendingValues(null);
    filterForm.resetFields();
    filterForm.setFieldsValue({
      tradeTime: [dayjs(config.defaultDateRange[0]), dayjs(config.defaultDateRange[1])],
    });
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [config, filterForm]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const filteredRecords = useMemo(
    () => records.filter((item) => item.channel === activeChannel),
    [records, activeChannel],
  );

  const startSyncSimulation = useCallback(
    (taskId: string) => {
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        const success = Math.random() > 0.2;
        setSyncRecords((prev) =>
          prev.map((item) => {
            if (item.id !== taskId) return item;
            if (success) {
              const count = 8 + Math.floor(Math.random() * 30);
              return {
                ...item,
                status: 'success',
                finishTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                resultText: `成功同步 ${count} 条`,
              };
            }
            return {
              ...item,
              status: 'failed',
              finishTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
              resultText: '渠道接口异常',
            };
          }),
        );
      }, 3500);
    },
    [clearTimer],
  );

  const handleSearch = async () => {
    const values = await filterForm.validateFields();
    setLoading(true);
    window.setTimeout(() => {
      let next = [...config.records];
      if (values.accountAlias) {
        next = next.filter((item) => item.accountAlias === values.accountAlias);
      }
      if (values.entityName && config.entityOptions) {
        const label = config.entityOptions.find((e) => e.value === values.entityName)?.label;
        next = next.filter((item) => item.entityName === label);
      }
      if (values.tradeId?.trim()) {
        const kw = values.tradeId.trim();
        next = next.filter(
          (item) => item.tradeId.includes(kw) || (item.orderId ?? '').includes(kw),
        );
      }
      if (values.billNo?.trim()) {
        const kw = values.billNo.trim();
        next = next.filter((item) => (item.billNo ?? '').includes(kw));
      }
      if (values.currency) {
        next = next.filter((item) => item.currency === values.currency);
      }
      if (values.type) {
        next = next.filter((item) => item.type === values.type);
      }
      if (values.payerName?.trim()) {
        const kw = values.payerName.trim().toLowerCase();
        next = next.filter((item) => (item.payerName ?? '').toLowerCase().includes(kw));
      }
      if (values.payerAccount?.trim()) {
        const kw = values.payerAccount.trim();
        next = next.filter((item) => (item.payerAccount ?? '').includes(kw));
      }
      if (values.amountMin !== undefined && values.amountMin !== null) {
        next = next.filter((item) => (item.amount ?? 0) >= values.amountMin!);
      }
      if (values.amountMax !== undefined && values.amountMax !== null) {
        next = next.filter((item) => (item.amount ?? 0) <= values.amountMax!);
      }
      if (values.tradeTime?.[0] && values.tradeTime?.[1]) {
        const start = values.tradeTime[0].format('YYYY-MM-DD');
        const end = values.tradeTime[1].format('YYYY-MM-DD');
        next = next.filter((item) => {
          const day = item.tradeTime.slice(0, 10);
          return day >= start && day <= end;
        });
      }
      setRecords(next);
      setLoading(false);
      message.success(`查询完成，共 ${next.length} 条记录`);
    }, 400);
  };

  const handleReset = () => {
    filterForm.resetFields();
    filterForm.setFieldsValue({
      tradeTime: [dayjs(config.defaultDateRange[0]), dayjs(config.defaultDateRange[1])],
    });
    setRecords(config.records);
    setActiveChannel(config.defaultChannel);
  };

  const handleOpenSync = () => {
    if (syncRecords.some((r) => r.status === 'processing')) {
      message.warning('当前有流水同步任务正在进行中，请等待完成后再试。');
      return;
    }
    setSyncOpen(true);
  };

  const handleSyncSubmit = (values: SyncFormValues) => {
    if (syncRecords.some((r) => r.status === 'processing')) {
      message.warning('当前有流水同步任务正在进行中，请等待完成后再试。');
      return;
    }
    setPendingValues(values);
    setConfirmOpen(true);
  };

  const handleConfirmExecute = () => {
    if (!pendingValues) return;
    if (syncRecords.some((r) => r.status === 'processing')) {
      message.warning('当前有流水同步任务正在进行中，请等待完成后再试。');
      setConfirmOpen(false);
      setPendingValues(null);
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const channelLabel =
        config.channels.find((c) => c.value === pendingValues.channel)?.label ??
        pendingValues.channel;
      const newId = `${config.key}-sync-${Date.now()}`;
      const newRecord: SyncRecord = {
        id: newId,
        submitTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        submitter: '当前用户',
        channel: pendingValues.channel,
        channelLabel,
        dateRange: pendingValues.dateRange,
        status: 'processing',
        remark: pendingValues.remark,
        resultText: '同步处理中',
      };

      setSyncRecords((prev) => [newRecord, ...prev].slice(0, 50));
      setConfirmOpen(false);
      setSyncOpen(false);
      setPendingValues(null);
      setSubmitting(false);
      message.success('流水同步任务已提交，可在「最近同步」中查看进度。');
      startSyncSimulation(newId);
    }, 400);
  };

  const receiptColumns: ColumnsType<FlowRecord> = [
    { title: '平台', dataIndex: 'channelLabel', width: 120 },
    { title: '账户别名', dataIndex: 'accountAlias', width: 160 },
    { title: '主体名称', dataIndex: 'entityName', width: 140 },
    { title: '交易时间', dataIndex: 'tradeTime', width: 180 },
    { title: '交易ID', dataIndex: 'tradeId', width: 200 },
    {
      title: '账单号',
      dataIndex: 'billNo',
      width: 120,
      render: (value?: string) => value || '-',
    },
  ];

  const advanceColumns: ColumnsType<FlowRecord> = [
    { title: '支付平台', dataIndex: 'channelLabel', width: 130 },
    { title: '账户别名', dataIndex: 'accountAlias', width: 150 },
    {
      title: 'Order ID',
      dataIndex: 'orderId',
      width: 160,
      render: (value?: string, row?: FlowRecord) => value || row?.tradeId || '-',
    },
    { title: '交易时间（UTC+8）', dataIndex: 'tradeTime', width: 180 },
    { title: '类型', dataIndex: 'type', width: 180 },
    { title: '交易币种', dataIndex: 'currency', width: 100 },
    {
      title: '交易金额',
      dataIndex: 'amount',
      width: 120,
      align: 'right',
      render: (value?: number) => (
        <span className={value && value > 0 ? 'balance-positive' : value && value < 0 ? 'amount-negative' : undefined}>
          {formatMoney(value)}
        </span>
      ),
    },
    {
      title: '手续费',
      dataIndex: 'fee',
      width: 110,
      align: 'right',
      render: (value?: number) => (
        <span className={value && value < 0 ? 'amount-negative' : undefined}>{formatMoney(value)}</span>
      ),
    },
  ];

  const columns = config.variant === 'advance' ? advanceColumns : receiptColumns;

  const confirmSummary = pendingValues
    ? {
        channel:
          config.channels.find((c) => c.value === pendingValues.channel)?.label ??
          pendingValues.channel,
        date: `${pendingValues.dateRange[0]} ～ ${pendingValues.dateRange[1]}`,
        remark: pendingValues.remark || '—',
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
        activeKey="flow"
        items={[
          { key: 'workbench', label: '工作台', disabled: true },
          { key: 'flow', label: config.title },
        ]}
      />

      <Card className="filter-card" size="small">
        <Form
          form={filterForm}
          layout="vertical"
          initialValues={{
            tradeTime: [dayjs(config.defaultDateRange[0]), dayjs(config.defaultDateRange[1])],
          }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="账户别名" name="accountAlias">
                <Select allowClear placeholder="选择账户别名" options={config.accountOptions} />
              </Form.Item>
            </Col>

            {config.variant === 'receipt' ? (
              <Col xs={24} sm={12} md={8} lg={6}>
                <Form.Item label="主体名称" name="entityName">
                  <Select allowClear placeholder="选择主体名称" options={config.entityOptions} />
                </Form.Item>
              </Col>
            ) : null}

            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="交易时间" name="tradeTime">
                <RangePicker style={{ width: '100%' }} showTime={false} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={6}>
              <Form.Item label="交易ID" name="tradeId">
                <Input allowClear placeholder="输入交易ID" />
              </Form.Item>
            </Col>

            {config.variant === 'advance' ? (
              <>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="交易金额(最小金额)" name="amountMin">
                    <InputNumber style={{ width: '100%' }} placeholder="最小金额" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="交易金额(最大金额)" name="amountMax">
                    <InputNumber style={{ width: '100%' }} placeholder="最大金额" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="交易币种" name="currency">
                    <Select allowClear placeholder="选择币种" options={config.currencyOptions} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="付款方名称" name="payerName">
                    <Input allowClear placeholder="输入付款方名称" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="付款方账号" name="payerAccount">
                    <Input allowClear placeholder="输入付款方账号" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="类型" name="type">
                    <Select allowClear placeholder="选择类型" options={config.typeOptions} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={6}>
                  <Form.Item label="二级类型" name="secondaryType">
                    <Select allowClear placeholder="选择二级类型" options={config.typeOptions} />
                  </Form.Item>
                </Col>
              </>
            ) : null}

            {config.variant === 'receipt' && filtersExpanded ? (
              <Col xs={24} sm={12} md={8} lg={6}>
                <Form.Item label="账单号" name="billNo">
                  <Input allowClear placeholder="输入账单号" />
                </Form.Item>
              </Col>
            ) : null}

            <Col xs={24} sm={12} md={8} lg={6} className="filter-actions-col">
              <Form.Item label=" ">
                <Space>
                  <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                    搜索
                  </Button>
                  <Button onClick={handleReset}>重置</Button>
                  {config.variant === 'receipt' ? (
                    <Button
                      type="link"
                      onClick={() => setFiltersExpanded((v) => !v)}
                      icon={<DownOutlined rotate={filtersExpanded ? 180 : 0} />}
                    >
                      {filtersExpanded ? '收起' : '展开'}
                    </Button>
                  ) : null}
                </Space>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card className="table-card" size="small">
        <div className="flow-toolbar">
          <Tabs
            className="channel-tabs"
            activeKey={activeChannel}
            onChange={setActiveChannel}
            items={config.channels.map((c) => ({ key: c.value, label: c.label }))}
            size="small"
          />
          <Space wrap>
            {config.showExcelActions ? (
              <>
                <Button
                  icon={<UploadOutlined />}
                  onClick={() => message.info('手动上传 Excel（演示）')}
                >
                  手动上传Excel
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() => message.success('Excel 模板下载中（演示）')}
                >
                  下载Excel模板
                </Button>
              </>
            ) : null}
            <Button icon={<HistoryOutlined />} onClick={() => setRecentOpen(true)}>
              最近同步
            </Button>
            <Button icon={<CloudSyncOutlined />} onClick={handleOpenSync}>
              流水同步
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

        <Table<FlowRecord>
          rowKey="id"
          columns={columns}
          dataSource={filteredRecords}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          size="middle"
          scroll={{ x: config.variant === 'advance' ? 1200 : 900 }}
        />
      </Card>

      <SyncFlowModal
        open={syncOpen}
        submitting={submitting}
        channels={config.channels}
        onCancel={() => setSyncOpen(false)}
        onSubmit={handleSyncSubmit}
      />

      <Modal
        title="确认开始同步？"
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
            系统将按所选渠道与日期重新拉取交易流水，并写入
            {config.syncTargetLabel}。
          </p>
          <p>请确认同步范围无误。</p>
          {confirmSummary ? (
            <div className="confirm-summary">
              <div className="confirm-summary-title">本次同步范围</div>
              <div className="confirm-row">
                <span className="confirm-label">渠道：</span>
                <span>{confirmSummary.channel}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">同步日期：</span>
                <span>{confirmSummary.date}</span>
              </div>
              <div className="confirm-row">
                <span className="confirm-label">备注：</span>
                <span>{confirmSummary.remark}</span>
              </div>
            </div>
          ) : null}
        </div>
      </Modal>

      <RecentSyncModal
        open={recentOpen}
        records={syncRecords}
        channels={config.channels}
        onClose={() => setRecentOpen(false)}
      />
    </>
  );
}
