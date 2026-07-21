# 收款日终余额 - 重新计算功能演示

FUND 系统「收款日终余额」页面演示，基于 React + TypeScript + Ant Design，支持重新计算日终余额完整交互。

## 在线访问

GitHub Pages：

https://maxmabiz.github.io/dailybalance/

## 本地启动

```bash
npm install
npm run dev
```

浏览器打开终端提示的本地地址（默认 `http://127.0.0.1:5173`）。

## 功能入口

页面右上角操作区：

- **最近计算**（描边）→ 居中弹窗，支持筛选最近计算记录
- **重新计算**（主按钮）→ 弹窗填写范围 → 二次确认 → 异步提交
- **导出数据** → 保持现有（演示提示）

## 技术栈

- Vite + React 19 + TypeScript
- Ant Design 6 + dayjs
