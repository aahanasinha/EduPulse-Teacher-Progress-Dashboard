import React, {useMemo,useState,useEffect,useRef,useCallback} from 'react';
import { Activity, LayoutDashboard, Users, BookOpen, Download, ChevronDown, ArrowUpRight, AlertTriangle, Search, X, Menu, CheckCircle2, CircleHelp, GraduationCap, ChartNoAxesCombined, Filter, Database, ChevronRight, CalendarDays, Info, Target } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LineChart, Line } from 'recharts';
import records from './data/learning-records.json';
import {filterRecords,summarize,round,pct,recordsToCSV,SUPPORT_THRESHOLD} from './analytics.js';

const allTopics=[...new Set(records.map(r=>r.topic))];
const fmt=v=>v===null?'—':Math.round(v)+'%';
const colors=['#7866d7','#4e9f86','#d28c45'];
function download(rows,name='edupulse-records.csv'){
  const url=URL.createObjectURL(new Blob([recordsToCSV(rows)],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function Select({label,value,onChange,options}){
  return <label className="select"><span>{label}</span><select aria-label={label||"Student status"} value={value} onChange={e=>onChange(e.target.value)}>{options.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select><ChevronDown size={15}/></label>;
}
function Metric({icon:Icon,label,value,sub,tone='purple'}){
  return <article className="metric panel"><div className={'metric-icon '+tone}><Icon size={19}/></div><p>{label}</p><strong>{value}</strong><small>{sub}</small></article>;
}
function SourceModal({source,onClose}){
  const closeRef=useRef(null);
  const dialogRef=useRef(null);
  useEffect(()=>{const prior=document.activeElement;closeRef.current?.focus();const listener=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'){const nodes=[...dialogRef.current.querySelectorAll('button:not([disabled]),a[href],input,select,[tabindex="0"]')];const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.addEventListener('keydown',listener);return()=>{document.removeEventListener('keydown',listener);prior?.focus();};},[onClose]);
  const graded=source.rows.filter(r=>pct(r)!==null);
  const avg=graded.length?graded.reduce((s,r)=>s+pct(r),0)/graded.length:null;
  const total=graded.reduce((s,r)=>s+pct(r),0);
  return <div className="modal-backdrop" onClick={onClose}><section role="dialog" aria-modal="true" aria-labelledby="source-title" ref={dialogRef} className="modal" onClick={e=>e.stopPropagation()}>
    <header className="modal-header"><div><div className="eyebrow"><Database size={14}/> SOURCE DATA</div><h2 id="source-title">{source.title}</h2><p>Original fictional worksheet records behind this result.</p></div><button className="icon-button" ref={closeRef} onClick={onClose} aria-label="Close source data"><X/></button></header>
    <div className="formula"><div><span>Average score</span><b>{fmt(avg)}</b></div><div><span>Graded records</span><b>{graded.length} / {source.rows.length}</b></div><div><span>Below {SUPPORT_THRESHOLD}%</span><b>{graded.filter(r=>pct(r)<SUPPORT_THRESHOLD).length}</b></div></div>
    <p className="calculation"><Info size={16}/> {graded.length?`Sum of individual percentages (${total.toFixed(1)}) ÷ ${graded.length} graded records = ${avg.toFixed(1)}%.`:'No submitted scores available.'} Missing submissions are excluded from the average.</p>
    <div className="table-scroll modal-table"><table><thead><tr><th>Student</th><th>Class</th><th>Week</th><th>Worksheet</th><th>Score</th><th>Status</th></tr></thead><tbody>{source.rows.map(r=><tr key={r.id}><td className="student-name">{r.student}</td><td>{r.classId}</td><td>{r.week}</td><td>{r.worksheet}</td><td>{r.score===null?'—':r.score+'/'+r.maxScore}</td><td><span className={'status '+(r.score===null?'neutral':pct(r)<60?'low':'good')}>{r.score===null?'Missing':pct(r)<60?'Below target':'Submitted'}</span></td></tr>)}</tbody></table></div>
    <footer className="modal-footer"><span>{source.rows.length} source records · synthetic data</span><button className="primary" onClick={()=>download(source.rows,'edupulse-source.csv')}><Download size={17}/> Export source CSV</button></footer>
  </section></div>;
}
export default function App(){
  const [classId,setClass]=useState('8-A'),[week,setWeek]=useState('All'),[topic,setTopic]=useState('All');
  const [query,setQuery]=useState(''),[status,setStatus]=useState('All'),[page,setPage]=useState('Overview'),[source,setSource]=useState(null),[mobile,setMobile]=useState(false);
  const closeSource=useCallback(()=>setSource(null),[]);
  const rows=useMemo(()=>filterRecords(records,{classId,week,topic}),[classId,week,topic]);
  const data=useMemo(()=>summarize(rows),[rows]);
  const students=data.students.filter(s=>s.name.toLowerCase().includes(query.trim().toLowerCase())&&(status==='All'||s.status===status));
  const weakest=data.weakest, gap=weakest&&weakest.average<SUPPORT_THRESHOLD;
  const openTopic=t=>setSource({title:t.topic+' · assessment evidence',rows:t.source});
  const reset=()=>{setClass('8-A');setWeek('All');setTopic('All');setQuery('');setStatus('All');};
  const nav=[['Overview',LayoutDashboard],['Students',Users],['Topics',BookOpen]];
  return <div className="app">
    {mobile&&<div className="mobile-overlay" onClick={()=>setMobile(false)}/>}
    <aside className={'sidebar '+(mobile?'open':'')}>
      <div className="brand"><div className="brand-icon"><Activity size={25}/></div><div>EduPulse<small>Teacher workspace</small></div></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav>{nav.map(([name,Icon])=><button key={name} className={page===name?'active':''} onClick={()=>{setPage(name);setMobile(false);}}><Icon size={19}/>{name}{page===name&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="demo-card"><div className="demo-icon"><GraduationCap size={20}/></div><b>Demo workspace</b><p>Explore fictional student learning records. No personal data is used.</p></div><div className="profile"><div className="avatar teacher">T</div><div><b>Teacher</b><small>Mathematics</small></div></div></div>
    </aside>
    <main>
      <header className="topbar"><div className="breadcrumb"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={()=>setMobile(true)}><Menu/></button>Workspace <ChevronRight size={15}/> <b>{page}</b></div><div className="top-right"><span className="data-tag"><span/> Sample data</span><button className="outline" onClick={()=>download(rows)}><Download size={17}/> <span>Export report</span></button></div></header>
      <div className="content">
        <section className="heading"><div><div className="eyebrow"><span className="tiny-dot"/> MATHEMATICS · GRADE 8</div><h1>{page==='Overview'?'Class progress':page==='Students'?'Student progress':'Topic performance'}</h1><p>{page==='Overview'?'Understand how your class is learning, and where to help next.':page==='Students'?'Find learners who may benefit from extra support.':'Explore learning outcomes and the evidence behind each topic.'}</p></div><span className="date"><CalendarDays size={16}/> 4-week assessment cycle</span></section>
        <section className="filters panel"><div className="filter-title"><Filter size={18}/> <b>Filters</b></div><Select label="Class" value={classId} onChange={setClass} options={ [['All','All classes'],['8-A','Class 8-A'],['8-B','Class 8-B']] }/><Select label="Period" value={week} onChange={setWeek} options={ [['All','All weeks'],...Array.from({length:4},(_,i)=>[String(i+1),'Week '+(i+1)])] }/><Select label="Topic" value={topic} onChange={setTopic} options={ [['All','All topics'],...allTopics.map(t=>[t,t])] }/><button className="text-button" onClick={reset}>Reset</button></section>
        <section className="metrics"><Metric icon={Users} label="Students" value={data.students.length} sub="In selected view"/><Metric icon={ChartNoAxesCombined} label="Average score" value={fmt(data.average)} sub={data.submitted+' submitted worksheets'} tone="green"/><Metric icon={Target} label="Completion" value={fmt(data.completion)} sub={data.submitted+' of '+data.total+' worksheets'} tone="blue"/><Metric icon={AlertTriangle} label="Needs support" value={data.needsSupport} sub="Student average below 60%" tone="amber"/></section>
        {page==='Overview'&&<>
          {weakest&&<section className={'insight '+(gap?'warning':'positive')}><div className="insight-icon">{gap?<AlertTriangle size={23}/>:<CheckCircle2 size={23}/>}</div><div className="insight-copy min-w-0"><span>{gap?'LEARNING GAP DETECTED':'CLASS INSIGHT'}</span><h2>{weakest.topic} {gap?'needs attention':'is the lowest-scoring topic'}</h2><p>Class average is <b>{fmt(weakest.average)}</b> across {weakest.graded} graded worksheets; {weakest.below} scored below 60%. {gap?'Consider a focused revision session and follow-up worksheet.':'Monitor this topic and reinforce concepts as needed.'}</p></div><button className="primary inspect-btn" onClick={()=>openTopic(weakest)}><Database size={17}/> Inspect source data <ArrowUpRight size={16}/></button></section>}
          <section className="charts"><article className="panel chart-panel"><div className="panel-head"><div><h2>Topic-wise performance</h2><p>Average submitted worksheet scores</p></div><span className="legend"><i/> Below target</span></div><div className="chart-wrap min-w-0"><ResponsiveContainer width="100%" height={245}><BarChart data={data.topics} layout="vertical" margin={{top:8,right:18,left:8,bottom:4}}><CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#e8eaf0"/><XAxis type="number" domain={[0,100]} tickFormatter={v=>v+'%'} tick={{fontSize:11,fill:'#778096'}} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="topic" width={101} tick={{fontSize:11,fill:'#475569'}} axisLine={false} tickLine={false}/><Tooltip formatter={v=>[fmt(v),'Average']} cursor={{fill:'#f2f1fa'}}/><Bar isAnimationActive={false} dataKey="average" radius={[0,5,5,0]} barSize={21} onClick={t=>t?.source&&openTopic(t)} cursor="pointer">{data.topics.map(t=><Cell key={t.topic} fill={t.average<60?'#e8a058':'#7969d8'}/>)}</Bar></BarChart></ResponsiveContainer></div><small className="chart-note">Click a bar to inspect its evidence.</small></article>
          <article className="panel chart-panel"><div className="panel-head"><div><h2>Learning trend</h2><p>Class average by assessment week</p></div><span className="legend trend"><i/> Average</span></div><div className="chart-wrap min-w-0"><ResponsiveContainer width="100%" height={245}><LineChart data={data.weeks} margin={{top:15,right:15,left:-12,bottom:6}}><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e8eaf0"/><XAxis dataKey="week" tick={{fontSize:11,fill:'#778096'}} axisLine={false} tickLine={false}/><YAxis domain={[0,100]} tickFormatter={v=>v+'%'} tick={{fontSize:11,fill:'#778096'}} axisLine={false} tickLine={false}/><Tooltip formatter={v=>[fmt(v),'Average']}/><Line isAnimationActive={false} type="monotone" dataKey="average" stroke="#7969d8" strokeWidth={3} dot={{r:5,fill:'#7969d8',stroke:'white',strokeWidth:2}} activeDot={{r:7}} connectNulls={false}/></LineChart></ResponsiveContainer></div><small className="chart-note">The chart follows your selected filters.</small></article></section>
        </>}
        {page==='Topics'&&<section className="panel table-panel"><div className="panel-head"><div><h2>Assessment by topic</h2><p>Inspect any topic to verify its calculation.</p></div></div><div className="table-scroll"><table><thead><tr><th>Topic</th><th>Average</th><th>Graded</th><th>Below 60%</th><th>Evidence</th></tr></thead><tbody>{data.topics.map(t=><tr key={t.topic}><td className="student-name">{t.topic}</td><td>{fmt(t.average)}</td><td>{t.graded}/{t.total}</td><td>{t.below}</td><td><button className="text-button" onClick={()=>openTopic(t)}>Inspect records <ArrowUpRight size={13}/></button></td></tr>)}</tbody></table></div></section>}
        {page!=='Topics'&&<section className="panel table-panel"><div className="panel-head table-head"><div><h2>Student performance</h2><p>Sorted by average score, lowest first</p></div><div className="table-filters"><label className="search"><Search size={16}/><input aria-label="Search students" placeholder="Search students..." value={query} onChange={e=>setQuery(e.target.value)}/></label><Select label="" value={status} onChange={setStatus} options={['All','Needs support','On track','Excelling','Not assessed'].map(s=>[s,s==='All'?'All statuses':s])}/></div></div><div className="table-scroll"><table><thead><tr><th>Student</th><th>Class</th><th>Average score</th><th>Completion</th><th>Status</th><th aria-label="Evidence">Evidence</th></tr></thead><tbody>{students.map((s,i)=><tr key={s.id}><td><div className="student-cell"><div className="avatar" style={{background:colors[i%3]+'20',color:colors[i%3]}}>{s.name.split(' ').map(n=>n[0]).join('')}</div><div><div className="student-name">{s.name}</div><small>{s.id}</small></div></div></td><td>{s.classId}</td><td><div className="score-cell"><div className="progress"><div style={{width:(s.average??0)+'%',background:s.average===null?'#cbd5e1':s.average<60?'#dfa15c':'#7969d8'}}/></div><b>{fmt(s.average)}</b></div></td><td>{s.completed}/{s.total}</td><td><span className={'status '+(s.status==='Needs support'?'low':s.status==='Excelling'?'good':'neutral')}>{s.status}</span></td><td><button className="text-button" onClick={()=>setSource({title:s.name+' · assessment evidence',rows:rows.filter(r=>r.studentId===s.id)})}>View <ArrowUpRight size={13}/></button></td></tr>)}</tbody></table>{!students.length&&<div className="empty">No students match the selected search and status.</div>}</div><div className="table-footer tabular-nums">Showing {students.length} of {data.students.length} students</div></section>}
        <footer className="footer"><span>EduPulse · Recruitment problem 027</span><span>All records are fictional · Averages exclude missing work</span></footer>
      </div>
    </main>
    {source&&<SourceModal source={source} onClose={closeSource}/>}
  </div>
}
