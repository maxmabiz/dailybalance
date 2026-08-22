import { useState } from 'react';
import { ConfigProvider, Layout, Menu, theme } from 'antd';
import { BankOutlined, TransactionOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import 'dayjs/locale/zh-cn';
import dayjs from 'dayjs';
import AccountBalancePage from './pages/AccountBalancePage';
import DayEndBalancePage from './pages/DayEndBalancePage';
import { ACCOUNT_BALANCE_PAGE_CONFIG, PAGE_CONFIGS, type PageKey } from './mockData';
import { APP_VERSION } from './constants';
import './App.css';

dayjs.locale('zh-cn');

const { Header, Sider, Content } = Layout;

const MENU_ITEMS: MenuProps['items'] = [
  {
    key: 'company',
    icon: <BankOutlined />,
    label: '公司业务',
    children: [
      { key: 'receipt-account-balance', label: '收款账户余额' },
      { key: 'receipt-balance', label: '收款日终余额' },
    ],
  },
];

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [activePage, setActivePage] = useState<PageKey>('receipt-account-balance');
  const [menuOpenKeys, setMenuOpenKeys] = useState<string[]>(['company']);
  const balanceConfig = activePage === 'receipt-balance' ? PAGE_CONFIGS['receipt-balance'] : null;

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
          <div className="header-build">v{APP_VERSION}</div>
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
                if (key === 'receipt-account-balance' || key === 'receipt-balance') {
                  setActivePage(key);
                }
              }}
            />
          </Sider>

          <Content className="app-content">
            {activePage === 'receipt-account-balance' ? (
              <AccountBalancePage config={ACCOUNT_BALANCE_PAGE_CONFIG} />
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
