import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterRecords,summarize,average,pct,recordsToCSV} from '../src/analytics.js';
const records=JSON.parse(readFileSync(new URL('../src/data/learning-records.json',import.meta.url),'utf8'));
const row=(score,studentId='S1',topic='Fractions',maxScore=100)=>({id:studentId,studentId,student:studentId,classId:'8-A',week:1,topic,worksheet:'W1',score,maxScore,status:score===null?'Missing':'Submitted'});
test('fictional dataset has unique records and valid scores',()=>{
  assert.equal(records.length,480); assert.equal(new Set(records.map(r=>r.id)).size,480);
  assert.equal(new Set(records.map(r=>r.studentId)).size,24);
  for(const r of records){assert.ok(r.score===null||r.score>=0&&r.score<=r.maxScore);assert.equal(r.score===null,r.status==='Missing');}
});
test('missing entries excluded, genuine zero included, different maximum scores normalized',()=>{
  assert.equal(average([row(0),row(40,'S2','Fractions',50),row(null)]),40);
  assert.equal(pct(row(25,'S2','Fractions',50)),50);
});
test('empty and entirely ungraded views avoid NaN',()=>{
  assert.equal(summarize([]).average,null);assert.equal(summarize([]).completion,null);
  const result=summarize([row(null)]);assert.equal(result.weakest,null);assert.equal(result.completion,0);assert.equal(result.students[0].status,'Not assessed');
});
test('class, period and topic filters combine',()=>{
  const rows=filterRecords(records,{classId:'8-A',week:'2',topic:'Fractions'});
  assert.equal(rows.length,12);assert.ok(rows.every(r=>r.classId==='8-A'&&r.week===2&&r.topic==='Fractions'));
});
test('weakest topic and supporting records are the same exact data used by metrics',()=>{
  const rows=filterRecords(records,{classId:'8-A'});const data=summarize(rows);
  assert.equal(data.students.length,12);assert.equal(data.weakest.topic,'Fractions');assert.ok(data.weakest.average<60);
  assert.equal(data.weakest.average,average(data.weakest.source));
  assert.equal(data.weakest.source.length,48);
  assert.equal(data.submitted,rows.filter(r=>r.score!==null).length);
});
test('risk threshold and completion calculated correctly',()=>{
  const result=summarize([row(59,'S1'),row(60,'S2'),row(80,'S3'),row(null,'S4')]);
  assert.equal(result.needsSupport,1);assert.equal(result.completion,75);
  assert.deepEqual(result.students.map(s=>s.status),['Not assessed','Needs support','On track','Excelling']);
});
test('CSV exports records with escaping and preserves missing score',()=>{
  const r={...row(null),student:'A "quote", name'};
  const csv=recordsToCSV([r]);assert.ok(csv.includes('"A ""quote"", name"'));assert.ok(csv.includes('"","100","Missing"'));assert.equal(csv.split('\r\n').length,2);
});
