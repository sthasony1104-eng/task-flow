import { useEffect, useMemo, useState } from 'react';
import { api, setToken } from './api';
import { Check, Circle, ClipboardList, Plus, Search, LogOut, Trash2, Pencil, X, CalendarDays, Sparkles } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('taskflow_user') || 'null'));
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ name: '', email: '', password: '' });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });
  const [editing, setEditing] = useState(null);

  const notify = msg => { setNotice(msg); window.setTimeout(() => setNotice(''), 3600); };
  const logout = () => { setToken(''); sessionStorage.removeItem('taskflow_user'); setUser(null); setTasks([]); };
  useEffect(() => { if (user) { setLoading(true); api('/tasks').then(setTasks).catch(e => notify(e.message)).finally(() => setLoading(false)); } }, [user]);
  const visible = useMemo(() => tasks.filter(t => (filter === 'All' || (filter === 'Completed' ? t.isCompleted : !t.isCompleted)) && `${t.title} ${t.description}`.toLowerCase().includes(query.toLowerCase())), [tasks, filter, query]);
  const completed = tasks.filter(t => t.isCompleted).length;

  async function authenticate(e) {
    e.preventDefault(); setBusy(true);
    try {
      const data = await api(`/auth/${authMode}`, { method: 'POST', body: JSON.stringify(auth) });
      setToken(data.token); sessionStorage.setItem('taskflow_user', JSON.stringify(data.user)); setUser(data.user);
      notify(authMode === 'login' ? 'Welcome back!' : 'Your account is ready.');
    } catch (e) { notify(e.message); } finally { setBusy(false); }
  }
  async function saveTask(e) {
    e.preventDefault(); if (!form.title.trim()) return notify('Please enter a task title.');
    setBusy(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editing) { const updated = await api(`/tasks/${editing}`, { method: 'PATCH', body: JSON.stringify(payload) }); setTasks(ts => ts.map(t => t._id === editing ? updated : t)); }
      else { const created = await api('/tasks', { method: 'POST', body: JSON.stringify(payload) }); setTasks(ts => [created, ...ts]); }
      setForm({ title: '', description: '', dueDate: '' }); setEditing(null); notify(editing ? 'Task updated.' : 'Task added.');
    } catch (e) { notify(e.message); } finally { setBusy(false); }
  }
  async function toggle(task) {
    try { const updated = await api(`/tasks/${task._id}`, { method: 'PATCH', body: JSON.stringify({ isCompleted: !task.isCompleted }) }); setTasks(ts => ts.map(t => t._id === task._id ? updated : t)); }
    catch (e) { notify(e.message); }
  }
  async function remove(task) {
    try { await api(`/tasks/${task._id}`, { method: 'DELETE' }); setTasks(ts => ts.filter(t => t._id !== task._id)); notify('Task deleted.'); }
    catch (e) { notify(e.message); }
  }
  function edit(task) { setEditing(task._id); setForm({ title: task.title, description: task.description || '', dueDate: task.dueDate ? task.dueDate.slice(0,10) : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  if (!user) return <main className="auth-shell"><div className="auth-card"><div className="brand-mark"><ClipboardList size={24}/></div><p className="eyebrow">YOUR SPACE TO GET THINGS DONE</p><h1>Make room for<br/><span>what matters.</span></h1><p className="muted">A calmer way to plan, focus, and finish your work.</p><form onSubmit={authenticate}>{authMode === 'signup' && <label>Full name<input required value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required minLength="8" type="password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="At least 8 characters"/></label><button className="primary full" disabled={busy}>{busy?'Please wait…':authMode==='login'?'Sign in':'Create account'}</button></form><p className="switch">{authMode==='login'?'New to TaskFlow?':'Already have an account?'} <button onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}>{authMode==='login'?'Create an account':'Sign in'}</button></p><p className="tiny">Secure JWT-powered workspace</p></div></main>;

  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark"><ClipboardList size={21}/></div><span>taskflow<span className="dot">.</span></span></div><div className="side-label">WORKSPACE</div><button className={`side-link ${filter==='All'?'active':''}`} onClick={()=>setFilter('All')}><ClipboardList size={18}/> All tasks <b>{tasks.length}</b></button><button className={`side-link ${filter==='Active'?'active':''}`} onClick={()=>setFilter('Active')}><Circle size={18}/> In progress</button><button className={`side-link ${filter==='Completed'?'active':''}`} onClick={()=>setFilter('Completed')}><Check size={18}/> Completed</button><div className="sidebar-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="profile"><strong>{user.name}</strong><small>{user.email}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></aside>
  <main className="main"><header className="topbar"><div><span className="eyebrow">TUESDAY, DECEMBER 22</span><h2>Good to see you, {user.name?.split(' ')[0]} <span>✦</span></h2></div><button className="user-pill" onClick={logout}><span className="avatar small">{user.name?.[0]?.toUpperCase()}</span> Sign out <LogOut size={15}/></button></header>
  <section className="welcome"><div><div className="welcome-tag"><Sparkles size={14}/> YOUR DAILY OVERVIEW</div><h1>Small steps.<br/><em>Big progress.</em></h1><p>Keep your focus on the next right thing.</p></div><div className="progress-card"><div className="progress-head"><span>YOUR PROGRESS</span><strong>{tasks.length ? Math.round(completed/tasks.length*100) : 0}%</strong></div><div className="progress-track"><i style={{width:`${tasks.length?completed/tasks.length*100:0}%`}}/></div><div className="progress-foot"><span>{completed} completed</span><span>{tasks.length-completed} remaining</span></div></div></section>
  <section className="content-grid"><div className="left-col"><div className="section-head"><div><span className="eyebrow">PLAN IT OUT</span><h3>{editing?'Edit task':'Add a task'}</h3></div>{editing&&<button className="text-btn" onClick={()=>{setEditing(null);setForm({title:'',description:'',dueDate:''})}}>Cancel edit</button>}</div><form className="task-form" onSubmit={saveTask}><input className="title-input" placeholder="What needs to get done?" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} maxLength="100" required/><textarea placeholder="Add a few details (optional)" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><div className="form-bottom"><label className="date-label"><CalendarDays size={16}/><input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label><button className="primary" disabled={busy}>{editing?<Check size={16}/>:<Plus size={17}/>} {busy?'Saving…':editing?'Save changes':'Add task'}</button></div></form></div>
  <div className="tasks-area"><div className="section-head"><div><span className="eyebrow">YOUR WORK, IN ONE PLACE</span><h3>{filter==='All'?'Your tasks':filter==='Active'?'In progress':'Completed'} <span className="count">{visible.length}</span></h3></div><div className="search"><Search size={16}/><input placeholder="Search tasks" value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="filter-row">{['All','Active','Completed'].map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  {loading?<div className="skeletons"><div/><div/><div/></div>:visible.length===0?<div className="empty"><div className="empty-icon"><ClipboardList size={25}/></div><h4>Nothing on your list yet</h4><p>Add a task above and make today count.</p></div>:<div className="task-list">{visible.map(task=><article className={`task-card ${task.isCompleted?'done':''}`} key={task._id}><button className="check-btn" onClick={()=>toggle(task)} title="Toggle completion">{task.isCompleted?<Check size={17}/>:<Circle size={19}/>}</button><div className="task-copy"><h4>{task.title}</h4>{task.description&&<p>{task.description}</p>}<small>{task.dueDate?`Due ${new Date(task.dueDate).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}`:'No due date'}</small></div><div className="task-actions"><button className="icon-btn" onClick={()=>edit(task)} title="Edit"><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>remove(task)} title="Delete"><Trash2 size={16}/></button></div></article>)}</div>}</div></section><footer>Made for meaningful progress <span>✦</span></footer></main>{notice&&<div className="toast"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}</div>;
}
