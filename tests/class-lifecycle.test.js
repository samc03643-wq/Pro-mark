'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

test('class deletion is replaced by transactional closure and reopen routes',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','backend','routes','people.js'),'utf8');
 assert.match(source,/async function closeClassSafely/);
 assert.match(source,/FOR UPDATE/);
 assert.match(source,/action:'MOVEMENT_REQUIRED'/);
 assert.match(source,/router\.delete\(.*\/close/s);
 assert.match(source,/router\.post\(.*\/close/s);
 assert.match(source,/router\.patch\(.*\/status/s);
 assert.doesNotMatch(source,/DELETE FROM classes WHERE id=/);
});

test('class lifecycle migration adds audit fields and lifecycle events',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','database','tracked','002_class_lifecycle_protection.sql'),'utf8');
 assert.match(source,/ADD COLUMN IF NOT EXISTS closed_at/);
 assert.match(source,/ADD COLUMN IF NOT EXISTS reopened_at/);
 assert.match(source,/CREATE TABLE IF NOT EXISTS class_lifecycle_events/);
 assert.match(source,/CHECK\(action IN \('CLOSED','REOPENED'\)\)/);
});

test('dashboard labels the destructive control as close or archive',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','public','js','dashboard','16-dashboard.js'),'utf8');
 assert.match(source,/Close \/ Archive/);
 assert.match(source,/\/close/);
 assert.match(source,/A closure reason is required/);
});

test('dashboard class removal submits the required archive reason',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','public','js','dashboard','02-dashboard.js'),'utf8');
 assert.match(source,/Enter a reason for closing\/archiving this class/);
 assert.match(source,/method:'DELETE',body:\{reason\}/);
});

test('class create and edit reject case-insensitive duplicate identities',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','backend','routes','people.js'),'utf8');
 assert.match(source,/async function classIdentityExists/);
 assert.match(source,/lower\(btrim\(name\)\)=lower\(btrim\(\$2\)\)/);
 assert.match(source,/lower\(btrim\(COALESCE\(stream,''\)\)\)=lower\(btrim\(COALESCE\(\$3,''\)\)\)/);
 assert.equal((source.match(/classIdentityExists\(sid,name,stream/g)||[]).length,2);
 assert.match(source,/classIdentityExists\(sid,name,stream,classId\)/);
});

test('promotion validates open source and destination classes under row locks',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','backend','routes','people.js'),'utf8');
 assert.match(source,/srcClass\.is_active===false/);
 assert.match(source,/dstClass\.is_active===false/);
 assert.match(source,/FOR UPDATE OF e/);
 assert.match(source,/classes\/closed/);
});

test('learner admission rejects closed destination classes',()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','backend','routes','people.js'),'utf8');
 assert.match(source,/Cannot enroll a learner in a closed class/);
});
