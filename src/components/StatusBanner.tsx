import { Alert, Button, Spin } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import type { CalcRecord } from '../types';

interface StatusBannerProps {
  activeTask: CalcRecord | null;
  onRefresh: () => void;
}

export default function StatusBanner({ activeTask, onRefresh }: StatusBannerProps) {
  if (!activeTask) return null;

  if (activeTask.status === 'processing') {
    return (
      <Alert
        className="status-banner"
        type="info"
        showIcon
        icon={<Spin size="small" />}
        message={
          <div className="status-banner-content">
            <span>正在重新计算日终余额……</span>
            <span className="status-banner-progress">{activeTask.resultText}</span>
          </div>
        }
      />
    );
  }

  if (activeTask.status === 'success' || activeTask.status === 'partial') {
    const count = activeTask.successCount ?? 0;
    return (
      <Alert
        className="status-banner"
        type="success"
        showIcon
        icon={<CheckCircleOutlined />}
        message={
          <div className="status-banner-content">
            <span>重新计算完成，成功更新{count}条记录。</span>
            <Button type="link" size="small" icon={<ReloadOutlined />} onClick={onRefresh}>
              刷新列表
            </Button>
          </div>
        }
      />
    );
  }

  if (activeTask.status === 'failed') {
    return (
      <Alert
        className="status-banner"
        type="error"
        showIcon
        icon={<CloseCircleOutlined />}
        message="重新计算失败，请查看最近计算记录。"
      />
    );
  }

  return null;
}
