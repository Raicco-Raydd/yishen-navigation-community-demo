import React, { useEffect, useRef, useState } from 'react';
import { authorOf, circles, resources, roles, seedPosts, types } from '../community/demoData.js';
import '../styles/community-demo.css';

const views = [
  { id: 'all', label: '社区首页', tab: '全部', icon: '⌂' },
  { id: 'official', label: '官方发布', icon: '◎' },
  { id: 'question', label: '跨校问答', icon: '?' },
  { id: 'knowledge', label: '经验与资源', icon: '▤' },
];
const officialTypes = ['letter', 'release'];
const storageKey = 'ym-community-demo-v1';

function loadDemo() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data?.posts) && Array.isArray(data?.saved)) return data;
  } catch {
    // 浏览器禁用存储时仍可试用。
  }
  return { posts: seedPosts, saved: [] };
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

function Avatar({ id }) {
  const author = authorOf(id);
  return <span className="ym-co-avatar" data-tone={author.tone} aria-hidden="true">{author.name[0]}</span>;
}

function Dialog({ label, children, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return <dialog className="ym-co-dialog" aria-label={label} ref={dialog} onClose={onClose} onCancel={onClose}>
    <button className="ym-co-close" aria-label="关闭" onClick={onClose}>×</button>
    {children}
  </dialog>;
}

function Composer({ role, view, onPublish, onClose }) {
  const available = Object.entries(types).filter(([, type]) => !type.role || type.role === role);
  const initial = available.find(([, type]) => type.role === role)?.[0] ?? (view === 'knowledge' ? 'experience' : 'question');
  const selectedCircle = circles.find((circle) => circle.id === view);
  return <Dialog label="发布内容" onClose={onClose}>
    <h2>发布内容</h2><p className="ym-co-muted">当前身份 · {roles[role].name}</p>
    <form className="ym-co-form" onSubmit={(event) => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      const title = fields.title.trim();
      const body = fields.body.trim();
      if (!title || !body || !available.some(([id]) => id === fields.type)) return;
      const date = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(new Date());
      onPublish({ ...fields, title, body, date, id: newId(), author: role });
    }}>
      <label>内容类型<select name="type" defaultValue={initial}>{available.map(([id, type]) => <option value={id} key={id}>{type.label}</option>)}</select></label>
      <label>标题<input name="title" required maxLength={90} pattern={'.*\\S.*'} /></label>
      <label>正文<textarea name="body" required rows={5} maxLength={4000} /></label>
      <div className="ym-co-form-row">
        <label>发布位置<select name="circle" defaultValue={selectedCircle?.id ?? ''}><option value="">全体社区</option>{circles.map((circle) => <option value={circle.id} key={circle.id}>{circle.name}</option>)}</select></label>
        <label>关联导航资源<select name="resource"><option value="">未关联</option>{resources.map((resource) => <option value={resource.id} key={resource.id}>{resource.name}</option>)}</select></label>
      </div>
      <button type="submit" className="ym-co-primary">发布</button>
    </form>
  </Dialog>;
}

function PostMeta({ post }) {
  return <div className="ym-co-meta"><Avatar id={post.author} /><strong>{authorOf(post.author).name}</strong><span>{post.date}</span></div>;
}

function ResourceLink({ id, onResource }) {
  const item = resources.find((resource) => resource.id === id);
  return item && <button className="ym-co-resource-link" onClick={() => onResource(id)}>关联资源 · {item.name}</button>;
}

function PostCard({ post, saved, onOpen, onBookmark, onResource }) {
  const type = types[post.type];
  const circle = circles.find((item) => item.id === post.circle);
  return <article className={`ym-co-post${post.pinned ? ' ym-co-pinned' : ''}`}>
    <div className="ym-co-badges"><span className="ym-co-badge" data-tone={type.tone}>{type.label}</span>
      {post.pinned && <span>置顶</span>}{post.accepted && <span className="ym-co-badge" data-tone="teal">已采纳</span>}{circle && <span>{circle.name}</span>}
    </div>
    <h3><button onClick={onOpen}>{post.title}</button></h3>
    <p className="ym-co-excerpt">{post.body}</p>
    <ResourceLink id={post.resource} onResource={onResource} />
    <div className="ym-co-post-end"><PostMeta post={post} /><div className="ym-co-post-actions">
      <button onClick={onOpen}>{post.replies?.length ?? 0} {post.type === 'question' ? '回答' : '回复'}</button>
      <button aria-pressed={saved} onClick={onBookmark}>{saved ? '已收藏' : '收藏'}</button>
    </div></div>
  </article>;
}

