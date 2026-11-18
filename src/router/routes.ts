export const routes = [
  {
    path: '/',
    redirect: '/list',
    component: () => import('@/layout/index.vue'),
    children: [
      { path: 'help', component: () => import('@/views/help/index.vue'), meta: { title: 'content.help', border: true } },
      { path: 'help/docs/:id', component: () => import('@/views/help/details.vue'), meta: { title: 'content.help', border: true } },
      {
        path: 'articles',
        component: () => import('@/views/help/index.vue'),
        props: { kind: 'ARTICLE' },
        meta: { title: 'content.articles', border: true },
      },
      { path: 'articles/:slug', component: () => import('@/views/articles/details.vue'), meta: { title: 'content.article', border: true } },
      {
        path: 'alerts',
        component: () => import('@/views/alerts/index.vue'),
        meta: { title: 'tabbar.alerts', border: true, pageHeader: true },
      },
      { path: 'alerts/create', component: () => import('@/views/alerts/create.vue'), meta: { title: 'alerts.create', border: true } },
      { path: 'alerts/:id/edit', component: () => import('@/views/alerts/create.vue'), meta: { title: 'alerts.edit', border: true } },
      { path: 'alerts/events', component: () => import('@/views/alerts/events.vue'), meta: { title: 'alerts.inbox', border: true } },
      { path: 'alerts/logs', component: () => import('@/views/alerts/events.vue'), meta: { title: 'alerts.logs', border: true } },
      {
        path: 'alerts/subscriptions',
        component: () => import('@/views/alerts/subscriptions.vue'),
        meta: { title: 'subscriptions.title', border: true },
      },
      { path: 'alerts/webhooks', component: () => import('@/views/alerts/webhook.vue'), meta: { title: 'webhook.title', border: true } },
      { path: 'alerts/:id', component: () => import('@/views/alerts/details.vue'), meta: { title: 'tabbar.alerts', border: true } },
      {
        path: 'market',
        name: 'market',
        component: () => import('@/views/market/index.vue'),
        meta: { title: 'tabbar.market', border: true, pageHeader: true },
      },
      {
        path: 'market/indicators',
        component: () => import('@/views/market/indicators.vue'),
        meta: { title: 'indicators.fearGreed', border: true },
      },
      {
        path: 'market/:symbol',
        component: () => import('@/views/market/details.vue'),
        meta: { title: 'market.candles', border: true },
      },
      // {
      //   path: 'home',
      //   component: () => import('@/views/home/index.vue'),
      //   meta: {
      //     title: 'tabbar.home',
      //     keepAlive: true,
      //   },
      // },
      {
        path: 'fng/details/:id',
        component: () => import('@/views/fng/details.vue'),
        meta: { title: 'list.details', border: true },
      },
      {
        path: 'fng/create',
        component: () => import('@/views/fng/create.vue'),
        meta: { title: 'fng.title', border: true },
      },
      {
        path: 'presets',
        component: () => import('@/views/presets/index.vue'),
        meta: { title: 'presets.title', border: true },
      },
      {
        path: 'list',
        component: () => import('@/views/list/index.vue'),
        meta: {
          title: 'tabbar.list',
          keepAlive: true,
        },
      },
      {
        path: 'member',
        component: () => import('@/views/member/index.vue'),
        meta: {
          title: 'tabbar.member',
          keepAlive: true,
        },
      },
      {
        name: 'memberExchangeInfo',
        path: '/member/exchange',
        component: () => import('@/views/member/exchange/index.vue'),
        meta: {
          title: 'member.exchangeInfo',
          border: false,
        },
      },
      {
        name: 'memberExchangeDetails',
        path: '/member/exchange/details/:id',
        component: () => import('@/views/member/exchange/details.vue'),
        meta: {
          title: 'member.exchangeDetails',
          border: true,
        },
      },
      {
        name: 'memberExchangeCreate',
        path: '/member/exchange/create',
        component: () => import('@/views/member/exchange/create.vue'),
        meta: {
          title: 'member.exchangeCreate',
          border: true,
        },
      },
      {
        name: 'memberNoticeInfo',
        path: '/member/notice',
        component: () => import('@/views/member/notice/index.vue'),
        meta: {
          title: 'member.noticeInfo',
          border: false,
        },
      },
      {
        name: 'memberNotificationMethods',
        path: '/member/notification-methods',
        component: () => import('@/views/member/notification-methods/index.vue'),
        meta: {
          title: 'notificationMethods.title',
          border: true,
        },
      },
      {
        name: 'memberAbout',
        path: '/member/about',
        component: () => import('@/views/member/about/index.vue'),
        meta: {
          title: 'member.about',
          border: false,
        },
      },
      {
        path: '/member/preferences',
        component: () => import('@/views/member/preferences/index.vue'),
        meta: { title: 'preferences.title', border: true },
      },
      {
        path: '/member/profile',
        component: () => import('@/views/member/profile/index.vue'),
        meta: { title: 'profile.title', border: true },
      },
      {
        path: '/member/devices',
        component: () => import('@/views/member/devices/index.vue'),
        meta: { title: 'sessions.title', border: true },
      },
      {
        path: '/member/security',
        component: () => import('@/views/member/security/index.vue'),
        meta: { title: 'security.title', border: true },
      },
      {
        path: '/recover',
        component: () => import('@/views/member/security/index.vue'),
        props: { recovery: true },
        meta: { title: 'security.recovery', border: true },
      },
      {
        name: 'memberAccount',
        path: '/member/account',
        component: () => import('@/views/member/account/index.vue'),
        meta: {
          title: 'member.account',
          border: true,
        },
      },
      {
        name: 'listDetails',
        path: '/details',
        component: () => import('@/views/list/details/index.vue'),
        meta: {
          title: 'list.details',
          border: false,
        },
      },
      {
        name: 'create',
        path: '/create',
        component: () => import('@/views/list/strategy/index.vue'),
        meta: {
          title: 'list.create',
          border: false,
        },
      },
      {
        name: 'use',
        path: 'use',
        component: () => import('@/views/home/details.vue'),
        meta: {
          title: 'home.details',
          keepAlive: true,
        },
      },
      {
        name: 'privacy',
        path: '/privacy',
        component: () => import('@/views/privacy/index.vue'),
        meta: {
          title: 'privacy.title',
          border: true,
        },
      },
      {
        name: 'agreement',
        path: '/agreement',
        component: () => import('@/views/login/agreement.vue'),
        meta: {
          title: 'member.agreement',
          keepAlive: true,
          border: true,
        },
      },
      {
        name: 'login',
        path: '/login',
        component: () => import('@/views/login/index.vue'),
        meta: {
          title: 'member.login',
          keepAlive: true,
        },
      },
      {
        name: 'register',
        path: '/register',
        component: () => import('@/views/register/index.vue'),
        meta: {
          title: 'register.title',
          keepAlive: true,
        },
      },
    ],
  },
  // 匹配不到重定向会主页
  {
    // 找不到路由重定向到 404 页面
    path: '/:pathMatch(.*)',
    redirect: '/list',
  },
];

export default routes;
