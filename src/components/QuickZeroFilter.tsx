import { Space, Tag } from 'antd';

export type ZeroFilter = 'all' | 'zero' | 'nonzero';

const ZERO_FILTER_OPTIONS: { value: ZeroFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'zero', label: '为0' },
  { value: 'nonzero', label: '非0' },
];

export function matchZeroFilter(value: number, filter: ZeroFilter) {
  if (filter === 'zero') return value === 0;
  if (filter === 'nonzero') return value !== 0;
  return true;
}

export function QuickZeroFilter({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ZeroFilter;
  onChange: (next: ZeroFilter) => void;
}) {
  return (
    <div className="quick-filter">
      <span className="quick-filter-label">{label}</span>
      <Space size={0} className="quick-filter-tags">
        {ZERO_FILTER_OPTIONS.map((opt) => (
          <Tag.CheckableTag
            key={opt.value}
            checked={value === opt.value}
            onChange={(checked) => {
              if (checked) onChange(opt.value);
            }}
          >
            {opt.label}
          </Tag.CheckableTag>
        ))}
      </Space>
    </div>
  );
}
