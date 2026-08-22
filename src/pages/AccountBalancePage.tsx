import { useMemo, useState } from 'react';
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  Form,
  message,
  Row,
  Select,
  Space,
  Table,
  Tabs,
} from 'antd';
import { DownloadOutlined, FileTextOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { matchZeroFilter, QuickZeroFilter, type ZeroFilter } from '../components/QuickZeroFilter';
import type { AccountBalancePageConfig } from '../mockData';
import type { AccountBalanceRecord } from '../types';

interface FilterValues {
  entityName?: string;
  accountNo?: string;
  platform?: string;
  currency?: string;
}

function formatMoney(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface AccountBalancePageProps {
  config: AccountBalancePageConfig;
}

export default function AccountBalancePage({ config }: AccountBalancePageProps) {
  const [filterForm] = Form.useForm<FilterValues>();
  const [records, setRecords] = useState<AccountBalanceRecord[]>(config.records);
  const [balanceFilter, setBalanceFilter] = useState<ZeroFilter>('all');
  const [loading, setLoading] = useState(false);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => matchZeroFilter(item.balance, balanceFilter));
  }, [records, balanceFilter]);

  const accountOptions = useMemo(() => {
    const accounts = Array.from(new Set(config.records.map((item) => item.accountNo)));
    return accounts.map((accountNo) => ({ value: accountNo, label: accountNo }));
  }, [config.records]);

  const currencyOptions = useMemo(() => {
    const currencies = Array.from(new Set(config.records.map((item) => item.currency)));
    return currencies.map((currency) => ({ value: currency, label: currency }));
  }, [config.records]);

  const handleSearch = async () => {
    const values = await filterForm.validateFields();
    setLoading(true);
    window.setTimeout(() => {
      let next = [...config.records];
      if (values.entityName) {
        const entityLabel = config.entityOptions.find((e) => e.value === values.entityName)?.label;
        next = next.filter((item) => item.entityName === entityLabel);
      }
      if (values.accountNo) {
        next = next.filter((item) => item.accountNo === values.accountNo);
      }
      if (values.platform) {
        next = next.filter((item) => item.platform === values.platform);
      }
      if (values.currency) {
        next = next.filter((item) => item.currency === values.currency);
      }
      setRecords(next);
      setLoading(false);
      message.success(`查询完成，共 ${next.length} 条记录`);
    }, 400);
  };

  const handleReset = () => {
    filterForm.resetFields();
    setRecords(config.records);
    setBalanceFilter('all');
  };

  const columns: ColumnsType<AccountBalanceRecord> = [
    { title: '主体名称', dataIndex: 'entityName', width: 220 },
    { title: '账号', dataIndex: 'accountNo', width: 260, ellipsis: true },
    { title: '支付平台', dataIndex: 'platformLabel', width: 140 },
    { title: '币种', dataIndex: 'currency', width: 90 },
    {
      title: '余额',
      dataIndex: 'balance',
      width: 140,
      align: 'right',
      sorter: (a, b) => a.balance - b.balance,
      render: (value: number) => (
        <span className={value > 0 ? 'balance-positive' : undefined}>{formatMoney(value)}</span>
      ),
    },
    {
      title: '平台更新时间',
      dataIndex: 'platformUpdateTime',
      width: 180,
      render: (value?: string) => value || '-',
    },
    { title: '更新时间', dataIndex: 'updateTime', width: 180 },
  ];

  return (
    <>
      <Breadcrumb
        className="page-breadcrumb"
        items={config.breadcrumb.map((title) => ({ title }))}
      />

      <Tabs
        className="page-tabs"
        activeKey="account-balance"
        items={[
          {
            key: 'account-balance',
            label: (
              <span>
                <FileTextOutlined /> {config.title}
              </span>
            ),
          },
        ]}
      />

      <Card className="filter-card" size="small">
        <Form form={filterForm} layout="vertical">
          <Row gutter={16} align="bottom">
            <Col xs={24} sm={12} md={8} lg={5}>
              <Form.Item label="主体名称" name="entityName">
                <Select allowClear placeholder="选择主体名称" options={config.entityOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={5}>
              <Form.Item label="账号" name="accountNo">
                <Select allowClear placeholder="选择账号" options={accountOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={5}>
              <Form.Item label="支付平台" name="platform">
                <Select allowClear placeholder="选择支付平台" options={config.platforms} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item label="币种" name="currency">
                <Select allowClear placeholder="选择币种" options={currencyOptions} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={5}>
              <Form.Item>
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
            <QuickZeroFilter label="余额" value={balanceFilter} onChange={setBalanceFilter} />
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={() => message.success('导出任务已提交（演示）')}
            >
              导出数据
            </Button>
          </Space>
        </div>

        <Table<AccountBalanceRecord>
          rowKey="id"
          columns={columns}
          dataSource={filteredRecords}
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          size="middle"
          scroll={{ x: 1100 }}
        />
      </Card>
    </>
  );
}
