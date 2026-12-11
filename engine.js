// ===== 36 vận động viên =====
const POWERS={};`alch|Alchemist|Đổ 1 hoặc 2: có thể đi 4
baba|Baba Yaga|Ai dừng chung ô với mình (hoặc mình dừng ô họ) thì họ ngã
banana|Banana|Ai đi vượt qua mình thì ngã
blimp|Blimp|Trước góc thứ hai +3, từ góc đó trở đi -1
centaur|Centaur|Vượt qua ai thì họ lùi 2
cheer|Cheerleader|Trước khi đi: cho người cuối đi 2, mình đi 1
coach|Coach|Ai ở cùng ô (cả mình) được +1 đi chính
copy|Copycat|Có sức mạnh của người dẫn đầu
dice|Dicemonger|Ai cũng được đổ lại 1 lần; người khác đổ lại thì mình đi 1
duel|Duelist|Chung ô thì đấu xúc xắc, thắng đi 2 (hoà mình thắng)
egg|Egg|Trước chặng: rút 3 nhân vật mới, lấy một sức mạnh
flip|Flip Flop|Thay vì đổ: đổi chỗ với người khác
genius|Genius|Đoán đúng số xúc xắc thì được thêm lượt
gunk|Gunk|Người khác bị -1 đi chính
hare|Hare|+2 đi chính; đầu lượt dẫn đầu một mình thì không đi
heckler|Heckler|Ai kết thúc lượt cách chỗ xuất phát lượt đó tối đa 1 ô: mình đi 2
baby|Huge Baby|Không ai được ở cùng ô (trừ Xuất phát), bị đẩy lùi 1
hypno|Hypnotist|Trước khi đi: kéo một người đến ô mình
inch|Inchworm|Người khác đổ 1: họ không đi, mình đi 1
lackey|Lackey|Người khác đổ 6: mình đi 2 trước
toad|Leaptoad|Khi đi, nhảy qua các ô có người
legs|Legs|Thay vì đổ: đi 5
loser|Lovable Loser|Trước khi đi: đứng cuối một mình được 1 điểm
magic|Magician|Được đổ lại tối đa 2 lần
mind|Mastermind|Lượt đầu đoán người thắng; đúng thì chặng kết thúc, mình hạng 2
mouth|M.O.U.T.H.|Dừng ô có đúng 1 người: loại họ
party|Party Animal|Trước khi đi: mọi người tiến 1 ô về phía mình; +1 mỗi người cùng ô
rocket|Rocket Scientist|Có thể đi gấp đôi số đổ rồi ngã
roman|Romantic|Ai dừng ô có đúng 1 người khác: mình đi 2
scooch|Scoocher|Người khác dùng sức mạnh: mình đi 1
sisy|Sisyphus|Nhận trước 4 điểm; đổ 6 thì về Xuất phát, mất 1 điểm
skip|Skipper|Ai đổ 1 thì mình đi lượt kế
stick|Stickler|Người khác phải đi vừa đúng mới qua đích
sucker|Suckerfish|Người cùng ô di chuyển thì mình đi theo
third|Third Wheel|Trước khi đi: dịch chuyển đến ô có đúng 2 người
twin|Twin|Trước chặng: dùng sức mạnh của một người từng thắng`.split('\n').forEach(l=>{const[k,n,d]=l.split('|');POWERS[k]=[n,d]});
const GOLD=[3,4,5,6],SILVER=[1,2,3,4],END=30,CORNER=15,COL=['#f2a0cc','#ffc93c','#58c98a','#77b4ef'];
const d6=()=>1+Math.floor(Math.random()*6),nm=id=>POWERS[id][0];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const log=(s,t)=>{s.log.unshift(t);s.log.length=Math.min(s.log.length,40)};
function rollOff(n){let c=[...Array(n).keys()];while(c.length>1){const r=c.map(d6),m=Math.max(...r);c=c.filter((_,i)=>r[i]==m)}return c[0]}
function newDraft(s,first){const n=s.players.length,o=[...Array(n).keys()].map(i=>(first+i)%n);s.order=[...o,...o.slice().reverse()];s.pool=s.deck.splice(0,2*n)}
function start(s){s.deck=shuffle(Object.keys(POWERS));s.players.forEach(p=>Object.assign(p,{hand:[],score:0}));Object.assign(s,{first:rollOff(s.players.length),round:1,race:0,phase:'draft',winners:[]});newDraft(s,s.first)}
function draft(s,id){const p=s.order.shift();s.players[p].hand.push(id);s.pool.splice(s.pool.indexOf(id),1);
 if(s.order.length)return;
 if(s.round==1){s.round=2;newDraft(s,(s.first+1)%s.players.length)}else{s.phase='pick';s.turn=rollOff(s.players.length)}}
