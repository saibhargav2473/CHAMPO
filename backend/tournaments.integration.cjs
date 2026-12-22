// Run from backend with node tournaments.integration.cjs. Uses an isolated MongoDB database.
require('./config/env');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const Tournament = require('./models/Tournament');
const User = require('./models/User');

async function test(base) {
  async function call(actor, method, path, status = 200, body) {
    const response = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(actor && {Authorization: 'Bearer ' + actor.token})
      },
      body: body && JSON.stringify(body)
    });
    if (status !== null) assert.equal(response.status, status, method + ' ' + path);
    return status === null ? response.status : response.json();
  }

  async function account(name, role) {
    const email = name + '@example.invalid';
    const password = randomUUID();
    await call(null, 'POST', '/auth/signup', 200, {name, email, password, role});
    return call(null, 'POST', '/auth/login/' + role, 200, {email, password});
  }
  const a = await account('hostA', 'organizer');
  const b = await account('hostB', 'organizer');
  const p = await account('playerA', 'participant');
  const q = await account('playerB', 'participant');
  const root = '/tournaments';
  const events = [];
  for (const host of [a,b]) {
    for (const sport of ['Cricket','Football']) {
      const event = await call(host, 'POST', root, 200, {
        title: host.user.name + ' ' + sport, sport, location:'Delhi',
        date: new Date(Date.now() + 86400000)
      });
      assert.equal(event.organizer, host.user.id);
      events.push(event);
    }
    const mine = await call(host,'GET',root+'?organizerOnly=true&organizerId='+host.user.id);
    assert.equal(mine.length,2);
    assert.ok(mine.every(t=>t.organizer._id===host.user.id));
  }
  const allIds = events.map(t=>t._id).sort();
  async function checkDirectory() {
    for (const actor of [null,p,q,a,b]) {
      const list = await call(actor,'GET',root);
      assert.deepEqual(list.map(t=>t._id).sort(),allIds);
      assert.ok(list.every(t=>!('participants' in t)));
    }
  }
  await checkDirectory();
  console.log('PASS all four events visible to guests, both players and both hosts; two per owner dashboard');
  await call(null,'POST',root,401,{});
  await call(p,'POST',root,403,{});
  for (const event of events) {
    const path = root+'/'+event._id;
    const owner = event.organizer===a.user.id ? a : b;
    const other = owner===a ? b : a;
    await call(null,'POST',path+'/register',401);
    for (const host of [owner,other]) await call(host,'POST',path+'/register',403);
    for (const actor of [other,p,q,null]) {
      const denied = actor ? 403 : 401;
      await call(actor,'PUT',path,denied,{title:'Unauthorized'});
      await call(actor,'DELETE',path,denied);
      await call(actor,'GET',path+'/participants',denied);
    }
    const edited = await call(owner,'PUT',path,200,{description:'Updated'});
    assert.equal(edited.description,'Updated');
    await call(p,'POST',path+'/register');
    await call(p,'POST',path+'/register',400);
    await call(q,'POST',path+'/register');
    const roster = await call(owner,'GET',path+'/participants');
    assert.deepEqual(roster.map(r=>r.userId).sort(),[p.user.id,q.user.id].sort());
    const detail = await call(null,'GET',path);
    assert.equal(detail.participantCount,2);
    assert.ok(!('participants' in detail));
  }
  await checkDirectory();
  console.log('PASS organizer registration blocked on own and other events; guest blocked; both participants registered once per event; owner-only edit, roster and delete permissions');
  for (const event of events) {
    await call(event.organizer===a.user.id?a:b,'DELETE',root+'/'+event._id);
  }
  assert.equal((await call(null,'GET',root)).length,0);
  console.log('PASS both owners can delete their events');
  const race = await call(a,'POST',root,200,{title:'Simultaneous registration',sport:'Tennis',location:'Delhi',date:new Date(Date.now()+86400000)});
  const statuses = await Promise.all([1,2].map(()=>call(p,'POST',root+'/'+race._id+'/register',null)));
  assert.deepEqual(statuses.sort(),[200,400]);
  assert.equal((await call(a,'GET',root+'/'+race._id+'/participants')).length,1);
  console.log('PASS simultaneous registrations allowed only once');
}

async function run() {
  const dbName = 'test_' + randomUUID().replaceAll('-','');
  process.env.JWT_SECRET = randomUUID();
  await mongoose.connect(process.env.MONGODB_URI, {dbName});
  let server;
  try {
    assert.equal(mongoose.connection.name,dbName);
    await Promise.all([Tournament.init(), User.init()]);
    const app = express();
    app.use(express.json());
    app.use('/auth',require('./routes/auth'));
    app.use('/tournaments',require('./routes/tournaments'));
    server = app.listen(0,'127.0.0.1');
    await require('node:events').once(server,'listening');
    await test('http://127.0.0.1:'+server.address().port);
  } finally {
    server?.close();
    try {
      if (mongoose.connection.name === dbName) {
        await mongoose.connection.dropDatabase();
        console.log('Removed isolated test database');
      }
    } finally { await mongoose.disconnect(); }
  }
}
run().catch(err=>{console.error(err.message);process.exitCode=1});
