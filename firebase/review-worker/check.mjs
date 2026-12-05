// Run against the local Firestore emulator with this repository's rules loaded.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase/app';
import { connectFirestoreEmulator, deleteDoc, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';
import { modelPreferencePath } from '../../assets/js/ai-review-models.js';
import { assessAnswer, exercise, processSubmission } from './reviewer.mjs';

const endpoint = process.env.FIRESTORE_EMULATOR_HOST;
assert.match(endpoint || '', /^127\.0\.0\.1:\d+$/);
const projectId = 'demo-ai-review', [host,port] = endpoint.split(':');
const base = 'http://' + endpoint + '/v1/projects/' + projectId + '/databases/(default)/documents/';
setLogLevel('silent');
const apps = [], prefix = randomUUID().slice(0,8);
async function person(role, blocked = false) {
  const uid = prefix + '-' + role + apps.length;
  const app = initializeApp({projectId,apiKey:'test'},uid);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db,host,Number(port),{mockUserToken:{sub:uid}});
  const response = await fetch(base + 'users/' + uid,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
    body:JSON.stringify({fields:{role:{stringValue:role},blocked:{booleanValue:blocked}}})});
  assert.equal(response.status,200);
  return {uid,db};
}
const put = (u,path,data) => setDoc(doc(u.db,path),data);
const read = async (u,path) => (await getDocFromServer(doc(u.db,path))).data();
const denied = promise => assert.rejects(promise, e => e.code === 'permission-denied');
const config = enabled => ({enabled,perStudent:1,perDay:5,changedAt:serverTimestamp()});
const grant = enabled => ({enabled,changedAt:serverTimestamp()});
function submit(user, answer, group='3-graphs', number=7) {
  return put(user,'aiReviewJobs/' + user.uid,{ id:randomUUID(),group,number,language:'he',answer,state:'pending',createdAt:serverTimestamp() });
}
try {
  const admin = await person('admin'), teacher = await person('teacher'), alice = await person('student'), bob = await person('student'), blocked = await person('student',true);
  const cfg = 'config/aiReview', ga = 'aiReviewGrants/' + alice.uid, job = 'aiReviewJobs/' + alice.uid;
  await deleteDoc(doc(admin.db,modelPreferencePath));
  await denied(put(teacher,modelPreferencePath,{model:'gpt-6.2-astra'}));
  await denied(put(alice,modelPreferencePath,{model:'gpt-6.2-astra'}));
  await put(admin,cfg,config(false)); await put(admin,ga,grant(true));
  await denied(put(teacher,cfg,config(true))); await denied(put(alice,ga,grant(true)));
  await denied(put(teacher,ga,grant(true))); await denied(submit(alice,'test'));
  await put(admin,cfg,config(true)); await put(admin,'config/aiReviewWorker',{seenAt:serverTimestamp()});
  await put(admin,'aiReviewGrants/' + blocked.uid,grant(true));
  await denied(submit(blocked,'blocked')); await denied(submit(bob,'no grant'));
  await submit(alice,'אפשר לבחור מסלול עוקף');
  await denied(submit(alice,'another')); await denied(read(bob,job)); await denied(read(teacher,job));
  await denied(updateDoc(doc(alice.db,job),{state:'done',verdict:'correct'}));
  await denied(put(alice,'aiReviewUsage/today',{used:0}));
  let calls = 0;
  async function model(j, rubric, modelId) {
    calls++; assert.ok(rubric.criteria); assert.equal(j.answer,'אפשר לבחור מסלול עוקף');
    assert.equal(modelId,'gpt-6.2-sol');
    return assessAnswer('fixture',j,rubric,modelId,async (url, opts) => {
      const payload = JSON.parse(opts.body);
      assert.equal(payload.store,false); assert.equal(payload.max_output_tokens,400);
      assert.equal(payload.model,'gpt-6.2-sol'); assert.equal(payload.reasoning.effort,'low');
      assert.ok(!opts.body.includes(alice.uid)); assert.ok(!opts.body.includes('fixture'));
      return Response.json({status:'completed', output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({verdict:'correct',feedback:'המסלול עשוי להיות ארוך יותר.'})}]}]});
    });
  }
  await Promise.all([1,2].map(() => processSubmission(admin.db,alice.uid,model)));
  assert.equal(calls,1); assert.equal((await read(alice,job)).verdict,'correct');
  assert.equal((await read(alice,job)).model,'gpt-6.2-sol');
  await denied(submit(alice,'אפשר לבחור מסלול עוקף'));
  await submit(alice,'תשובה נוספת'); await processSubmission(admin.db,alice.uid,model);
  assert.equal((await read(alice,job)).error,'limit'); assert.equal(calls,1);
  await submit(alice,'שאלה סגורה','3-linear',6); await processSubmission(admin.db,alice.uid,model);
  assert.equal((await read(alice,job)).error,'service'); assert.equal(calls,1);
  await submit(alice,'ביטול גישה'); await put(admin,ga,grant(false));
  await denied(read(alice,job)); await denied(submit(alice,'revoked'));
  await processSubmission(admin.db,alice.uid,model); assert.equal((await read(admin,job)).error,'access');
  await put(admin,ga,grant(true)); await submit(alice,'לפני כיבוי'); await put(admin,cfg,config(false));
  await denied(read(alice,job)); await processSubmission(admin.db,alice.uid,model);
  assert.equal((await read(admin,job)).error,'access'); assert.equal(calls,1);
  assert.equal(exercise({group:'3-linear',number:6,language:'he',answer:'x'}),null);
  await put(admin,cfg,config(true)); await put(admin,'aiReviewGrants/' + bob.uid,grant(true));
  const bobJob = 'aiReviewJobs/' + bob.uid;
  await denied(put(bob,bobJob,{id:randomUUID(),group:'3-graphs',number:7,language:'he',answer:'x',state:'pending',createdAt:serverTimestamp(),model:'gpt-6.2-astra'}));
  await put(admin,modelPreferencePath,{model:'unknown'}); await submit(bob,'bad setting');
  await processSubmission(admin.db,bob.uid,()=>assert.fail('Invalid model dispatched'));
  assert.equal((await read(admin,bobJob)).error,'service');
  await put(admin,modelPreferencePath,{model:'gpt-6-luna'}); await submit(bob,'different route');
  await processSubmission(admin.db,bob.uid,async (j,rubric,id) => {
    assert.equal(id,'gpt-6-luna');
    await put(admin,modelPreferencePath,{model:'gpt-6.2-astra'});
    return {verdict:'partial',feedback:'fixture'};
  });
  assert.equal((await read(admin,bobJob)).model,'gpt-6-luna');
  assert.equal((await read(admin,bobJob)).state,'done');
  await deleteDoc(doc(admin.db,modelPreferencePath));
  console.log('Admin, teacher, student, blocked account, isolation, revocation, global switch, quota, curriculum and concurrent dispatch passed.');
} finally { await Promise.all(apps.map(deleteApp)); }