function reveal(s,picks){s.racers=picks.map((id,i)=>{const p=s.players[i];p.hand.splice(p.hand.indexOf(id),1);let as=id;
  if(id=='egg')as=shuffle(s.deck).slice(0,3)[0]||id;
  if(id=='twin'&&s.winners.length)as=shuffle([...s.winners])[0];
  if(as=='sisy')p.score+=4;
  if(as!=id)log(s,nm(id)+' dùng sức mạnh '+nm(as));
  return{id,as,pos:0,trip:false,rank:0,out:false,pred:null}});
 Object.assign(s,{phase:'race',finished:0,firstOut:null});fresh(s);log(s,'Chặng '+(s.race+1)+': '+picks.map(nm).join(', '))}
// ===== Luật di chuyển =====
let q=[];
const on=(s,i)=>!s.racers[i].rank&&!s.racers[i].out;
const seats=s=>s.racers.map((_,k)=>(s.turn+k)%s.racers.length).filter(i=>on(s,i));
function pw(s,i){const r=s.racers[i];if(r.as!='copy')return r.as;const o=seats(s).filter(j=>j!=i&&s.racers[j].as!='copy').sort((a,b)=>s.racers[b].pos-s.racers[a].pos);return o.length?s.racers[o[0]].as:'copy'}
const who=(s,p,not)=>seats(s).filter(i=>i!=not&&pw(s,i)==p);
const mates=(s,i)=>seats(s).filter(j=>j!=i&&s.racers[j].pos==s.racers[i].pos);
function used(s,i){log(s,'✨ '+nm(s.racers[i].id)+' dùng sức mạnh');for(const j of who(s,'scooch',i))q.push(()=>move(s,j,1))}
function trip(s,i){s.racers[i].trip=true;log(s,nm(s.racers[i].id)+' bị ngã')}
function fresh(s){Object.assign(s,{did:false,pend:0,rr:0,guess:0,again:false,next:null,from:s.racers[s.turn].pos})}
// Huge Baby: không ai được chung ô
function space(s,i,to){if(to>0&&to<END){if(who(s,'baby',i).some(j=>s.racers[j].pos==to)){used(s,who(s,'baby',i)[0]);return to-1}
  if(pw(s,i)=='baby')for(const j of seats(s))if(j!=i&&s.racers[j].pos==to){s.racers[j].pos--;used(s,i)}}return to}
function move(s,i,k){const r=s.racers[i];if(s.phase!='race'||!on(s,i)||!k)return;const from=r.pos;let to=Math.max(0,from+k);
 if(pw(s,i)=='toad'&&k>0){to=from;for(let n=0;n<k;n++){to++;while(to<END&&seats(s).some(j=>j!=i&&s.racers[j].pos==to)){to++;used(s,i)}}}
 if(to>END&&who(s,'stick',i).length){used(s,who(s,'stick',i)[0]);return}
 to=space(s,i,Math.min(END,to));const fish=who(s,'sucker',i).filter(j=>s.racers[j].pos==from);r.pos=to;if(to==from)return;log(s,nm(r.id)+': '+from+' → '+to);
 for(const j of seats(s)){const p=s.racers[j].pos;if(j==i||p<=from||p>=to)continue;
  if(pw(s,j)=='banana'){trip(s,i);used(s,j)}
  if(pw(s,i)=='centaur'){used(s,i);q.push(()=>move(s,j,-2))}}
 if(to>=END)finish(s,i);else stop(s,i);
 for(const j of fish){used(s,j);q.push(()=>move(s,j,to-s.racers[j].pos))}}
