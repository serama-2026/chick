'use strict';
const $=id=>document.getElementById(id),cv=$('screen'),c=cv.getContext('2d'),names=['유진','이안','하진','로웰','미카','도윤','에린'],levels=[5,5,4,4,4,3,3],best=[2,1,0,3,2,0,1],jobs=['본능','통찰','애착','억압'],roman=['','','','Ⅲ','Ⅳ','Ⅴ'],rooms=['신의 응석','밤의 안쪽'],key='sera-shift-v1',rates=[[[40,45,45],[45,55,60],[60,70,75],[35,50,55]],[[50,55,60],[30,40,45],[60,65,75],[5,10,15]]];
const fresh=(day=1)=>({day,pe:0,q:[2,4],team:names.map(()=>({hp:125,sp:125})),perch:-1,eggs:0,away:0,met:false,sleep:false,log:['근무 개시 · 방과 직원을 고르고 작업을 지시하세요.'],turn:0});
let S=fresh(),room=location.hash==='#350'?1:0,who=0,task=null,ready=false,paused=false,speed=1,clock=0,last=0,tap=-9,boxes=[],bg,girl,hen,staff;
try{S=JSON.parse(localStorage.getItem(key))||S}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{$('badge').textContent='저장 불가'}}
const agentNow=()=>S.team[who],alive=a=>a.hp>0&&a.sp>0,blessed=()=>S.team.filter(a=>a.gold).length,brood=()=>S.eggs===2,alarm=()=>S.q.indexOf(0),clamp=x=>Math.max(0,Math.min(x,1)),boost=(a,n)=>{a.hp=Math.min(125,a.hp+n);a.sp=Math.min(125,a.sp+n)};
function log(s){S.log.unshift(s);S.log.length=Math.min(24,S.log.length)}
const say=s=>$('line').textContent=s;
function workName(j){if(j!==3)return jobs[j];return room?(brood()?'재우기':'억압'):(!agentNow().gold&&levels[who]>=4?'말대꾸':'억압')}
function chance(j){return workName(j)==='재우기'?85:Math.min(95,rates[room][j][levels[who]-3]+(best[who]===j?12:0)+(S.perch===who&&room?5:0)-(room&&S.perch>=0&&S.team[S.perch].hp<38?20:0))}
function bars(){let a=agentNow();$('stats').innerHTML=['hp','sp'].map((k,i)=>'<div><div class="row"><small>'+(i?'정신력':'체력')+'</small>'+a[k]+' / 125</div><div class="meter"><i id="'+k+'" style="width:'+a[k]*.8+'%"></i></div></div>').join('');let n=boxes.filter(Boolean).length;$('box').innerHTML=Array.from({length:33},(_,i)=>'<i class="'+(i>=boxes.length?'':boxes[i]?'yes':'no')+'"></i>').join('');$('count').textContent='PE '+n+'　NE '+(boxes.length-n)+' / 33'}
function status(){return S.sleep?'안식일 · 수면':alarm()>=0?(alarm()?'탈출 · 해질녘':'탈출 · 대미사'):room?(brood()?'포란 중':'관찰 중')+' · 알 '+S.eggs+'/2 · '+(S.perch<0?'횃대 없음':'횃대 '+names[S.perch]):'은총 '+blessed()+'/7'+(S.met?' · 소개 완료':'')+' · WHITE'}
function show(){
 let a=agentNow(),busy=!!task||!ready||paused,b=alarm(),off=busy||!alive(a)||b>=0||S.sleep;
 document.body.className=room?'blue':'';
 $('day').textContent='DAY '+String(S.day).padStart(2,'0')+'　/　격리실 근무';
 $('energy').textContent=S.pe+' / 140';$('total').style.width=Math.min(100,S.pe/1.4)+'%';
 ['god','sera'].forEach((k,i)=>{$(k).className=room===i?'on':'';$(k).disabled=busy||b>=0;$('q'+i).textContent='Q '+S.q[i]+' / '+(i?4:2)});
 $('mode').textContent=status();$('wiki').href=(room?'350':'905')+'.html';$('pause').textContent=paused?'재개':'정지';$('speed').textContent='×'+speed;
 $('crew').innerHTML=names.map((n,i)=>'<option value="'+i+'">'+n+'　'+jobs[best[i]]+' 특화'+(S.perch===i?' · 횃대':'')+(S.team[i].gold?' · 은총':'')+(alive(S.team[i])?'':' · 회복 중')+'</option>').join('');
 $('crew').value=who;$('crew').disabled=busy;$('lvl').textContent='절제 '+roman[levels[who]];$('badges').textContent=(a.gold?'금륜 · 은총 보유':'은총 없음')+(S.perch===who?'　/　횃대 · 외부 작업 '+S.away+'/3':'')+(S.gift?'　/　안식일 획득':'');
 $('jobs').innerHTML='';
 jobs.forEach((_,j)=>{let el=document.createElement('button');el.disabled=off||(workName(j)==='재우기'&&who!==S.perch);el.innerHTML='<i style="--t:'+['#f2a092','#a8c3ed','#ebabc9','#cfb3ef'][j]+'">'+['◆','◈','✦','▣'][j]+'</i><span>'+workName(j)+'<small>'+chance(j)+'%</small></span>';el.onclick=()=>start(j);$('jobs').append(el)});
 $('special').innerHTML='';
 function add(s,fn,dis=false){let el=document.createElement('button');el.textContent=s;el.disabled=busy||dis;el.onclick=fn;$('special').append(el)}
 let hint=room?'같은 직원으로 애착 좋음 3회 → 포란.':a.gold?'재입장 시 기도로 Q −1. 다른 직원을 보낼 수도 있어요.':'일반 작업을 마치면 은총을 받아요. 말대꾸 보통은 Q +1.';
 if(room&&brood())hint=names[S.perch]+'의 재우기로 포란 해제. 은총을 받았다면 소개도 가능해요.';
 if(!alive(a))hint='다른 직원을 보내면 대기 인력이 회복합니다.';
 if(S.sleep){hint="안식일 · 두 격리실이 잠들었습니다."}else if(!S.team.some(alive)){hint='전 직원이 쓰러졌습니다.';add('같은 날 다시 시작',()=>restart(S.day))}
 else if(b>=0){
 hint=b?'횃대가 세라를 달래거나 직원이 둥지를 정리할 수 있습니다.':'은총 없는 직원에게 사담을 지시하세요. 전원 축복 상태라면 비상 제압을 사용하세요.';
 if(!b&&S.met&&brood())add('그대로 둔다 · 안식일',()=>start(6));
 if(!b&&!S.team.some(x=>alive(x)&&!x.gold))add('비상 제압　−15 PE',()=>start(5));
 else add((b?'둥지 정리':'사담')+' · 제압　−15 PE',()=>start(5),!alive(a)||(!b&&a.gold));
 }
 else if(brood()&&S.team[S.perch]?.gold&&!S.met){add('소개해 주기 · '+names[S.perch],()=>{who=S.perch;room=0;start(4)},!alive(S.team[S.perch]));hint='횃대와 세라가 함께 병실을 방문할 수 있어요.'}
 else if(S.met&&brood())hint='신의 응석에게 은총 보유 직원을 다시 보내 대미사를 열어 보세요.';
 if((S.pe>=140||S.sleep)&&b<0)add('근무 종료 · 다음 날로',()=>restart(S.day+1));
 $('hint').textContent=hint;$('badge').textContent='작업 '+S.turn+'회';$('records').innerHTML=S.log.map(t=>'<li>'+t+'</li>').join('');bars()
}
function restart(d){task=null;paused=false;let gift=S.gift;S=fresh(d);S.gift=gift;who=0;save();switchRoom(room)}
function switchRoom(r){room=r;location.hash=r?'350':'905';boxes=[];tap=-9;$('state').textContent='작업 대기';say(S.sleep?'세상의 모든 입이 조용해졌습니다.':alarm()>=0?'탈출 경보 · 제압 명령을 내려 주세요.':r?'세라가 목을 쭉 빼고 이쪽을 봅니다.':'“저번 얘기, 뒷부분 생각해 왔어?”');show()}
$('god').onclick=()=>switchRoom(0);$('sera').onclick=()=>switchRoom(1);$('crew').onchange=e=>{who=+e.target.value;show()};
$('pause').onclick=()=>{paused=!paused;last=performance.now();show()};$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;show()};
$('reset').onclick=()=>{if(confirm('오늘의 생산량과 직원 상태를 초기화할까요?'))restart(S.day)};
cv.onclick=()=>{if(ready&&!task&&!paused&&!S.sleep&&alarm()<0){tap=clock;say(room?'웕……! 세라가 유리창을 향해 뛰어옵니다.':'“거기서 보고 있는 거 다 알아. 들어오시지?”')}};
cv.onkeydown=e=>{if(e.key==='Enter')cv.click()};
const lines=[
 ['“국물 맛만 볼 거야. 계산은 반반이지?”','“잠깐. 그 사람 장례식이 어제였잖아.”','“그래서? 걔가 먼저 고백했어?”','“어디 해 봐. 내가 모르는 얘기로.”'],
 ['직원이 모이를 숨기는 과정을 처음부터 끝까지 지켜보았습니다.','세라가 방금 정돈한 짚을 걷어찹니다.','한쪽 발이 사라졌습니다.','장갑이 어디서 끝나는지 알아낸 모양입니다.']];
