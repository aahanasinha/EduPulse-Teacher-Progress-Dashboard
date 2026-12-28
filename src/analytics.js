// Pure, deterministic analytics: missing work affects completion but not graded averages.
export const SUPPORT_THRESHOLD = 60;
export const mean = values => values.length ? values.reduce((a,b)=>a+b,0)/values.length : null;
export const pct = row => row.score === null || row.status !== 'Submitted' || row.maxScore <= 0 ? null : 100*row.score/row.maxScore;
export const average = rows => mean(rows.map(pct).filter(v=>v!==null));
export const round = value => value === null ? '—' : Math.round(value);
export function filterRecords(records, {classId='All', week='All', topic='All'} = {}) {
  return records.filter(r => (classId==='All'||r.classId===classId) && (week==='All'||r.week===Number(week)) && (topic==='All'||r.topic===topic));
}
export function summarize(rows) {
  const groups = new Map();
  rows.forEach(r=>{ if(!groups.has(r.studentId)) groups.set(r.studentId,[]); groups.get(r.studentId).push(r); });
  const students = [...groups.values()].map(rs=>({
    id:rs[0].studentId,name:rs[0].student,classId:rs[0].classId,
    average:average(rs),completed:rs.filter(r=>r.status==='Submitted').length,total:rs.length,
    status:average(rs)===null?'Not assessed':average(rs)<SUPPORT_THRESHOLD?'Needs support':average(rs)>=80?'Excelling':'On track'
  })).sort((a,b)=>(a.average??-1)-(b.average??-1));
  const topics = [...new Set(rows.map(r=>r.topic))].map(topic=>{
    const source=rows.filter(r=>r.topic===topic), graded=source.filter(r=>pct(r)!==null);
    return {topic,average:average(source),graded:graded.length,total:source.length,below:graded.filter(r=>pct(r)<SUPPORT_THRESHOLD).length,source};
  }).sort((a,b)=>(a.average??Infinity)-(b.average??Infinity));
  const weeks = [...new Set(rows.map(r=>r.week))].sort((a,b)=>a-b).map(week=>({week:`Week ${week}`,average:average(rows.filter(r=>r.week===week))}));
  const submitted=rows.filter(r=>r.status==='Submitted').length;
  return {students,topics,weeks,average:average(rows),submitted,total:rows.length,completion:rows.length?100*submitted/rows.length:null,needsSupport:students.filter(s=>s.status==='Needs support').length,weakest:topics.find(t=>t.average!==null)??null};
}
export function recordsToCSV(rows) {
  const fields=['id','studentId','student','classId','week','topic','worksheet','score','maxScore','status'];
  const quote = v => '"' + String(v??'').replaceAll('"','""') + '"';
  return [fields.join(','), ...rows.map(r=>fields.map(f=>quote(r[f])).join(','))].join('\r\n');
}