function warp(s,i,to){s.racers[i].pos=space(s,i,to);stop(s,i)}
const WILD={arrow:{7:3,11:3,19:-3,24:-3},trip:[9,17,22],star:[5,14,26]};
function stop(s,i){if(s.race%2){const p=s.racers[i].pos;if(WILD.arrow[p])q.push(()=>move(s,i,WILD.arrow[p]));if(WILD.trip.includes(p))trip(s,i);if(WILD.star.includes(p)){s.players[i].score++;log(s,nm(s.racers[i].id)+' nhặt sao +1 điểm')}}
 const m=mates(s,i);if(!m.length)return;
 if(pw(s,i)=='baba'){m.forEach(j=>trip(s,j));used(s,i)}
 for(const j of m)if(pw(s,j)=='baba'){trip(s,i);used(s,j)}
 if(m.length==1){if(pw(s,i)=='mouth'){const x=m[0];s.racers[x].out=true;if(s.firstOut==null)s.firstOut=x;log(s,nm(s.racers[x].id)+' bị loại');used(s,i)}
  for(const j of who(s,'roman'))q.push(()=>{used(s,j);move(s,j,2)})}
 for(const d of [i,...m])if(pw(s,d)=='duel')q.push(()=>{const t=mates(s,d)[0];if(t==null||!on(s,d))return;const a=d6(),b=d6();log(s,'Đấu tay đôi: '+a+' và '+b);used(s,d);move(s,a>=b?d:t,2)})}
function finish(s,i){const r=s.racers[i];r.rank=++s.finished;r.trip=false;log(s,nm(r.id)+' về hạng '+r.rank);
 if(r.rank==1){s.winners.push(r.as);for(const m of s.racers.keys())if((on(s,m)||m==i)&&s.racers[m].pred===i&&s.racers[m].as=='mind'){
   if(m==i)s.players[i].score+=SILVER[s.race];else s.racers[m].rank=2;s.finished=2;break}}
 if(s.finished>=2)endRace(s)}
function endRace(s){if(s.phase!='race')return;s.racers.forEach((r,i)=>{if(r.rank)s.players[i].score+=(r.rank==1?GOLD:SILVER)[s.race]});
 const left=[...s.racers.keys()].filter(i=>!s.racers[i].rank).sort((a,b)=>s.racers[a].pos-s.racers[b].pos);
 s.turn=s.firstOut??left[0]??0;s.race++;s.phase=s.race==4?'end':'pick';q=[]}
// ===== Lượt đi =====
function run(s){for(let g=0;q.length&&g<80&&s.phase=='race';g++)q.shift()();q=[];if(s.phase=='race'){if(!seats(s).length)endRace(s);else if(!on(s,s.turn))next(s)}}
function next(s){const n=s.racers.length;let t=s.again?s.turn:s.next??(s.turn+1)%n;while(!on(s,t))t=(t+1)%n;s.turn=t;fresh(s)}
function endTurn(s){run(s);if(s.phase!='race')return;
 if(on(s,s.turn)&&Math.abs(s.racers[s.turn].pos-s.from)<=1)for(const j of who(s,'heckler'))q.push(()=>{used(s,j);move(s,j,2)});
 run(s);if(s.phase=='race')next(s)}
// Sức mạnh "trước khi đi chính" bắt buộc
function before(s){const i=s.turn,p=pw(s,i),pos=s.racers[i].pos,o=seats(s).filter(j=>j!=i);
 if(p=='loser'&&o.every(j=>s.racers[j].pos>pos)){s.players[i].score++;used(s,i)}
 if(p=='party'){used(s,i);for(const j of o)q.push(()=>move(s,j,Math.sign(pos-s.racers[j].pos)))}
 run(s)}
function main(s,k){const i=s.turn,p=pw(s,i),pos=s.racers[i].pos;let n=k;
 if(who(s,'coach').some(j=>s.racers[j].pos==pos))n++;
 for(const j of who(s,'gunk',i)){n--;used(s,j)}
 if(p=='blimp')n+=pos<CORNER?3:-1;
 if(p=='hare')n+=2;
 if(p=='party')n+=mates(s,i).length;
 q.push(()=>move(s,i,Math.max(0,n)))}
