// Chạy: node server.js  ->  http://localhost:3000
const http=require('http'),fs=require('fs'),path=require('path'),E=require('./engine');
const rooms=new Map();
const fresh=()=>({phase:'lobby',players:[],log:[],race:0});
function view(room,token){const S=room.S,me=S.players.findIndex(p=>p.token===token);
 const myTurn=S.phase=='race'&&S.turn===me;
 return{v:room.v,me,phase:S.phase,race:S.race,turn:S.turn,die:S.pend?S.die:null,log:S.log,
  players:S.players.map((p,i)=>({name:p.name,score:p.score||0,picked:room.picks[i]!==undefined,hand:i===me?p.hand:undefined})),
  pool:S.pool,drafter:S.order?.[0],
  racers:S.phase=='race'?S.racers.map((r,i)=>({id:r.id,pos:r.pos,trip:r.trip,rank:r.rank,out:r.out,power:E.pw(S,i)})):[],
  actions:myTurn?E.actions(S).map(a=>a[0]):[]}}
const push=room=>room.clients.forEach(c=>c.res.write(`data:${JSON.stringify(view(room,c.token))}\n\n`));
function act(room,m){const S=room.S,me=S.players.findIndex(p=>p.token===m.token);
 if(m.type=='join'){if(me<0&&S.phase=='lobby'&&S.players.length<6)S.players.push({token:m.token,name:String(m.name||'').trim().slice(0,16)||'Người chơi '+(S.players.length+1)});return}
 if(me<0||m.v!==room.v)return;
 if(m.type=='start'&&me==0&&S.phase=='lobby'&&S.players.length>=3)E.start(S);
 else if(m.type=='draft'&&S.phase=='draft'&&S.order[0]===me&&S.pool.includes(m.id))E.draft(S,m.id);
 else if(m.type=='pick'&&S.phase=='pick'&&room.picks[me]===undefined&&S.players[me].hand.includes(m.id)){room.picks[me]=m.id;
  if(Object.keys(room.picks).length==S.players.length){E.reveal(S,S.players.map((_,i)=>room.picks[i]));room.picks={}}
  else return} // chọn đồng thời: không tăng v để người khác vẫn gửi được
 else if(m.type=='act'&&S.phase=='race'&&S.turn===me)E.actions(S)[m.n]?.[1]();
 else if(m.type=='reset'&&me==0){room.S=fresh();room.picks={}}
 else return;
 room.v++}
http.createServer((req,res)=>{const u=new URL(req.url,'http://x');
 if(u.pathname=='/data')return res.end(JSON.stringify({POWERS:E.POWERS,WILD:E.WILD,END:E.END}));
 if(u.pathname=='/events'){const room=rooms.get(u.searchParams.get('room'));if(!room)return res.writeHead(404).end();
  res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache'});
  const c={res,token:u.searchParams.get('token')};room.clients.add(c);push(room);
  const ka=setInterval(()=>res.write(':\n\n'),20000);req.on('close',()=>{clearInterval(ka);room.clients.delete(c)});return}
 if(u.pathname=='/act'&&req.method=='POST'){let b='';req.on('data',d=>{b+=d;if(b.length>2000)req.destroy()});
  req.on('end',()=>{try{const m=JSON.parse(b),code=String(m.room||'').toUpperCase().slice(0,8);if(!code||!m.token)throw 0;
   let room=rooms.get(code);if(!room){if(m.type!='join'||rooms.size>=500)throw 0;rooms.set(code,room={S:fresh(),picks:{},v:0,clients:new Set()})}
   room.seen=Date.now();act(room,m);push(room);res.end('{}')}catch(e){if(e)console.error(e);res.writeHead(400).end()}});return}
 if(u.pathname=='/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return fs.createReadStream(path.join(__dirname,'public/index.html')).pipe(res)}
 res.writeHead(404).end()
}).listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
setInterval(()=>{for(const[k,r]of rooms)if(!r.clients.size&&Date.now()-r.seen>216e5)rooms.delete(k)},6e5).unref();