export function CommunityDemoPage({ standalone = false }) {
  const [data, setData] = useState(loadDemo);
  const [role, setRole] = useState('member');
  const [view, setView] = useState('all');
  const [query, setQuery] = useState('');
  const [unanswered, setUnanswered] = useState(false);
  const [active, setActive] = useState(null);
  const [notice, setNotice] = useState('');
  const circle = circles.find((item) => item.id === view);
  const thread = active?.kind === 'post' ? data.posts.find((post) => post.id === active.id) : null;
  const resource = active?.kind === 'resource' ? resources.find((item) => item.id === active.id) : null;

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* 保留页面内状态 */ }
  }, [data]);

  function selectView(id) {
    setView(id);
    setQuery('');
    setNotice('');
    setUnanswered(false);
  }
  function openPost(id) { setActive({ kind: 'post', id }); }
  function openResource(id) { setActive({ kind: 'resource', id }); }
  function close() { setActive(null); }
  function updatePost(id, update) {
    setData((current) => ({ ...current, posts: current.posts.map((post) => post.id === id ? update(post) : post) }));
  }
  function bookmark(id) {
    setData((current) => ({
      ...current,
      saved: current.saved.includes(id) ? current.saved.filter((item) => item !== id) : [...current.saved, id],
    }));
  }

  const keyword = query.trim().toLowerCase();
  const shown = data.posts.filter((post) => {
    if (view === 'official' && !officialTypes.includes(post.type)) return false;
    if (view === 'question' && (post.type !== 'question' || (unanswered && post.replies?.length))) return false;
    if (view === 'knowledge' && !['experience', 'resource'].includes(post.type)) return false;
    if (view === 'saved' && !data.saved.includes(post.id)) return false;
    if (circle && post.circle !== circle.id) return false;
    const related = resources.find((item) => item.id === post.resource);
    return [post.title, post.body, authorOf(post.author).name, types[post.type].label, related?.name]
      .join(' ').toLowerCase().includes(keyword);
  }).sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return <div className={`ym-co${standalone ? ' ym-co-standalone' : ''}`}>
    {standalone && <header className="ym-co-top"><div><span className="ym-co-logo">依</span><strong>依门导航</strong><span className="ym-co-top-label">社区预览</span></div>
      <a href="https://yishennav.raicco.com/" target="_blank" rel="noreferrer">原导航站</a></header>}
    <div className="ym-co-layout">
      <aside className="ym-co-left" aria-label="社区入口">
        <nav className="ym-co-panel ym-co-nav">
          <h2>依门社区</h2>
          {[...views, { id: 'saved', label: '我的收藏', icon: '☆' }].map((item) => <button key={item.id} aria-current={view === item.id ? 'page' : undefined} onClick={() => selectView(item.id)}><span className="ym-co-nav-icon" aria-hidden="true">{item.icon}</span>{item.label}</button>)}
        </nav>
        <nav className="ym-co-panel ym-co-nav">
          <h2>圈子</h2>
          {circles.map((item) => <button key={item.id} aria-current={view === item.id ? 'page' : undefined} onClick={() => selectView(item.id)}><span className="ym-co-icon" data-tone={item.tone}>{item.symbol}</span>{item.name}</button>)}
        </nav>
      </aside>

      <section className="ym-co-content" aria-label="社区内容">
        <header className="ym-co-hero">
          <div><span>{circle ? '依门社区 / 圈子' : '依门导航 / 社区'}</span>
            <h1>{circle?.name ?? (view === 'all' ? '跨校交流' : views.find((item) => item.id === view)?.label ?? '我的收藏')}</h1>
            <p>{circle ? '圈内讨论与共享资料' : '依门通讯、学习经验与项目协作'}</p>
          </div>
          <button className="ym-co-primary" onClick={() => setActive({ kind: 'compose' })}>＋ 发布内容</button>
        </header>
        <div className="ym-co-panel ym-co-tools">
          <div className="ym-co-tabs" aria-label="筛选帖子">{views.map((item) => <button key={item.id} aria-pressed={item.id === view} onClick={() => selectView(item.id)}>{item.tab ?? item.label}</button>)}</div>
          <input aria-label="搜索社区" placeholder="搜索社区" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {view === 'question' && <label className="ym-co-check"><input type="checkbox" checked={unanswered} onChange={(event) => setUnanswered(event.target.checked)} />只看待回答</label>}
        <div role="status" className="ym-co-notice">{notice}</div>
        {shown.length ? shown.map((post) =>
          <PostCard key={post.id} post={post} saved={data.saved.includes(post.id)} onOpen={() => openPost(post.id)} onBookmark={() => bookmark(post.id)} onResource={openResource} />
        ) : <div className="ym-co-panel ym-co-empty">{keyword ? '没有找到符合条件的帖子。' : '这里还没有内容。'}</div>}
      </section>

      <aside className="ym-co-right" aria-label="预览设置与导航资源">
        <section className="ym-co-panel ym-co-aside">
          <h2>演示身份</h2>
          <div className="ym-co-profile"><Avatar id={role} /><div><strong>{roles[role].name}</strong><small>{roles[role].label}</small></div></div>
          <label>切换身份<select value={role} onChange={(event) => setRole(event.target.value)}><option value="member">普通成员</option><option value="mentor">宗主</option><option value="dev">开发组</option></select></label>
          <p className="ym-co-note">演示内容保存在当前浏览器。</p>
        </section>
        <section className="ym-co-panel ym-co-aside ym-co-links">
          <h2>关联导航资源</h2>
          {resources.map((item) => <button key={item.id} onClick={() => openResource(item.id)}><span className="ym-co-icon" data-tone={item.tone}>{item.symbol}</span><span><strong>{item.name}</strong><small>{item.kind}</small></span></button>)}
        </section>
        <button className="ym-co-project ym-co-panel ym-co-aside" onClick={() => selectView('ai')}><span>项目共创</span><strong>AI 实践与项目共创</strong><small>查看圈内经验与项目资料</small></button>
      </aside>
    </div>
    {active?.kind === 'compose' && <Composer role={role} view={view} onClose={close} onPublish={(post) => {
      setData((current) => ({ ...current, posts: [post, ...current.posts] }));
      selectView(post.circle || (officialTypes.includes(post.type) ? 'official' : 'all'));
      setNotice('已发布到演示社区');
      close();
    }} />}
    {thread && <Dialog key={thread.id} label="帖子详情" onClose={close}>
      <span className="ym-co-badge" data-tone={types[thread.type].tone}>{types[thread.type].label}</span>
      <h2>{thread.title}</h2><PostMeta post={thread} /><p className="ym-co-thread">{thread.body}</p>
      <ResourceLink id={thread.resource} onResource={openResource} />
      <div className="ym-co-discuss"><h3>{thread.type === 'question' ? '回答' : '讨论'} · {thread.replies?.length ?? 0}</h3>
        <button className="ym-co-quiet" aria-pressed={data.saved.includes(thread.id)} onClick={() => bookmark(thread.id)}>{data.saved.includes(thread.id) ? '已收藏' : '收藏'}</button></div>
      {(thread.replies ?? []).map((reply) => <article className="ym-co-reply" key={reply.id}>
        <div className="ym-co-meta"><Avatar id={reply.author} /><strong>{authorOf(reply.author).name}</strong>{thread.accepted === reply.id && <span className="ym-co-badge" data-tone="teal">提问者已采纳</span>}</div>
        <p>{reply.body}</p>
        {thread.type === 'question' && thread.author === role && reply.author !== role && thread.accepted !== reply.id &&
          <button className="ym-co-quiet" onClick={() => updatePost(thread.id, (post) => ({ ...post, accepted: reply.id }))}>采纳回答</button>}
      </article>)}
      <form className="ym-co-form" onSubmit={(event) => {
        event.preventDefault();
        const body = new FormData(event.currentTarget).get('reply').trim();
        if (!body) return;
        updatePost(thread.id, (post) => ({ ...post, replies: [...(post.replies ?? []), { id: newId(), author: role, body }] }));
        event.currentTarget.reset();
      }}><label>{thread.type === 'question' ? '写下你的回答' : '参与讨论'}<textarea name="reply" required rows={3} maxLength={1200} /></label>
        <button className="ym-co-primary">发送{thread.type === 'question' ? '回答' : '回复'}</button></form>
    </Dialog>}
    {resource && <Dialog key={resource.id} label="导航资源详情" onClose={close}>
      <span className="ym-co-badge" data-tone={resource.tone}>{resource.kind}</span><h2>{resource.name}</h2><p className="ym-co-muted">{resource.body}</p>
      <div className="ym-co-discuss"><h3>相关帖子</h3></div>
      {data.posts.filter((post) => post.resource === resource.id).map((post) => <button className="ym-co-related" key={post.id} onClick={() => openPost(post.id)}>{post.title}</button>)}
    </Dialog>}
  </div>;
}
