# GOOD-JIA · Editorial Portfolio

Node 22+。在项目根目录 npm ci，再 npm start 启动 Next 开发服务器。npm run build 完成类型检查与静态导出。将 out 的内容部署到支持目录索引的静态服务，使用域名根路径，错误页设为 404.html。发布前修改 profile.url 并重新构建 sitemap 和 OG。

- app/[[...path]]/page.tsx 根据 routes 静态生成页面。app/layout.tsx 管理字体与元数据。
- app/data.ts 管理 profile、履历、平台地址、六个 projects 和实验标题。双语字段采用 英文|中文。替换示例邮箱、状态、城市、时区、社交主页及 public/resume.pdf，更新 site.tsx 的示例提示。
- public/0.webp 到 5.webp 是正方形项目图，0.mp4、1.mp4 是静音预览。6.webp 到 8.webp 为示例照片。建议替换成有权使用的素材。
- 新增项目在 projects 数组末尾按原格式追加，提供同序号图片，核对 slug、年份与角色。sections 以 0 到 12 的索引控制章节顺序，删除索引即可隐藏。首页取前四项。项目原型与通用示例文案位于 app/site.tsx 的 Screen 和 ProjectDetailSection。接入 CMS 时在构建前将内容映射至同样的字段。
- app/note.mdx 与 zh.mdx 为双语笔记。app/style.css 定义主题、栅格、响应式和转场。中文使用本地思源黑体，未装时使用系统字体。
- Ctrl / Cmd + K 打开搜索。共享元素转场取决于浏览器是否支持跨文档 View Transition。不支持时使用普通页面导航。
