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
import { FLOW_CHANNELS } from '../mockData';
import type { FlowChannel, SyncRecord, SyncStatus } from '../types';

const { Text } = Typography;

interface RecentSyncModalProps {
  open: boolean;
  records: SyncRecord[];
  channels?: FlowChannel[];
  onClose: () => void;
}

const STATUS_MAP: Record<SyncStatus, { color: string; text: string }> = {
  processing: { color: 'processing', text: '处理中' },
  success: { color: 'success', text: '同步成功' },
  failed: { color: 'error', text: '同步失败' },
};

const STATUS_OPTIONS: { value: SyncStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'processing', label: '处理中' },
  { value: 'success', label: '同步成功' },
  { value: 'failed', label: '同步失败' },
];

const QUICK_STATUS: SyncStatus[] = ['processing', 'success', 'failed'];

const nowrapCell = () => ({
  style: {
    whiteSpace: 'nowrap' as const,
    paddingInline: 8,
  },
});

export default function RecentSyncModal({
  open,
  records,
  channels = FLOW_CHANNELS,
  onClose,
}: RecentSyncModalProps) {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<SyncStatus | 'all'>('all');
  const [channel, setChannel] = useState<string | undefined>();

  useEffect(() => {
    if (!open) {
      setKeyword('');
      setStatus('all');
      setChannel(undefined);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return records
      .filter((item) => {
        if (status !== 'all' && item.status !== status) return false;
        if (channel && item.channel !== channel) return false;
        if (!kw) return true;
        const haystack = [
          item.submitter,
          item.channelLabel,
          item.dateRange.join(' '),
          item.remark ?? '',
          item.resultText,
          item.submitTime,
          STATUS_MAP[item.status].text,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(kw);
      })
      .slice(0, 50);
  }, [records, keyword, status, channel]);

  const hasFilter = Boolean(keyword.trim()) || status !== 'all' || Boolean(channel);

  const resetFilters = () => {
    setKeyword('');
    setStatus('all');
    setChannel(undefined);
  };

  const columns: ColumnsType<SyncRecord> = [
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
    },
    {
      title: '渠道',
      dataIndex: 'channelLabel',
      width: 110,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
    },
    {
      title: '同步日期',
      key: 'dateRange',
      width: 190,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (_, row) => `${row.dateRange[0]} ～ ${row.dateRange[1]}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 84,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value: SyncStatus) => {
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
      title: '备注',
      dataIndex: 'remark',
      width: 140,
      ellipsis: true,
      onCell: nowrapCell,
      onHeaderCell: nowrapCell,
      render: (value?: string) => value || '—',
    },
  ];

  return (
    <Modal
      title="最近同步记录"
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
      styles={{ body: { paddingTop: 12 } }}
    >
      <div className="calc-filter-panel calc-filter-panel--modal">
        <div className="calc-filter-row">
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />}
            placeholder="搜索提交人、渠道、备注…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{ flex: 1.4 }}
          />
          <Select
            allowClear
            placeholder="渠道"
            style={{ width: 160 }}
            value={channel}
            options={channels}
            onChange={(value) => setChannel(value)}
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

      <Table<SyncRecord>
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
              description={hasFilter ? '没有符合条件的同步记录' : '暂无同步记录'}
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
