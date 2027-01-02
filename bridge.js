// Browser ABI only. Data conversion, array ownership and lifetime are kept
// here. There is deliberately no JavaScript implementation of the solver.
const blood=(()=>{
 try {
  const wasm=Uint8Array.from(atob('@@WASM@@'),c=>c.charCodeAt(0));
  const module=new WebAssembly.Module(wasm);
  const api=new WebAssembly.Instance(module,{}).exports;
  api.__wasm_call_ctors?.();
  const fields={"head":{"pos":0,"pm":1,"ur":2,"over":3,"tm":4,"elapsed":5,"signal":6,"stabSpace":7,"stabLift":8,"delta":9,"dir":10,"travel":11,"ready":12,"pipeDirection":13,"urDirection":14,"leak":15,"chargeReturn":16,"feed":17,"breath":18,"reverse":19,"rec":20,"stab":21},"lab":{"pair":22,"h":23,"step":24,"pilot":25,"rising":26,"lastVR":27,"prime":28,"vr":29,"request":30,"kdo":31,"tc":32,"isolated":33,"switch38":34,"relay":35,"command":36,"source":37,"ex":38,"zr":39,"applied":40,"scheduled":41,"hold":42,"autoI":43,"vrDir":44,"showReturn":45,"returnHint":46,"pause":47,"shot":48},"train":{"mode":49,"n":50,"vol":51,"maxStep":52,"ratio":53,"rate":54,"slope":55,"firstLimit":56,"limit":57,"phase":58,"hop":59,"untilHop":60,"charging":61,"braking":62,"lastZrIn":63,"lastTcIn":64,"lastTcOut":65},"internal":{"fault":66,"line":67,"edge":68,"split":69,"leftOut":70,"rightOut":71,"since":72,"burst":73,"head":74,"linked":75,"labTime":76,"leaking":77},"mechanism":{"hand":78,"move":79,"drop":80,"exhaust":81,"seep":82,"pending":83,"seat":84,"cup":85,"feed":86,"vent":87,"fromVR":88,"bypass":89,"port":90,"through":91,"draining":92,"toVR":93,"local":94},"channels":{"intake":95,"rise":96,"gr":97,"a2":98,"top":99,"run16":100,"direct":101,"fill":102,"pilot":103,"redOut":104,"sense":105,"reservoir":106,"bridge":107,"stab":108,"vent":109,"check":110,"main":111,"under":112,"seat":113,"discharge":114,"tap":115,"via8":116,"exit1":117,"exit2":118,"hard":119,"upVent":120,"extra":121,"leak":122},"joint":{"supply":123,"urIn":124,"urOut":125,"recharge":126,"reverse":127,"apply":128,"kmVent":129,"fill":130,"toTC":131,"backLoco":132,"toAt":133,"locAir":134,"store":135,"zrControl":136,"couple":137,"unCouple":138,"vrExhaust":139,"localAir":140,"toKdo":141,"fromKdo":142,"toWagon":143,"wagonfill":144,"wagon":145,"wagonTC":146,"wagonRelease":147,"carAt":148,"headForward":149,"headBack":150,"rearForward":151,"rearBack":152},"arrays":{"pipe":153,"spare":274,"flow":395,"cylinder":516,"reference":637,"localMin":758,"localBrake":879,"base":1000,"wave":1121,"emergency":1242,"initial":1363}}, size=1484;
  const counters=new Array(9).fill(0);
  const ptr=api.blood_alloc(size*8,16)>>>0;
  if(!ptr || ptr%8)throw Error('Blood ABI allocation failed');
  const arr=fields.arrays;
  const faults=['','g','stab','ur','piston','check','nipple','shuttle','seat','tc'];
  const sensors=['reference','localMin','localBrake'];
  let buf;
  function run(s,l,op,dt=0){
   if(!buf||buf.buffer!==api.memory.buffer)buf=new Float64Array(api.memory.buffer,ptr,size);
   const v=buf, b=s.train, line=s.fault?.line;
   const faultId=s.fault?faults.indexOf(s.fault.id):0;
   if(op<2&&(!Number.isFinite(dt)||dt>86400))throw RangeError('Некорректное время расчёта');
   const f={fault:faultId<0?10:faultId,line:+!!line,edge:line?.edge,split:+!!line?.split,
    leftOut:line?.leftOut,rightOut:line?.rightOut,since:line?.since,burst:+!!line?.initial,
    head:line?.head,linked:+!!b?.localMin,labTime:l?.elapsed,leaking:+!!l?.leak};
   v[0]=s.pos??0;
    v[1]=s.pm??0;
    v[2]=s.ur??0;
    v[3]=s.over??0;
    v[4]=s.tm??0;
    v[5]=s.elapsed??0;
    v[6]=s.signal??0;
    v[7]=s.stabSpace??0;
    v[8]=s.stabLift??0;
    v[9]=s.delta??0;
    v[10]=s.dir??0;
    v[11]=s.travel??0;
    v[12]=s.ready??0;
    v[13]=s.pipeDirection??0;
    v[14]=s.urDirection??0;
    v[15]=+!!s.leak;
    v[16]=+!!s.chargeReturn;
    v[17]=+!!s.feed;
    v[18]=+!!s.breath;
    v[19]=+!!s.reverse;
    v[20]=+!!s.rec;
    v[21]=+!!s.stab;
   v[66]=f.fault??0;
    v[67]=f.line??0;
    v[68]=f.edge??0;
    v[69]=f.split??0;
    v[70]=f.leftOut??0;
    v[71]=f.rightOut??0;
    v[72]=f.since??0;
    v[73]=f.burst??0;
    v[74]=f.head??0;
    v[75]=f.linked??0;
    v[76]=f.labTime??0;
    v[77]=f.leaking??0;
   if(l){v[22]=+!!l.pair;
    v[23]=l.h??0;
    v[24]=l.step??0;
    v[25]=l.pilot??0;
    v[26]=+!!l.rising;
    v[27]=l.lastVR??0;
    v[28]=l.prime??0;
    v[29]=l.vr??0;
    v[30]=l.request??0;
    v[31]=l.kdo??0;
    v[32]=l.tc??0;
    v[33]=+!!l.isolated;
    v[34]=l.switch38??0;
    v[35]=l.relay??0;
    v[36]=l.command??0;
    v[37]=l.source??0;
    v[38]=l.ex??0;
    v[39]=l.zr??0;
    v[40]=+!!l.applied;
    v[41]=l.scheduled??0;
    v[42]=l.hold??0;
    v[43]=+!!l.autoI;
    v[44]=l.vrDir??0;
    v[45]=+!!l.showReturn;
    v[46]=l.returnHint??0;
    v[47]=+!!l.pause;
    v[48]=+!!l.shot;}
   if(b){
    v[49]=b.mode??0;
    v[50]=b.n??0;
    v[51]=b.vol??0;
    v[52]=b.maxStep??0;
    v[53]=b.ratio??0;
    v[54]=b.rate??0;
    v[55]=b.slope??0;
    v[56]=b.firstLimit??0;
    v[57]=b.limit??0;
    v[58]=b.phase??0;
    v[59]=b.hop??0;
    v[60]=b.untilHop??0;
    v[61]=+!!b.charging;
    v[62]=+!!b.braking;
    v[63]=+!!b.lastZrIn;
    v[64]=+!!b.lastTcIn;
    v[65]=+!!b.lastTcOut;
    if(op<2||op===7)for(const key in arr){
     const x=key==='initial'?line?.initial:b[key];
     if(x){if(x.length!==b.n||x.length>120)throw RangeError(key);v.set(x,arr[key])}
    }
   }else v[fields.train.n]=0;
   if(l&&op===1)for(const k of sensors)v[arr[k]+120]=l.sensor[k][0];
   const status=api.brake_run(ptr,op,dt);
   if(status!==0)throw Error('Blood brake_run '+op+' / '+status);
   counters[op]++;
   if(op===5)return {intake:v[95],rise:v[96],gr:v[97],a2:v[98],top:v[99],run16:v[100],direct:v[101],fill:v[102],pilot:v[103],redOut:v[104],sense:v[105],reservoir:v[106],bridge:v[107],stab:v[108],vent:v[109],check:v[110],main:v[111],under:v[112],seat:v[113],discharge:v[114],tap:v[115],via8:v[116],exit1:v[117],exit2:v[118],hard:v[119],upVent:v[120],extra:v[121],leak:v[122]};
   if(op>=6){
    const m={hand:!!v[78],move:v[79],drop:v[80],exhaust:!!v[81],seep:!!v[82],pending:!!v[83],seat:v[84],cup:v[85],feed:!!v[86],vent:!!v[87],fromVR:!!v[88],bypass:!!v[89],port:!!v[90],through:!!v[91],draining:!!v[92],toVR:!!v[93],local:!!v[94]};
    if(op===6)return m;
    const flow={supply:!!v[123],urIn:!!v[124],urOut:!!v[125],recharge:!!v[126],reverse:!!v[127],apply:!!v[128],kmVent:!!v[129],fill:!!v[130],toTC:!!v[131],backLoco:!!v[132],toAt:!!v[133],locAir:!!v[134],store:!!v[135],zrControl:!!v[136],couple:!!v[137],unCouple:!!v[138],vrExhaust:!!v[139],localAir:!!v[140],toKdo:!!v[141],fromKdo:!!v[142],...(b?{toWagon:!!v[143],wagonfill:!!v[144],wagon:!!v[145],wagonTC:!!v[146],wagonRelease:!!v[147],carAt:!!v[148],headForward:!!v[149],headBack:!!v[150],rearForward:!!v[151],rearBack:!!v[152]}:{})};
    return {m,flow}
   }
   s.pos=v[0];
    s.pm=v[1];
    s.ur=v[2];
    s.over=v[3];
    s.tm=v[4];
    s.elapsed=v[5];
    s.signal=v[6];
    s.stabSpace=v[7];
    s.stabLift=v[8];
    s.delta=v[9];
    s.dir=v[10];
    s.travel=v[11];
    s.ready=v[12];
    s.pipeDirection=v[13];
    s.urDirection=v[14];
    s.leak=!!v[15];
    s.chargeReturn=!!v[16];
    s.feed=!!v[17];
    s.breath=!!v[18];
    s.reverse=!!v[19];
    s.rec=!!v[20];
    s.stab=!!v[21];
   if(l){
    l.h=v[23];
    l.step=v[24];
    l.pilot=v[25];
    l.rising=!!v[26];
    l.lastVR=v[27];
    l.prime=v[28];
    l.vr=v[29];
    l.request=v[30];
    l.kdo=v[31];
    l.tc=v[32];
    l.isolated=!!v[33];
    l.switch38=v[34];
    l.relay=v[35];
    l.command=v[36];
    l.source=v[37];
    l.ex=v[38];
    l.zr=v[39];
    l.applied=!!v[40];
    l.scheduled=v[41];
    l.hold=v[42];
    l.autoI=!!v[43];
    l.vrDir=v[44];
    l.showReturn=!!v[45];
    l.returnHint=v[46];
    if(op===1){
     l.elapsed=v[fields.internal.labTime];
     for(const k of sensors)l.sensor[k][0]=v[arr[k]+120]
    }
   }
   if(b&&op<2){
    b.mode=v[49];
    b.n=v[50];
    b.vol=v[51];
    b.maxStep=v[52];
    b.ratio=v[53];
    b.rate=v[54];
    b.slope=v[55];
    b.firstLimit=v[56];
    b.limit=v[57];
    b.phase=v[58];
    b.hop=v[59];
    b.untilHop=v[60];
    b.charging=!!v[61];
    b.braking=!!v[62];
    b.lastZrIn=!!v[63];
    b.lastTcIn=!!v[64];
    b.lastTcOut=!!v[65];
    for(const k in arr)if(k!=='initial'&&b[k])b[k].set(v.subarray(arr[k],arr[k]+b.n))
   }
  }
  let capacity=16384, address=0;
  function clip(a,b){
   if(!address){address=api.blood_alloc(capacity*8,16)>>>0;if(!address)throw RangeError('Контакт')}
   const d=new Float64Array(api.memory.buffer,address,capacity);
   let pos=32;
   for(const set of [a,b])for(const tri of set)for(const p of tri){d[pos++]=p[0];d[pos++]=p[1]}
   const end=api.brake_clip(address,capacity,a.length,b.length);
   if(!end){
    if(capacity>=1048576)throw RangeError('Слишком сложная поверхность');
    api.blood_free(address,capacity*8); address=0; capacity*=2;
    return clip(a,b)
   }
   const pieces=[];
   while(pos<end){
    const n=d[pos++], pts=[];
    for(let i=0;i<n;i++)pts.push([d[pos++],d[pos++]]);
    pieces.push(pts)
   }
   counters[8]++;
   return {area:d[0],pieces}
  }
  window.BloodTrainer=Object.freeze({version:'0.0.30',sha256:'@@HASH@@',
   imports:WebAssembly.Module.imports(module),exports:WebAssembly.Module.exports(module).map(x=>x.name),
   stats:()=>counters.slice()});
  return {run,clip}
 }catch(error){
  document.body.innerHTML='<main style="background:white;color:#162338;padding:2rem;font:18px system-ui;height:100dvh">Не удалось запустить Blood. Проверь поддержку WebAssembly в браузере.<p><a href="https://unfogitable.github.io/km-394/">Открыть Original</a></p></main>';
  throw error
 }
})();
