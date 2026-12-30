// The preview never contacts Firebase. Only the configured hosted copy loads the SDK.
if(firebaseConfig && location.protocol!=='file:'){
 const pending=read('outbox'), base='https://www.gstatic.com/firebasejs/13.5.1/';
 let auth,api,db,fire,stop,ready=false,user=null,busy=false,connected=false;
 const status=(label,text)=>{$('#sync').textContent=label;account=text;showAccount()};
 const controls=()=>'<br>'+btn("logoutTrip()","Disconnect this phone");
 function state(){
  let n=Object.keys(pending).length;
  status(n?'Waiting · '+n:connected&&navigator.onLine?'Shared':'Offline', (n?n+' changes waiting to sync. Keep or reopen this page online.':connected&&navigator.onLine?'Connected to shared progress.':'Offline copy. Changes will sync after reconnecting.')+controls())
 }
 sharing=(id,value)=>{pending[id]=value;put('outbox',pending);if(user)state();flush()};
 async function flush(){
  if(!ready||busy||!navigator.onLine)return;busy=true;
  try{
   while(ready&&Object.keys(pending).length){
    const [id,stateValue]=Object.entries(pending)[0];
    await fire.setDoc(fire.doc(db,'eastbound27',id),{state:stateValue});
    if(pending[id]===stateValue)delete pending[id];put('outbox',pending);state()
   }
  }catch{status('Sync paused','Changes saved here. Check permissions and reconnect.'+controls())}finally{busy=false}
 }
 window.loginTrip=async()=>{try{await api.signInWithPopup(auth,new api.GoogleAuthProvider())}catch{status('Not connected','Sign-in did not finish. Open in your regular browser and allow popups.<br>'+btn('loginTrip()','Sign in with Google'))}};
 window.logoutTrip=async()=>{if(Object.keys(pending).length&&!confirm('Disconnect with unsent changes? This phone keeps them until the next sign-in.'))return;stop?.();ready=false;await api.signOut(auth)};
 async function start(){
  status('Connecting','Connecting to shared progress…');
  try{
   const [core,A,F]=await Promise.all(['app','auth','firestore'].map(x=>import(base+'firebase-'+x+'.js')));
   const instance=core.getApps()[0]||core.initializeApp(firebaseConfig);
   api=A;fire=F;auth=A.getAuth(instance);db=F.getFirestore(instance);
   A.onAuthStateChanged(auth,u=>{
    stop?.();user=u;ready=false;connected=false;
    if(!u){status('Sign in','Progress stays on this phone until you sign in. Changes made here while disconnected will then be shared.<br>'+btn('loginTrip()','Sign in with Google','primary'));return}
    state();
    stop=F.onSnapshot(F.collection(db,'eastbound27'),{includeMetadataChanges:true},snap=>{
     connected=!snap.metadata.fromCache;
     if(connected)ready=true;
     for(let item of snap.docs){let id=item.id;if(Object.hasOwn(stops,id)&&!Object.hasOwn(pending,id))progress[id]=item.data().state}
     put('marks',progress);refresh(true);state();flush()
    },()=>{ready=false;status('Access needed','Access not granted. Complete the two-person allowlist in Firebase. Your sign-in UID is '+u.uid+controls())})
   })
  }catch{status('Local only','Shared service unavailable. Saved changes will wait here.<br>'+btn('location.reload()','Retry'))}
 }
 addEventListener('online',()=>{if(!auth)start();else if(user){state();flush()}});
 addEventListener('offline',()=>{connected=false;if(user)state()});start()
}
