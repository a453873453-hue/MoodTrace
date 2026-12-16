/**
 * 隐私政策与用户协议的占位文本。
 * 正式文本由法务提供后替换这里的内容，页面结构无需改动。
 */

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  version: string;
  updatedAt: string;
  notice: string;
  sections: LegalSection[];
}

const PLACEHOLDER_NOTICE = '占位文本：以下内容仅用于界面占位，正式文本上线前替换。';

export const PRIVACY_POLICY: LegalDocument = {
  title: '隐私政策',
  version: '占位版本 v0.1',
  updatedAt: '待定',
  notice: PLACEHOLDER_NOTICE,
  sections: [
    {
      heading: '一、我们收集的信息',
      paragraphs: [
        '【占位】此处将说明应用收集的信息范围，例如：情绪、睡眠、精力记录，用药提醒设置，昵称与邮箱。',
        '【占位】此处将说明信息的使用目的，例如：生成个人记录与统计，供用户本人查看。',
      ],
    },
    {
      heading: '二、信息的存储与保护',
      paragraphs: ['【占位】此处将说明数据的存储位置、访问权限与安全措施。'],
    },
    {
      heading: '三、信息的共享',
      paragraphs: ['【占位】此处将说明应用是否向第三方共享数据，以及在何种情况下披露。'],
    },
    {
      heading: '四、你的权利',
      paragraphs: ['【占位】此处将说明用户如何导出、修改、删除自己的数据。'],
    },
    {
      heading: '五、联系我们',
      paragraphs: ['【占位】此处将提供隐私相关的联系方式。'],
    },
  ],
};

export const USER_AGREEMENT: LegalDocument = {
  title: '用户协议',
  version: '占位版本 v0.1',
  updatedAt: '待定',
  notice: PLACEHOLDER_NOTICE,
  sections: [
    {
      heading: '一、服务内容',
      paragraphs: ['【占位】此处将说明应用提供的服务范围。'],
    },
    {
      heading: '二、使用规则',
      paragraphs: ['【占位】此处将说明用户使用应用时应遵守的规则。'],
    },
    {
      heading: '三、免责声明',
      paragraphs: [
        '【占位】本应用仅提供个人状态记录与数据整理功能，不提供医学诊断或治疗建议。',
        '【占位】此处将补充完整的免责声明。',
      ],
    },
    {
      heading: '四、协议变更',
      paragraphs: ['【占位】此处将说明协议更新与通知方式。'],
    },
  ],
};
