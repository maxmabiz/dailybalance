import { useEffect } from 'react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { FLOW_CHANNELS } from '../mockData';
import type { FlowChannel, SyncFormValues } from '../types';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

interface SyncFlowModalProps {
  open: boolean;
  submitting?: boolean;
  channels?: FlowChannel[];
  onCancel: () => void;
  onSubmit: (values: SyncFormValues) => void;
}

interface FormFields {
  channel: string;
  dateRange: [Dayjs, Dayjs];
  remark?: string;
}

export default function SyncFlowModal({
  open,
  submitting,
  channels = FLOW_CHANNELS,
  onCancel,
  onSubmit,
}: SyncFlowModalProps) {
  const [form] = Form.useForm<FormFields>();

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [open, form]);

  const disabledDate = (current: Dayjs) => {
    if (!current) return false;
    return current.isAfter(dayjs().endOf('day'));
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    const [start, end] = values.dateRange;
    const days = end.diff(start, 'day') + 1;
    if (days > 31) {
      form.setFields([
        {
          name: 'dateRange',
          errors: ['单次最多同步31天，请缩小日期范围'],
        },
      ]);
      return;
    }

    onSubmit({
      channel: values.channel,
      dateRange: [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')],
      remark: values.remark?.trim() || undefined,
    });
  };

  return (
    <Modal
      title="流水同步"
      open={open}
      onCancel={onCancel}
      onOk={handleOk}
      okText="开始同步"
      cancelText="取消"
      confirmLoading={submitting}
      width={520}
      destroyOnHidden
      mask={{ closable: false }}
    >
      <Form form={form} layout="vertical" requiredMark="optional" style={{ marginTop: 16 }}>
        <Form.Item
          label="渠道"
          name="channel"
          rules={[{ required: true, message: '请选择渠道' }]}
        >
          <Select placeholder="请选择渠道" options={channels} allowClear />
        </Form.Item>

        <Form.Item
          label="同步日期"
          name="dateRange"
          rules={[{ required: true, message: '请选择同步日期' }]}
          extra="支持选择时间段，结束日期不能大于今天，单次最多31天"
        >
          <RangePicker style={{ width: '100%' }} disabledDate={disabledDate} format="YYYY-MM-DD" />
        </Form.Item>

        <Form.Item label="备注" name="remark">
          <TextArea
            rows={3}
            maxLength={200}
            showCount
            placeholder="请输入备注（例如网络异常补同步、历史流水遗漏等）"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
