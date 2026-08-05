import { useEffect, useMemo } from 'react';
import {
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Typography,
} from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import type { Account, Platform } from '../types';
import type { RecalcFormValues } from '../types';

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Text } = Typography;

interface RecalculateModalProps {
  open: boolean;
  submitting?: boolean;
  platforms: Platform[];
  accounts: Account[];
  flowLabel?: string;
  /** 为 true 时「重新计算日期」仅可选单日 */
  singleDate?: boolean;
  onCancel: () => void;
  onSubmit: (values: RecalcFormValues) => void;
}

interface FormFields {
  dateRange: [Dayjs, Dayjs];
  date: Dayjs;
  platform: string;
  accounts: string[];
  currencies: string[];
  reason?: string;
}

export default function RecalculateModal({
  open,
  submitting,
  platforms,
  accounts: accountList,
  flowLabel = '收款流水',
  singleDate = false,
  onCancel,
  onSubmit,
}: RecalculateModalProps) {
  const [form] = Form.useForm<FormFields>();
  const platform = Form.useWatch('platform', form);
  const accounts = Form.useWatch('accounts', form) ?? [];

  const accountOptions = useMemo(
    () =>
      accountList
        .filter((a) => a.platform === platform)
        .map((a) => ({
          value: a.value,
          label: a.label,
        })),
    [platform, accountList],
  );

  const currencyOptions = useMemo(() => {
    const selected = accountList.filter((a) => accounts.includes(a.value));
    const set = new Set<string>();
    selected.forEach((a) => a.currencies.forEach((c) => set.add(c)));
    return Array.from(set).map((c) => ({ value: c, label: c }));
  }, [accounts, accountList]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [open, form]);

  const handlePlatformChange = () => {
    form.setFieldsValue({ accounts: [], currencies: [] });
  };

  const handleAccountsChange = (nextAccounts: string[]) => {
    const selected = accountList.filter((a) => nextAccounts.includes(a.value));
    const allowed = new Set<string>();
    selected.forEach((a) => a.currencies.forEach((c) => allowed.add(c)));
    const currentCurrencies: string[] = form.getFieldValue('currencies') ?? [];
    form.setFieldsValue({
      currencies: currentCurrencies.filter((c) => allowed.has(c)),
    });
  };

  const disabledDate = (current: Dayjs) => {
    if (!current) return false;
    return current.isAfter(dayjs().endOf('day'));
  };

  const handleOk = async () => {
    const values = await form.validateFields();

    let dateRange: [string, string];
    if (singleDate) {
      const day = values.date.format('YYYY-MM-DD');
      dateRange = [day, day];
    } else {
      const [start, end] = values.dateRange;
      const days = end.diff(start, 'day') + 1;
      if (days > 31) {
        form.setFields([
          {
            name: 'dateRange',
            errors: ['单次最多重新计算31天，请缩小日期范围'],
          },
        ]);
        return;
      }
      dateRange = [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')];
    }

    onSubmit({
      dateRange,
      platform: values.platform,
      accounts: values.accounts,
      currencies: values.currencies,
      reason: values.reason?.trim() || undefined,
    });
  };

  return (
    <Modal
      title="重新计算日终余额"
      open={open}
      onCancel={onCancel}
      onOk={handleOk}
      okText="确认重新计算"
      cancelText="取消"
      confirmLoading={submitting}
      width={600}
      destroyOnHidden
      mask={{ closable: false }}
    >
      <Form form={form} layout="vertical" requiredMark="optional" style={{ marginTop: 16 }}>
        {singleDate ? (
          <Form.Item
            label="重新计算日期"
            name="date"
            rules={[{ required: true, message: '请选择重新计算日期' }]}
            extra="每次只能选择一天，且不能大于今天"
          >
            <DatePicker style={{ width: '100%' }} disabledDate={disabledDate} format="YYYY-MM-DD" />
          </Form.Item>
        ) : (
          <Form.Item
            label="重新计算日期"
            name="dateRange"
            rules={[{ required: true, message: '请选择重新计算日期' }]}
            extra="选择需要重新计算的日终日期，结束日期不能大于今天，单次最多31天"
          >
            <RangePicker style={{ width: '100%' }} disabledDate={disabledDate} format="YYYY-MM-DD" />
          </Form.Item>
        )}

        <Form.Item
          label="支付平台"
          name="platform"
          rules={[{ required: true, message: '请选择支付平台' }]}
        >
          <Select
            placeholder="请选择支付平台"
            options={platforms}
            onChange={handlePlatformChange}
            allowClear
          />
        </Form.Item>

        <Form.Item label="账户" name="accounts" rules={[{ required: true, message: '请选择账户' }]}>
          <Select
            mode="multiple"
            placeholder={platform ? '请选择账户' : '请先选择支付平台'}
            options={accountOptions}
            disabled={!platform}
            showSearch
            optionFilterProp="label"
            onChange={handleAccountsChange}
            maxTagCount="responsive"
          />
        </Form.Item>

        <Form.Item
          label="币种"
          name="currencies"
          rules={[{ required: true, message: '请选择币种' }]}
        >
          <Select
            mode="multiple"
            placeholder={accounts.length ? '请选择币种' : '请先选择账户'}
            options={currencyOptions}
            disabled={!accounts.length}
            maxTagCount="responsive"
          />
        </Form.Item>

        <Form.Item label="重新计算原因" name="reason">
          <TextArea
            rows={3}
            maxLength={200}
            showCount
            placeholder="请输入重新计算原因（例如历史流水补录、流水修正等）。"
          />
        </Form.Item>
      </Form>

      <Space orientation="vertical" size={0} style={{ marginTop: -8 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          系统将按「账户 × 币种 × 日期」维度逐日重算，不修改原始{flowLabel}。
        </Text>
      </Space>
    </Modal>
  );
}
