// Uses a temporary isolated database.
require('./config/env');
const mongoose = require('mongoose');
const User = require('./models/User');
const {randomUUID} = require('node:crypto');
const assert = require('node:assert/strict');
const express = require('express');
let url;

async function request(path, status, body, token) {
  const response = await fetch(url + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer ' + token} : {}) },
    body: body && JSON.stringify(body)
  });
  assert.equal(response.status, status, path + ' expected ' + status + ' received ' + response.status);
  return response.json();
}

async function run() {
  const dbName = 'test_'+randomUUID().replaceAll('-','');
  process.env.JWT_SECRET = randomUUID();
  await mongoose.connect(process.env.MONGODB_URI,{dbName});
  let server;
  try {
    assert.equal(mongoose.connection.name,dbName);
    await User.init();
    const app = express();
    app.use(express.json());
    app.use('/auth',require('./routes/auth'));
    app.use('/tournaments',require('./routes/tournaments'));
    server = app.listen(0,'127.0.0.1');
    await require('node:events').once(server,'listening');
    url = 'http://127.0.0.1:'+server.address().port;
    await request('/auth/me', 401);
    await request('/auth/login/unknown', 400, {});
    for (const role of ['organizer','participant']) {
      const other = role === 'organizer' ? 'participant' : 'organizer';
      const email = randomUUID() + '@example.invalid';
      const password = randomUUID() + ' X ';
      const form = {name: 'Champo integration test', email, password, role};
      const path = '/auth/login/' + role;
      try {
        const signup = '/auth/signup';
        await request(signup, 400, {...form, email: 'invalid'});
        const created = await request(signup, 200, form);
        assert.equal(created.user.role, role);
        await request('/auth/signup', 409, {...form, email: email.toUpperCase(), role: other});
        await request(path, 401, {email,password:password.trim()});
        await request('/auth/login/' + other, 403, {email,password,role});
        const login = await request(path, 200, {email: ' '+email.toUpperCase()+' ',password});
        assert.deepEqual(login.user, created.user);
        assert.deepEqual(await request('/auth/me', 200, null, login.token), created.user);
        if (role === 'participant') await request('/tournaments', 403, {}, login.token);
        else await request('/tournaments/000000000000000000000000/register', 403, {}, login.token);
        console.log(role, 'passed signup, duplicate, password, role, login, session and authorization tests');
      } finally {
        const result = await User.deleteOne({email, name:form.name, role});
        console.log(role, 'temporary users removed:', result.deletedCount);
      }
    }
  } finally {
    server?.close();
    try {
      if(mongoose.connection.name===dbName) await mongoose.connection.dropDatabase();
    } finally { await mongoose.disconnect(); }
  }
}
run().catch(err=>{console.error(err.message);process.exitCode=1});
