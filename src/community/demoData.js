export const roles = {
  member: { name: '林间鹿', label: '普通成员', tone: 'teal' },
  mentor: { name: '宗主', label: '通讯发布者', tone: 'pink' },
  dev: { name: '依门开发组', label: '开发发布者', tone: 'blue' },
};
export const types = {
  letter: { label: '依门通讯', tone: 'pink', role: 'mentor' },
  release: { label: '开发动态', tone: 'blue', role: 'dev' },
  question: { label: '跨校问答', tone: 'amber' },
  experience: { label: '经验分享', tone: 'teal' },
  resource: { label: '资源分享', tone: 'violet' },
};
export const circles = [
  { id: 'ai', name: 'AI 实践与项目共创', symbol: 'AI', tone: 'violet' },
  { id: 'research', name: '本科科研交流', symbol: '研', tone: 'teal' },
];
export const resources = [
  { id: 'ai-tools', name: 'AI 入门工具导航', kind: '工具合集', symbol: 'AI', tone: 'violet', body: '按文档整理、代码辅助与资料检索分类的入门工具合集。' },
  { id: 'papers', name: '本科科研资料索引', kind: '资料索引', symbol: '研', tone: 'teal', body: '包含文献检索、联系导师和科研入门的资源索引。' },
  { id: 'project', name: '跨校协作项目模板', kind: '项目模板', symbol: '协', tone: 'blue', body: '一页记录项目目标、成员分工、每周进展与成果复盘。' },
];
export const seedPosts = [
  { id: 'letter', type: 'letter', author: 'mentor', date: '11月28日', pinned: true, title: '依门通讯｜下一阶段的学习与共创计划', body: '接下来我们会从 AI 入门与项目共创开始。欢迎大家把有帮助的工具、练习和心得带到社区。不同学校的同学也可以一起组队，把想法做成作品。', resource: 'ai-tools' },
  { id: 'release', type: 'release', author: 'dev', date: '11月28日', title: '社区开发周报：第一版内部预览', body: '通讯、开发动态、跨校问答和经验分享已经放在同一个首页。欢迎试试发布、搜索和关联导航资源。', resource: 'project' },
  { id: 'question', type: 'question', author: 'member', date: '11月27日', title: '大二第一次接触科研，该从读论文还是找项目开始？', body: '对几个方向都好奇，想听听不同学校同学的起步经历。有没有适合两周内试一试的小任务？', circle: 'research', resource: 'papers', replies: [{ id: 'first-reply', author: 'alumni', body: '可以先找两篇入门综述，再和学长学姐聊一次具体项目。挑一个两周内能复现的小任务，做完记录自己对哪个环节最感兴趣。' }] },
  { id: 'experience', type: 'experience', author: 'alumni', date: '11月26日', title: '跨校项目第一次开会，我们用这张清单明确分工', body: '先各自写下本周能投入多少时间，再确定一个能展示的成果。用一页文档记录任务、负责人和截止日期。', circle: 'ai', resource: 'project' },
  { id: 'resource', type: 'resource', author: 'member', date: '11月25日', title: '整理了一份 AI 入门工具清单', body: '把工具按文档整理、代码辅助和资料检索分类，每条附上适用范围和入门材料。', circle: 'ai', resource: 'ai-tools' },
];
export function authorOf(id) {
  return roles[id] ?? { name: '阿禾', label: '共创成员', tone: 'violet' };
}
