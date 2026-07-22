import { useState } from 'react';
import { ConfigProvider, Layout, Menu, theme } from 'antd';
import {
  BankOutlined,
  TransactionOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import 'dayjs/locale/zh-cn';
import dayjs from 'dayjs';
import DayEndBalancePage from './pages/DayEndBalancePage';
import FlowDetailsPage from './pages/FlowDetailsPage';
import { FLOW_PAGE_CONFIGS, PAGE_CONFIGS, type PageKey } from './mockData';
import './App.css';

dayjs.locale('zh-cn');

const { Header, Sider, Content } = Layout;

const MENU_ITEMS: MenuProps['items'] = [
  {
    key: 'company',
    icon: <BankOutlined />,
    label: '公司业务',
    children: [
      { key: 'receipt-balance', label: '收款日终余额' },
      { key: 'flow-details', label: '流水明细' },
    ],
  },
  {
    key: 'advance',
    icon: <WalletOutlined />,
    label: '垫资业务',
    children: [
      { key: 'advance-balance', label: '垫资日终余额' },
      { key: 'advance-flow', label: '垫资交易明细' },
    ],
  },
];

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [activePage, setActivePage] = useState<PageKey>('advance-flow');
  const [menuOpenKeys, setMenuOpenKeys] = useState<string[]>(['company', 'advance']);

  const isBalancePage = activePage === 'receipt-balance' || activePage === 'advance-balance';
  const isFlowPage = activePage === 'flow-details' || activePage === 'advance-flow';
  const balanceConfig = isBalancePage ? PAGE_CONFIGS[activePage] : null;
  const flowConfig = isFlowPage ? FLOW_PAGE_CONFIGS[activePage] : null;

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
          <div className="logo">
            <TransactionOutlined style={{ marginRight: 8 }} />
            FUND
          </div>
          <div className="header-title">资金管理系统</div>
          <div className="header-build">本地演示</div>
        </Header>

        <Layout>
          <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={220}
            className="app-sider"
            theme="light"
          >
            <Menu
              mode="inline"
              selectedKeys={[activePage]}
              openKeys={collapsed ? [] : menuOpenKeys}
              onOpenChange={setMenuOpenKeys}
              items={MENU_ITEMS}
              onClick={({ key }) => {
                if (
                  key === 'receipt-balance' ||
                  key === 'advance-balance' ||
                  key === 'flow-details' ||
                  key === 'advance-flow'
                ) {
                  setActivePage(key);
                }
              }}
            />
          </Sider>

          <Content className="app-content">
            {flowConfig ? (
              <FlowDetailsPage key={flowConfig.key} config={flowConfig} />
            ) : balanceConfig ? (
              <DayEndBalancePage key={balanceConfig.key} config={balanceConfig} />
            ) : null}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

export default App;
