export function helpCopy(locale: string) {
  return locale === 'zh-cn'
    ? {
        intro: '按步骤完成设置，遇到问题也可以直接搜索。教程图片均为脱敏演示。',
        categories: {
          all: '全部主题',
          start: '开始使用',
          trading: '交易策略',
          alerts: '行情与提醒',
          notifications: '通知渠道',
          account: '账户安全',
          support: '问题排查',
        } as Record<string, string>,
        category: '教程分类',
        guide: '图文教程',
        fallback: '此语言的完整教程暂未提供，以下显示英文版。',
        legacy: '图文教程暂时无法加载，以下是旧版简短帮助。',
        retry: '重新加载图文教程',
        empty: '没有匹配的教程，请换个关键词或分类。',
        back: '返回帮助中心',
        unavailable: '教程暂时无法加载，请重试。',
        demo: '截图使用演示数据，仅说明操作，不是实时行情或投资建议。',
      }
    : {
        intro: 'Follow practical setup guides or search for a problem. Images use redacted demonstration data.',
        categories: {
          all: 'All topics',
          start: 'Getting started',
          trading: 'Trading strategies',
          alerts: 'Markets & alerts',
          notifications: 'Notifications',
          account: 'Account security',
          support: 'Troubleshooting',
        } as Record<string, string>,
        category: 'Guide category',
        guide: 'Illustrated guide',
        fallback: 'Complete guides are not yet available in this language. Showing English.',
        legacy: 'Illustrated guides are unavailable. Showing legacy short help.',
        retry: 'Reload illustrated guides',
        empty: 'No matching guides. Try another keyword or category.',
        back: 'Back to Help Center',
        unavailable: 'This guide could not be loaded. Please retry.',
        demo: 'Screenshots use demonstration data, not live quotes or investment advice.',
      };
}
