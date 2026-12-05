import { stdin, stdout } from 'node:process';
import { Writable } from 'node:stream';
import { createInterface } from 'node:readline/promises';
import { createHash, pbkdf2Sync } from 'node:crypto';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, inMemoryPersistence, setPersistence } from 'firebase/auth';
import { collection, doc, getDocFromServer, getFirestore, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../../assets/js/firebase-config.js';
import { assessAnswer, processSubmission } from './reviewer.mjs';
import { defaultModelId, findReviewModel, modelPreferencePath } from '../../assets/js/ai-review-models.js';

async function ask(label, secret = false) {
  stdout.write(label);
  const silent = new Writable({write(_chunk,_encoding,done) { done(); }});
  const rl = createInterface({ input:stdin, output:secret ? silent : stdout, terminal:!!stdin.isTTY, historySize:0 });
  try { return await rl.question(''); }
  finally { rl.close(); if (secret) stdout.write('\n'); }
}

async function signIn(auth, db, login, password) {
  const name = login.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
  if (name.includes('@')) return signInWithEmailAndPassword(auth,name,password);
  const hash = createHash('sha256').update('leangame-username:' + name).digest('hex').slice(0,40);
  const alias = /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(name) && name.length <= 64 && !name.startsWith('u-') ? name : 'u-' + hash;
  try { return await signInWithEmailAndPassword(auth,alias + '@leangame.example',password); }
  catch (e) {
    if (!['auth/invalid-credential','auth/user-not-found','auth/wrong-password'].includes(e.code)) throw e;
    const key = pbkdf2Sync(name + '\0' + password,'leangame-login-v1',120000,32,'sha256').toString('hex');
    const row = (await getDocFromServer(doc(db,'logins',key))).data();
    if (!row?.email) throw e;
    return signInWithEmailAndPassword(auth,row.email,password);
  }
}

async function main() {
  const app = initializeApp(FIREBASE_CONFIG), db = getFirestore(app), auth = getAuth(app);
  await setPersistence(auth,inMemoryPersistence);
  const login = await ask('LEANgame admin username or email: ');
  await signIn(auth,db,login,await ask('LEANgame admin password (hidden): ',true));
  const user = (await getDocFromServer(doc(db,'users',auth.currentUser.uid))).data();
  const owner = (await getDocFromServer(doc(db,'config','owner'))).data();
  if (!user || user.blocked || (user.role !== 'admin' && owner?.uid !== auth.currentUser.uid)) throw Error('Admin access required');
  const key = process.env.OPENAI_API_KEY?.trim() || (await ask('OpenAI project API key (hidden): ',true)).trim();
  const preference = await getDocFromServer(doc(db,modelPreferencePath));
  const model = findReviewModel(preference.exists() ? preference.data().model : defaultModelId);
  if (!model) throw Error('Unknown review model');
  const ready = await fetch('https://api.openai.com/v1/models/' + model.id, {
    headers:{Authorization:'Bearer ' + key}, signal:AbortSignal.timeout(15000),
  });
  if (!ready.ok) throw Error('OpenAI key/model check returned HTTP ' + ready.status);
  const pulse = () => setDoc(doc(db,'config','aiReviewWorker'),{seenAt:serverTimestamp()});
  await pulse();
  const timer = setInterval(() => pulse().catch(() => console.error('Firebase heartbeat failed.')),60000);
  console.log('Review computer connected. Current model: ' + model.label + '. Change the model in site administration. Ctrl+C stops this worker.');
  const pending = new Set();
  let running = false;
  async function drain() {
    if (running) return;
    running = true;
    try {
      for (const uid of pending) {
        pending.delete(uid);
        try { await processSubmission(db,uid,(job,rubric,modelId) => assessAnswer(key,job,rubric,modelId)); }
        catch { console.error('Could not process a Firebase submission. Retrying the queue.'); setTimeout(() => { pending.add(uid); void drain(); },10000).unref(); }
      }
    } finally { running = false; }
  }
  onSnapshot(query(collection(db,'aiReviewJobs'),where('state','==','pending')), snapshot => {
    for (const row of snapshot.docs) pending.add(row.id);
    void drain();
  }, () => { clearInterval(timer); console.error('Firebase stopped the review queue. Verify admin access and the published rules.'); process.exit(1); });
}
main().catch(error => {
  console.error('Worker could not start:', error.code || (error.message.includes('HTTP') ? error.message : 'Check admin sign-in, the API key and the pilot rules.'));
  process.exit(1);
});
