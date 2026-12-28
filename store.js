/* Sign-in and saved data, using Firebase. index.html calls these through window.claude. */
{
const C=window.FIREBASE_CONFIG||{},F=window.FB,main=document.querySelector('#main');
let ready,db,auth,me=null,verifying=false;const signedIn=new Promise(r=>ready=r);
const code=e=>Object.assign(new Error(e.message),{code:{'permission-denied':'invalid_argument','invalid-argument':'invalid_argument','resource-exhausted':'quota_exceeded'}[e.code]||'unavailable'});
const snap=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:s.metadata});
/* a write is kept on the phone straight away and sent when there is a connection, so don't wait long for the server */
const sent=p=>{p.catch(()=>{});return Promise.race([p,new Promise(r=>setTimeout(r,2500))]).catch(e=>{throw code(e)})};
const store={
  doc(p){const r=F.doc(db,p),w=d=>sent(F.setDoc(r,d,{merge:true}));return{get:()=>F.getDoc(r).then(snap,e=>{throw code(e)}),set:w,update:w,delete:()=>sent(F.deleteDoc(r))}},
  collection(c){return{onSnapshot:(f,bad)=>F.onSnapshot(F.collection(db,c),{includeMetadataChanges:true},s=>f({docs:s.docs.map(snap),metadata:s.metadata}),e=>{if(e.code==='permission-denied')notListed();else bad?.(code(e))})}}};
window.claude={use:async n=>{await signedIn;return n==='db'?store:n==='user'?{id:async()=>me.uid}:null},hot:{ready:f=>signedIn.then(()=>f({})),snapshot(){}}};
window.leave=()=>F.signOut(auth).then(()=>location.reload());
const page=h=>{document.querySelector('#nav').hidden=true;main.innerHTML=`<div style="max-width:420px;padding-bottom:30px">${h}</div>`};
const on=(id,ev,f)=>document.getElementById(id).addEventListener(ev,f);
function notListed(){page('<h2>This email isn\'t on the list</h2><p id="who"></p><p>Ask whoever set up the calendar to add it to the database rules, or sign in with a different account.</p><div class="row"><button class="go" id="out">Use a different account</button></div>');document.getElementById('who').textContent='You are signed in as '+(me?.email||'')+'.';on('out','click',window.leave)}
const SAY={'auth/invalid-credential':'That email and password don\'t match an account.','auth/wrong-password':'That email and password don\'t match an account.','auth/user-not-found':'That email and password don\'t match an account.','auth/email-already-in-use':'That email already has an account. Sign in instead.','auth/weak-password':'Use a password of at least 6 characters.','auth/password-does-not-meet-requirements':'Choose a longer or stronger password.','auth/invalid-email':'Check the email address.','auth/too-many-requests':'Too many tries. Wait a few minutes.','auth/network-request-failed':'No connection. Try again when you\'re online.','auth/popup-closed-by-user':'Sign-in was closed before it finished.','auth/popup-blocked':'The browser blocked the sign-in window. Allow pop-ups for this site and try again.','auth/unauthorized-domain':'This web address isn\'t in Firebase\'s authorised domains yet.','auth/operation-not-allowed':'This way of signing in isn\'t switched on in Firebase yet.'};
const say=(m,ok)=>{const e=document.getElementById('amsg');if(e){e.textContent=m;e.className=ok?'':'err'}};
const run=(f)=>f().catch(e=>say(SAY[e.code]||'That didn\'t work. Try again.'));
function signIn(make){
  page(`<h2>${make?'Create an account':'Sign in'}</h2><div class="row"><button class="alt" id="goog" type="button" style="width:100%">Continue with Google</button></div><p class="dim" style="text-align:center">or use any email address</p>
  <form id="auth"><label for="em">Email</label><input id="em" type="email" required autocomplete="email"><label for="pw">Password</label><input id="pw" type="password" required minlength="6" autocomplete="${make?'new-password':'current-password'}"><p id="amsg" role="alert"></p><div class="row"><button class="go">${make?'Create account':'Sign in'}</button><button type="button" class="alt" id="swap">${make?'I have an account':'Create an account'}</button></div>${make?'':'<button type="button" id="forgot" style="padding:0;text-decoration:underline">Forgotten password</button>'}</form>`);
  const v=i=>document.getElementById(i).value;
  on('goog','click',()=>run(()=>F.signInWithPopup(auth,new F.GoogleAuthProvider)));
  on('swap','click',()=>signIn(!make));
  on('auth','submit',e=>{e.preventDefault();run(async()=>{if(make){const r=await F.createUserWithEmailAndPassword(auth,v('em').trim(),v('pw'));await F.sendEmailVerification(r.user)}else await F.signInWithEmailAndPassword(auth,v('em').trim(),v('pw'))})});
  if(!make)on('forgot','click',()=>{const m=v('em').trim();if(!m)return say('Type your email above first.');run(async()=>{await F.sendPasswordResetEmail(auth,m);say('If that email has an account, a reset link is on its way.',true)})})}
function verify(){verifying=true;
  page('<h2>Check your email</h2><p id="who"></p><p id="amsg" role="alert"></p><div class="row"><button class="go" id="did">I\'ve opened the link</button><button class="alt" id="again">Send it again</button><button class="alt" id="out">Use a different account</button></div>');
  document.getElementById('who').textContent=`We sent a link to ${me.email}. Open it to confirm the address is yours, then come back here. Check spam too.`;
  const check=quiet=>run(async()=>{await me.reload();if(!auth.currentUser.emailVerified){if(!quiet)say('Not confirmed yet. Open the link in the email first.');return}await auth.currentUser.getIdToken(true);me=auth.currentUser;verifying=false;ready()});
  on('did','click',()=>check());on('again','click',()=>run(async()=>{await F.sendEmailVerification(me);say('Sent again.',true)}));on('out','click',window.leave);
  document.addEventListener('visibilitychange',()=>{if(verifying&&!document.hidden)check(true)})}
if(!C.apiKey)page('<h2>Nearly ready</h2><p>Paste your Firebase settings into config.js, then reload this page. The steps are in README.md.</p>');
else{const app=F.initializeApp(C);auth=F.getAuth(app);
  db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
  if(window.EMULATE){F.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  F.onAuthStateChanged(auth,u=>{me=u;if(!u)signIn();else if(!u.emailVerified)verify();else ready()})}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
