import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Empty,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { ClearOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { PLATFORMS } from '../mockData';
import type { CalcRecord, CalcStatus, Platform } from '../types';

const { Text } = Typography;

interface RecentCalculationsModalProps {
  open: boolean;
  records: CalcRecord[];
  platforms?: Platform[];
  onClose: () => void;
}

const STATUS_MAP: Record<CalcStatus, { color: string; text: string }> = {
  processing: { color: 'processing', text: '处理中' },
  success: { color: 'success', text: '计算成功' },
  partial: { color: 'warning', text: '部分失败' },
  failed: { color: 'error', text: '计算失败' },
};

const STATUS_OPTIONS: { value: CalcStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'processing', label: '处理中' },
  { value: 'success', label: '计算成功' },
  { value: 'failed', label: '计算失败' },
];

const QUICK_STATUS: CalcStatus[] = ['processing', 'success', 'failed'];

export default function RecentCalculationsModal({
  open,
  records,
  platforms = PLATFORMS,
  onClose,
}: RecentCalculationsModalProps) {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<CalcStatus | 'all'>('all');
  const [platform, setPlatform] = useState<string | undefined>();

  useEffect(() => {
    if (!open) {
      setKeyword('');
      setStatus('all');
      setPlatform(undefined);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return records
      .filter((item) => {
        if (status !== 'all' && item.status !== status) return false;
        if (platform && item.platform !== platform) return false;
        if (!kw) return true;
        const haystack = [
          item.platformLabel,
          item.submitter,
          item.currencies.join(' '),
          item.reason ?? '',
          item.dateRange.join(' '),
          item.submitTime,
          STATUS_MAP[item.status].text,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(kw);
      })
      .slice(0, 50);
  }, [records, keyword, status, platform]);

  const hasFilter = Boolean(keyword.trim()) || status !== 'all' || Boolean(platform);

  const resetFilters = () => {
    setKeyword('');
    setStatus('all');
    setPlatform(undefined);
  };

  const nowrapCell = () => ({
  style: {
    whiteSpace: 'nowrap' as const,
    paddingInline: 8,
  },
});

  const columns: ColumnsType<CalcRecord> = [
    {
      title: '提交人',
      dataIndex: 'submitter',
      width: 64,
      fixed: 'left',
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
    },
    {
      title: '提交时间',
      dataIndex: 'submitTime',
      width: 148,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value: string) => value,
    },
    {
      title: '支付平台',
      dataIndex: 'platformLabel',
      width: 110,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
    },
    {
      title: '账户',
      dataIndex: 'accountCount',
      width: 56,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (count: number) => `${count}个`,
    },
    {
      title: '币种',
      dataIndex: 'currencies',
      width: 96,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (currencies: string[]) => currencies.join('、'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 84,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value: CalcStatus) => {
        const meta = STATUS_MAP[value];
        return (
          <Tag color={meta.color} style={{ marginInlineEnd: 0 }}>
            {meta.text}
          </Tag>
        );
      },
    },
    {
      title: '完成时间',
      dataIndex: 'finishTime',
      width: 148,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value?: string) => value || '—',
    },
    {
      title: '原因',
      dataIndex: 'reason',
      width: 120,
      ellipsis: true,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value?: string) => value || '—',
    },
  ];

  return (
    <Modal
      title="最近计算记录"
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
      ]}
      width={880}
      destroyOnHidden
      centered
      className="recent-calc-modal"
      styles={{ body: { paddingTop: 12 } }}
    >
      <div className="calc-filter-panel calc-filter-panel--modal">
        <div className="calc-filter-row">
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
            placeholder="搜索提交人、平台、原因…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ flex: 1.4 }}
          />
          <Select
            allowClear
            placeholder="支付平台"
            style={{ width: 160 }}
            value={platform}
            options={platforms}
            onChange={(value) => setPlatform(value)}
          />
          <Select
            style={{ width: 140 }}
            value={status}
            options={STATUS_OPTIONS}
            onChange={(value) => setStatus(value)}
          />
        </div>

        <div className="calc-filter-meta">
          <Space size={4} wrap className="calc-quick-tags">
            <Text type="secondary" style={{ fontSize: 12 }}>
              快捷：
            </Text>
            {QUICK_STATUS.map((s) => (
              <Tag.CheckableTag
                key={s}
                checked={status === s}
                onChange={(checked) => setStatus(checked ? s : 'all')}
              >
                {STATUS_MAP[s].text}
              </Tag.CheckableTag>
            ))}
          </Space>

          <Space size={8}>
            <Text type="secondary">
              {hasFilter ? `筛选结果 ${filtered.length} 条` : '最近50条'}
            </Text>
            {hasFilter ? (
              <Button type="link" size="small" icon={<ClearOutlined />} onClick={resetFilters}>
                清空筛选
              </Button>
            ) : null}
          </Space>
        </div>
      </div>

      <Table<CalcRecord>
        rowKey="id"
        size="small"
        className="recent-calc-table"
        columns={columns}
        dataSource={filtered}
        pagination={false}
        scroll={{ x: 840, y: 420 }}
        tableLayout="fixed"
        locale={{
          emptyText: (
            <Empty
              description={hasFilter ? '没有符合条件的计算记录' : '暂无计算记录'}
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              {hasFilter ? (
                <Button size="small" onClick={resetFilters}>
                  清空筛选
                </Button>
              ) : null}
            </Empty>
          ),
        }}
      />
    </Modal>
  );
}