function start(j){
 if(task||paused||!ready)return;last=performance.now();
 let a=agentNow();boxes=[];task={j,t:0,label:j<4?workName(j):['소개해 주기','제압','안식일'][j-4],rate:j<4?chance(j):0,prayer:!room&&a.gold&&j<4};
 $('state').textContent=names[who]+' · '+task.label;say(j===6?'종이 울렸습니다. 작은 새의 깃털이 부풀어 오릅니다.':names[who]+' 직원이 격리실에 들어갑니다.');show()
}
function hit(n){let a=agentNow();if(room)a.hp=Math.max(0,a.hp-n);a.sp=Math.max(0,a.sp-n);if(!alive(a)&&S.gift&&!S.used&&a.hp>0){S.used=true;a.sp=63;say('안식일 · 작은 새가 잠시 눈을 떴습니다.')}}
function finish(abort=false){
 let {j,label}=task,a=agentNow(),pe=boxes.filter(Boolean).length,grade=pe>=(room?25:24)?2:pe<=(room?12:13)?0:1,msg='',result='';
 if(j===4){S.met=true;msg='“진짜 성질 더럽네.” 그날 신은 아무도 축복하지 않았다.'}
 else if(j===6){S.sleep=S.gift=true;S.q=[2,4];S.eggs=0;S.team.forEach(x=>{x.gold=false;boost(x,40)});msg='안식일 · 두 발이 사라졌다. 신은 난생처음 잠이 들었다.'}
 else if(j===5){S.q[room]=room?2:1;S.pe=Math.max(0,S.pe-15);if(room){S.eggs=S.away=0;S.perch=-1;S.met=false}else S.team.forEach(x=>x.gold=false);msg='제압 완료 · 격리실 잠금이 복구되었습니다.'}
 else{
 S.turn++;S.pe+=pe;result=(abort?'중단':['나쁨','보통','좋음'][grade])+' · +'+pe+' PE';
 if(!abort){
 if(!grade)S.q[room]--;
 if(!room){
 if(label==='말대꾸'&&grade===1){S.q[0]=2;msg='“그건 미처 생각 못 했네.” Q +1'}
 if(label!=='말대꾸'||grade===2){a.gold=true;msg='머리 뒤로 금륜이 떠올랐습니다.'}
 if(blessed()===7)S.q[0]=0
 }else{
 if(a.gold)boost(a,15);
 if(label==='억압')S.q[1]--;
 if(label==='재우기'&&grade){S.eggs=0;S.q[1]=4;S.met=false;msg='작은 새가 두 발을 거두었습니다.'}
 if(j===2&&grade===2&&levels[who]>=4){
 if(S.perch===-1){S.perch=who;msg=names[who]+'의 손목을 횃대로 정했습니다.'}
 else if(S.perch===who&&S.eggs<2){S.eggs++;msg=brood()?'두 번째 알 · 포란이 시작되었습니다.':'첫 번째 알에서 한낮의 거리 소리가 납니다.'}
 }
 }
 }else if(!alive(a)){msg='직원이 쓰러졌습니다.';S.q[room]--;if(S.perch===who){S.q[1]-=2;if(!a.hp)S.q[1]=0}}
 if(who===S.perch){if(room)S.away=0;else if(!abort&&++S.away===3){S.q[1]--;S.away=0}}
 }
 S.team.forEach((x,i)=>{if(i!==who)boost(x,30)});S.q=S.q.map(v=>Math.max(0,v));
 log(rooms[room]+' · '+names[who]+' / '+label+' '+result+' '+msg);
 if(alarm()>=0){room=alarm();msg=room?'해질녘 · 작은 새가 잠자리를 찾고 있습니다.':'대미사 · 모든 복도가 병실로 이어집니다.'}
 $('state').textContent=label+' '+(result||'완료');say(msg||[room?'작은 새가 등을 돌렸습니다.':'“다음 말도 맞혀 볼까?”','작업이 무사히 끝났습니다.',room?'세라가 손목에 부리를 묻습니다.':'“내일도 네가 와.”'][grade]);task=null;save();show()
}
function update(dt){
 if(!task)return;let w=task,j=w.j,prev=w.t,t=w.t+=dt;
 let events=j===4?[[1,'“얘. 이리 와 봐.”'],[3,'모르는 척하자 세라가 소매를 밟고 올라옵니다.'],[5,'“아야! 너, 나 물어?”']]:j===6?[[1,'“너 어떻게 왔어? 시끄러웠어?”'],[3,'작은 새가 밟을 수 있도록 제단이 내려앉습니다.'],[5,'“……이건 내가 만든 게 아닌데.”'],[7,'“너는 이런 데서 잤구나.”']]:j===5?[[1,room?'날개 아래로 손을 내밉니다.':'일곱 개의 입이 모르는 이야기를 시작합니다.']]:[];
 for(let [n,s] of events)if(prev<n&&t>=n)say(s);
 if(j>=4){if(t>=[7,4,9][j-4])finish();return}
 if(prev<1.5&&t>=1.5){
 if(w.prayer){S.q[0]--;say('감사의 기도 · Q −1');if(!S.q[0])return finish(true);show()}
 if(room&&brood()&&(who!==S.perch||Math.random()<.3)){agentNow().hp=Math.max(0,agentNow().hp-17);say('웕! 손을 물렸습니다. 체력 −17');if(!alive(agentNow())){S.q[1]=0;return finish(true)}}
 }
 if(prev<2.5&&t>=2.5)say(w.label==='재우기'?'직원이 먼저 눈을 감습니다.':lines[room][j]);
 while(boxes.length<33&&t>=2.6+boxes.length*.16){let ok=Math.random()*100<w.rate;boxes.push(ok);if(!ok)hit((room?5:6)+Math.floor(Math.random()*4));bars();if(!alive(agentNow()))return finish(true)}
 if(prev<5.5&&t>=5.5)say(w.label==='재우기'?'작은 새가 가슴팍에 자리를 잡습니다.':room?['발견한 모이를 직원에게 가져옵니다.','창문 하나가 깃털 사이에서 떨어집니다.','나머지 한쪽도 사라졌습니다.','웕! 직원이 한 발 물러섰습니다.'][j]:['“버섯도 하나만.”','“그럼 장례식을 한 번 더 치르자.”','“석 달째 저러고 있다고?”','일곱 번째 입이 대답을 망설입니다.'][j]);
 if(t>=9.4)finish()
}
function load(src){return new Promise((ok,fail)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=src})}
function sheet(im,n){
 let tmp=document.createElement('canvas'),s=tmp.width=tmp.height=im.width,ctx=tmp.getContext('2d');ctx.drawImage(im,0,0);let pixels=ctx.getImageData(0,0,s,s),p=pixels.data;
 for(let i=0;i<p.length;i+=4){if(p[i+1]>p[i]+28&&p[i+1]>p[i+2]+22)p[i+3]=0}
 ctx.putImageData(pixels,0,0);return (frame,x,y,size,flip=false)=>{x=Math.round(x);y=Math.round(y);size=Math.round(size);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(tmp,(frame%n)*s/n,Math.floor(frame/n)*s/n,s/n,s/n,-Math.round(size/2),-size,size,size);c.restore()}
}
function dot(x,y,s,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),s,s)}
function circle(x,y,r,color,line=false){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(line){c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
function draw(){
 let j=task?.j??-1,t=task?.t||0,m=clock,step=Math.floor(m*7),blink=m%7,active=task&&t>1.5&&t<8,enter=clamp(t/1.5),leave=j<4?clamp((t-8)/1.4):0,breach=alarm()>=0,duo=j===4||j===6||S.sleep,night=S.sleep||(j===6&&t>5),red=!room||duo;
 c.imageSmoothingEnabled=false;c.drawImage(bg,0,red?0:bg.height/2,bg.width,bg.height/2,0,0,480,240);
 if(breach&&!night){c.fillStyle='rgba(170,12,32,'+(.11+.09*Math.sin(m*5))+')';c.fillRect(0,0,480,240)}
 if(night||room&&active&&j===2){c.fillStyle=night?'#10194498':'#15144055';c.fillRect(0,0,480,240)}
 for(let i=0;i<62;i++){let x=(i*137+Math.sin(m+i)*4+480)%480,y=(i*59+m*(2+i%6))%222;if(Math.sin(m*2+i)>.2){dot(x,y,i%3?1:2,i%2?'#ffe5a2':'#fff4dc');if(i%9===0){dot(x-1,y,1,'#fcbb70');dot(x,y+1,1,'#fcbb70')}}}
 let wx=51+(room?135:154)*(enter-leave),wy=222;
 if(red){
 let gy=207+Math.round(Math.sin(m*2)*1.4)+(duo?6:0),gx=353;
 if(!night){
 let r=breach?72:54;circle(gx,gy-122,r,'#ffc15c',true);circle(gx,gy-122,r-3,'#b16c41',true);
 for(let i=0;i<7;i++){let a=i*6.283/7-1.57+Math.sin(m*1.3)*.07,x=gx+r*Math.cos(a),y=gy-122+r*Math.sin(a);circle(x,y,10,'#532038');circle(x,y,9,'#edaf5e',true);circle(x,y,7,'#a02748');c.fillStyle='#330e27';c.fillRect(x-6,y-2,12,active||breach?5:2);for(let k=-4;k<5;k+=3)dot(x+k,y-2,2,'#ffddc2')}
 }
 let f=night?1:j===6?(t<3?3:2):duo?(t>4?2:0):breach?3:m-tap<1.6?2:active?(t>6.6&&j!==3?3:t%2<1?2:0):blink>5.8?1:0;
 girl(f,gx,gy,164,f<2);
 }
 if(task&&j!==6){
 let f=t<1.5||leave?1+step%2:j===4?6:j===5?(room?5:6):task.prayer&&t<2.6?8:task.label==='재우기'?8:room?[4,3,5,7][j]:[4,3,6,6][j];
 if(agentNow().gold){circle(wx,wy-111,11,'#ffe074',true);circle(wx,wy-111,9,'#ffa937',true)}
 staff(f,wx,wy+(f===1?2:0),116,!!leave);
 if(f===3&&t%2<1)dot(wx+21,wy-59,3,'#ffcd66')
 }
 if(!red||duo){
 let x=330,y=204,f=0,size=62,flip=false;
 if(duo){
 let u=S.sleep?1:clamp((t-1)/3.7);
 x=63+240*u;y=222-79*clamp((u-.65)/.35)-Math.abs(Math.sin(Math.PI*clamp((u-.65)/.35)))*36;
 flip=true;size=50;f=u<.65?1+step%2:u<1?5:night?7:3;
 }else{
 if(S.eggs){circle(309,194,8,'#ffdc9d');circle(307,191,3,'#fff3dc');if(brood()){circle(346,195,9,'#f8ce8e');circle(346,195,8,'#443670');dot(343,191,3,'#fffad9')}}
 if(j===5){x=315-92*clamp(t/3);y=221;f=t<2?4:6}
 else if(breach){x=250+Math.sin(m*2)*118;y=223;flip=Math.cos(m*2)>0;f=step%2?2:8;size=76}
 else if(task&&j<4){
 let p=clamp((t-1.4)/1.6)-clamp((t-7.25)/1.2),target=[246,260,219,232][j];x=330+(target-330)*p;y=204+18*p;flip=t>7.25;f=p>0?step%2+1:0;
 if(j===0&&p===1){f=t%.9<.5?3:0;for(let z=0;z<6;z++)dot(215+z*3,214+z%2,2,'#fbc560')}
 if(j===1&&p===1){f=t%2<1?3:8;flip=t%2<1}
 if(j===2||task.label==='재우기'){
 let h=clamp((t-2.7)/.9)-clamp((t-7.25)/.8);y-=h*(j===2?45:54)+25*Math.sin(h*Math.PI);size-=13*h;if(h>0)f=h<1?5:t<4.8?6:7
 }
 if(j===3&&task.label!=='재우기'){f=4;size=72;x+=Math.sin(t*11)*7}
 }else if(m-tap<2){let u=(m-tap)/2;x-=110*Math.sin(Math.PI*u);y-=Math.abs(Math.sin(u*Math.PI*3))*25;f=u<.5?5:8;flip=u>.5}
 else if(brood()){f=4;size=78}
 else{let phase=m%16;if(phase>3&&phase<11){let u=(phase-3)/8;x-=135*Math.sin(Math.PI*u);y+=18*Math.sin(Math.PI*u);flip=u>.5;f=u>.36&&u<.64?(step%6<3?3:0):1+step%2}else if(phase>=11)f=phase>12?7:6;else if(phase>2)f=8}
 }
 hen(f,x,y+Math.round(Math.sin(m*3)),size,flip);
 }
}
function frame(ts){let dt=last?Math.min(12,(ts-last)/1000):0;if(last&&dt<.032)return requestAnimationFrame(frame);last=ts;if(!paused){clock+=dt*(task?speed:1);let delta=dt*speed;while(task&&delta>0){update(Math.min(delta,.08));delta-=.08}draw()}requestAnimationFrame(frame)}
show();
Promise.all([bgSrc,girlSrc,henSrc,staffSrc].map(load)).then(([b,g,h,s])=>{bg=b;girl=sheet(g,2);hen=sheet(h,3);staff=sheet(s,3);ready=true;switchRoom(alarm()<0?room:alarm());draw();requestAnimationFrame(frame)}).catch(()=>say('격리실 그림을 불러오지 못했습니다. 페이지를 새로고침해 주세요.'));
