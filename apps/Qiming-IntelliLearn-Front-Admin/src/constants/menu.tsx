import {
  BankOutlined,
  BookOutlined,
  CalendarOutlined,
  AppstoreOutlined,
  BarsOutlined,
  CreditCardOutlined,
  ShoppingOutlined,
  SettingOutlined,
  SearchOutlined,
  SafetyCertificateOutlined,
  SlidersOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  EditOutlined,
  AudioOutlined,
  TeamOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { ReactNode } from 'react';

export interface AppMenuItem {
  key: string;
  icon?: ReactNode;
  label: string;
  permissionCode?: string;
  children?: AppMenuItem[];
}

export const menuItems: AppMenuItem[] = [
  {
    key: '/teaching',
    icon: <BankOutlined />,
    label: '教学管理',
    permissionCode: 'menu:teaching',
    children: [
      {
        key: '/campuses',
        icon: <BankOutlined />,
        label: '校区管理',
        permissionCode: 'menu:teaching:campus'
      },
      {
        key: '/courses',
        icon: <BookOutlined />,
        label: '课程管理',
        permissionCode: 'menu:teaching:course'
      },
      {
        key: '/classes',
        icon: <TeamOutlined />,
        label: '班级管理',
        permissionCode: 'menu:teaching:class'
      },
      {
        key: '/schedules',
        icon: <CalendarOutlined />,
        label: '课表管理',
        permissionCode: 'menu:teaching:schedule'
      },
      {
        key: '/teacher-schedules',
        icon: <CalendarOutlined />,
        label: '老师课表',
        permissionCode: 'menu:teaching:teacher-schedule'
      },
      {
        key: '/duties',
        icon: <CalendarOutlined />,
        label: '值班管理',
        permissionCode: 'menu:teaching:duty'
      },
      {
        key: '/homeworks',
        icon: <CalendarOutlined />,
        label: '作业管理',
        permissionCode: 'menu:teaching:homework'
      }
    ]
  },
  {
    key: '/sales',
    icon: <ShoppingOutlined />,
    label: '销售管理',
    permissionCode: 'menu:sales',
    children: [
      {
        key: '/products',
        icon: <AppstoreOutlined />,
        label: '产品管理',
        permissionCode: 'menu:sales:product'
      },
      {
        key: '/orders',
        icon: <BarsOutlined />,
        label: '订单管理',
        permissionCode: 'menu:sales:order'
      },
      {
        key: '/payment-orders',
        icon: <CreditCardOutlined />,
        label: '支付订单查询',
        permissionCode: 'menu:sales:payment-order'
      }
    ]
  },
  {
    key: '/student-management',
    icon: <TeamOutlined />,
    label: '学员管理',
    permissionCode: 'menu:student',
    children: [
      {
        key: '/students',
        icon: <UserOutlined />,
        label: '学生管理',
        permissionCode: 'menu:student:manage'
      },
      {
        key: '/student-daily-moments',
        icon: <CalendarOutlined />,
        label: '生活剪影',
        permissionCode: 'menu:student:daily-moment'
      }
    ]
  },
  {
    key: '/system',
    icon: <SettingOutlined />,
    label: '系统配置',
    permissionCode: 'menu:system',
    children: [
      {
        key: '/users',
        icon: <UserOutlined />,
        label: '用户管理',
        permissionCode: 'menu:system:user'
      },
      {
        key: '/roles',
        icon: <TeamOutlined />,
        label: '角色管理',
        permissionCode: 'menu:system:role'
      },
      {
        key: '/permissions',
        icon: <SafetyCertificateOutlined />,
        label: '权限管理',
        permissionCode: 'menu:system:permission'
      },
      {
        key: '/student-permission-templates',
        icon: <SafetyCertificateOutlined />,
        label: '学员权限模板',
        permissionCode: 'menu:system:student-permission-template'
      },
      {
        key: '/configs',
        icon: <SlidersOutlined />,
        label: '系统参数',
        permissionCode: 'menu:system:config'
      },
      {
        key: '/knowledge-documents',
        icon: <DatabaseOutlined />,
        label: '知识库管理',
        permissionCode: 'menu:system:knowledge-document'
      },
      {
        key: '/log-analysis',
        icon: <SearchOutlined />,
        label: '日志分析',
        permissionCode: 'menu:system:log-analysis'
      },
      {
        key: '/data-analysis',
        icon: <BarChartOutlined />,
        label: '数据分析',
        permissionCode: 'menu:system:data-analysis'
      },
      {
        key: '/interview-reviews',
        icon: <AudioOutlined />,
        label: '面试复盘',
        permissionCode: 'menu:system:interview-review'
      },
      {
        key: '/interview-questions',
        icon: <BookOutlined />,
        label: '面试题库',
        permissionCode: 'menu:system:interview-review'
      },
      {
        key: '/media-agent',
        icon: <EditOutlined />,
        label: '自媒体创作',
        permissionCode: 'menu:system:media-agent'
      }
    ]
  }
];