function proceed(s,k){const i=s.turn,d=s.die;s.pend=0;
 if(s.guess==d){s.again=true;used(s,i)}
 for(const j of who(s,'lackey',i))if(d==6)q.push(()=>{used(s,j);move(s,j,2)});
 if(d==1)for(const j of who(s,'skip')){s.next=j;if(j==i)s.again=true;used(s,j)}
 const inch=d==1?who(s,'inch',i)[0]:null;
 if(inch!=null){used(s,inch);q.push(()=>move(s,inch,1))}
 else if(d==6&&pw(s,i)=='sisy'){s.players[i].score=Math.max(0,s.players[i].score-1);used(s,i);warp(s,i,0)}
 else main(s,k??d);
 endTurn(s)}
function options(s){const i=s.turn,p=pw(s,i),o=[];
 if(p=='alch'&&s.die<=2)o.push(['Biến thành 4',()=>{used(s,i);proceed(s,4)}]);
 if(p=='rocket')o.push(['Đi '+s.die*2+' rồi ngã',()=>{used(s,i);main(s,s.die*2);run(s);if(on(s,i))trip(s,i);endTurn(s)}]);
 if(p=='magic'&&s.rr<2)o.push(['Magician đổ lại',()=>{s.rr++;used(s,i);run(s);roll(s)}]);
 const m=who(s,'dice')[0];
 if(m!=null&&!(s.pend&2))o.push(['Đổ lại (Dicemonger)',()=>{s.pend|=2;if(m!=i){used(s,m);q.push(()=>move(s,m,1))}run(s);roll(s)}]);
 return o}
function roll(s){s.die=d6();s.pend=1|(s.pend&2);log(s,nm(s.racers[s.turn].id)+' đổ '+s.die);if(!options(s).length)proceed(s)}
function actions(s){const i=s.turn,r=s.racers[i],p=pw(s,i),o=seats(s).filter(j=>j!=i),name=j=>nm(s.racers[j].id);
 if(s.pend)return[['Đi '+s.die,()=>proceed(s)],...options(s)];
 if(p=='mind'&&r.pred==null)return seats(s).map(j=>['Đoán thắng: '+name(j),()=>{r.pred=j}]);
 const a=[],pre=f=>()=>{s.did=true;used(s,i);f();run(s)};
 if(!s.did){
  if(p=='cheer'){const low=Math.min(...seats(s).map(j=>s.racers[j].pos));a.push(['Cổ vũ',pre(()=>{for(const j of seats(s))if(s.racers[j].pos==low)q.push(()=>move(s,j,2));q.push(()=>move(s,i,1))})])}
  if(p=='hypno')for(const j of o)a.push(['Thôi miên '+name(j),pre(()=>warp(s,j,r.pos))]);
  if(p=='third')for(const x of new Set(o.map(j=>s.racers[j].pos)))if(x!=r.pos&&o.filter(j=>s.racers[j].pos==x).length==2)a.push(['Dịch chuyển đến ô '+x,pre(()=>warp(s,i,x))])}
 if(r.trip)a.unshift(['Đứng dậy (mất lượt đi)',()=>{r.trip=false;before(s);endTurn(s)}]);
 else{const hare=p=='hare'&&o.length&&o.every(j=>s.racers[j].pos<r.pos);
  if(hare)a.unshift(['Hare tự mãn: bỏ lượt đi',()=>{before(s);used(s,i);endTurn(s)}]);
  else{a.unshift(['🎲 Đổ xúc xắc',()=>{before(s);if(s.turn==i&&on(s,i))roll(s)}]);
   if(p=='genius')for(let g=1;g<=6;g++)a.push(['Đoán '+g+' và đổ',()=>{s.guess=g;before(s);roll(s)}]);
   if(p=='legs')a.push(['Chạy 5 ô',()=>{before(s);used(s,i);main(s,5);endTurn(s)}]);
   if(p=='flip')for(const j of o)a.push(['Đổi chỗ với '+name(j),()=>{before(s);const x=r.pos,y=s.racers[j].pos;r.pos=y;s.racers[j].pos=x;used(s,i);stop(s,i);stop(s,j);endTurn(s)}])}}
 return a}

module.exports={POWERS,WILD,END,start,draft,reveal,actions,pw};
