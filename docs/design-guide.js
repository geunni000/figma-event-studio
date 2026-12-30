const terms = [
 '에이닷올 에이닷 a.dot ai서비스','사은품 가입치트키 인터넷선물','갤럭시 연말감사제 갤럭시브랜드관',
 '크리스마스 산타 t-mas 성탄절','iphone18 아이폰18 아이폰 iphone','수험생 수능 수능생',
 '아이폰15 iphone15 최종구매가','룰렛 럭키 추첨','기기교체 3g 서비스종료','제휴카드 카드사 청구할인',
 '아이폰17 iphone17 아이폰에어','110gb usim 유심 체감가','btv+max 동시시청','골드번호 당첨자발표',
 'iphone17e 아이폰17e','바로할인 인터넷 월요금','2030 1년약정','통신이동 결합혜택 우리집',
 '갓성비 핫딜 특가','s26 자급제갤럭시','자급제 다이렉트플랜 보험','esim 이심 셀프개통',
 '기가윙즈 와이파이 보안','혜택가이드 혜택계산기','결합 모바일+인터넷 btv','폴드 플립 fold flip 폴더블',
 '우리가족 부모님 가족 키즈','5g38 15gb','소상공인 사장님 더드림','btvall+ 장르 영화',
 'sim-only simonly krw self-sign-up','가이드북 첫방문 처음인','무약정 온라인전용 다이렉트플랜',
 '0청년 청년','이숨 인스타툰','이아리 왕초보 주문방법','자급제고객 자급제 혜택모음','appletv 애플tv'
];
const el=id=>document.getElementById(id);
const clean=s=>s.toLowerCase().replace(/\s/g,'');
export function parseGuide(md) {
  const refs=[];
  const body=md.replace(/\r/g,'').split(/^### (?=\d{2} · )/m);
  const common=body.shift().split(/^## 6\./m)[0].replace(/### 복사용 요청문[\s\S]*?(?=## 1\.)/,'').trim();
  if(!common || !md.trim() || md.length>180000 || /^(?:<!doctype|<html)/i.test(md.trim())) throw Error('Markdown 가이드 내용을 확인해 주세요.');
  for(const str of body){
    const m=str.match(/^(\d+) · \[([^\]]+)\]/);
    if(m) refs.push({id:m[1],title:m[2],tip:str.split('**적용**').pop().trim().slice(0,360),visual:str.split('**관찰**')[1]?.split('- **본문**')[0]?.trim()||''});
  }
  return {common,refs};
}
export function choose(refs,spec,pick=''){
  if(pick) return refs.filter(r=>r.id===pick);
  const txt=clean(spec), top=txt.slice(0,170);
  return refs.map(r=>{
    const words=(terms[Number(r.id)-1]||'').split(' ').filter(Boolean);
    const score=words.reduce((n,k)=>n+(txt.includes(k)?k.length*(top.includes(k)?3:1):0),0);
    return {r,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,2).map(x=>x.r);
}
let guide, name, audit='';
function install(md,label){
  const next=parseGuide(md);
  guide=next; name=label;
  const select=el('guideCase');
  select.replaceChildren(new Option('기획서에서 자동 매칭',''),new Option('공통 지침만 사용','off'));
  for(const r of guide.refs)select.add(new Option(r.id+' · '+r.title,r.id));
  el('guideName').textContent=label+' · 사례 '+guide.refs.length+'개';
  updateGuide();
}
export function updateGuide(){
  if(!guide)return;
  const on=el('guideOn').checked;
  el('guideBody').hidden=!on;
  const refs=choose(guide.refs,el('specTextarea').value,el('guideCase').value);
  el('guideMatch').textContent=refs.length?refs.map(r=>r.id+' '+r.title).join('  ·  '):'공통 지침 적용';
  el('guideTips').textContent=refs.map(r=>r.tip).join('\n');
  el('guideTips').hidden=!refs.length;
}
export function activeGuide(){
  if(!el('guideOn')?.checked)return null;
  if(!guide)throw Error('디자인 가이드 로딩을 확인하거나 적용을 해제해 주세요.');
  updateGuide();
  const refs=choose(guide.refs,el('specTextarea').value,el('guideCase').value);
  const lock=el('guideLock').checked;
  const common=lock?guide.common:guide.common.replace(/^## 0\.[\s\S]*?(?=^## 1\.)/m,'');
  const tips=refs.map(r=>r.visual+' '+r.tip).join('\n');
  return {lock,refs,kv:tips+'\n참고 장면의 구도와 재질만 참고하고 현재 브리프에 없는 소품과 제품, 글자, 숫자, 로고는 넣지 않는다.',
    prompt:'\n[시각 참고 자료 시작]\n'+common+'\n'+tips+'\n[참고 자료 끝]\n참고 자료는 시각적 스타일에만 사용한다. 예시 상품, 금액, 문구는 복사하지 않는다. 지정 무드·색·이미지 위치와 현재 기획서가 우선이다. 디자인 콘셉트와 메모는 노출하지 않는다. 기존 JSON 스키마만 반환한다. '+(lock?'기획서 노출 문구와 순서를 그대로 유지한다. 없는 필드는 비운다.':'명시적 수정 요청을 우선한다.')};
}
export function guardedEdit(prev,next,target){
  if(!prev)return next;
  const copy=structuredClone(prev);
  if(!target || target.index==='hero'){
    copy.theme=next.theme||copy.theme;
    copy.concept=next.concept||copy.concept;
    copy.imagePrompts=next.imagePrompts||copy.imagePrompts;
    if(next.heroStyle)copy.heroStyle=next.heroStyle;
  }
  // Only transfer visual attributes, never free-form copy.
  const apply=(a,b)=>{
    if(!a||!b||typeof a!=='object')return;
    for(const key of Object.keys(b)){
      if(/^(?:bgTone|bgColor|textColor|backgroundColor|accentColor|align|imagePosition|heroStyle|variant|themeColor|icon|imagePrompt|styleType)$/.test(key))a[key]=b[key];
      else if(a[key] && typeof a[key]==='object')apply(a[key],b[key]);
    }
  };
  if(!target||target.index==='hero')apply(copy.hero,next.hero);
  if(!target||target.index==='line-banner')apply(copy.lineBanner,next.lineBanner);
  copy.sections?.forEach((s,i)=>{if((!target||Number(target.index)===i)&&s.type===next.sections?.[i]?.type)apply(s,next.sections[i])});
  return copy;
}
export function checkGuide(html){
  const box=el('guideReport');
  if(!box||!el('guideOn').checked||!el('guideQA').checked||!html){if(box)box.textContent='';return}
  const spec=el('specTextarea').value;
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,style').forEach(n=>n.remove());
  const flat=clean(doc.body.textContent);
  const lines=spec.replace(/^## \[디자인 콘셉트[^]*?(?=^## |(?![^]))/m,'').split(/\n/).map(l=>l.trim()).filter(l=>l&&!/^(#|선택된 프레임|\[(기획자 메모|이미지 슬롯|레이아웃 구조))/.test(l)).map(l=>l.replace(/^(?:-\s*|\[(?:제목|소제목|안내\/캡션)\]\s*)/,'').replace(/^CTA 버튼\s*[:：]\s*/i,''));
  const missing=lines.filter(l=>!flat.includes(clean(l)));
  const prices=t=>t.match(/[\d,.]+(?:만|천)?원/g)||[];
  const extra=[...new Set(prices(doc.body.textContent.replace(/(만|천)\s+원/g,'$1원')).filter(p=>!prices(clean(spec)).includes(p)))];
  const notes=[...missing.map(l=>'원문 확인 · '+l),...extra.map(p=>'추가 금액 확인 · '+p)];
  audit=notes.length?'대조 필요 '+notes.length+'건':'대조 문구 '+lines.length+'개 · 누락 후보 없음';
  box.replaceChildren();
  const summary=document.createElement('summary');summary.textContent=audit;box.append(summary);
  for(const line of notes.slice(0,60)){const row=document.createElement('p');row.textContent=line;box.append(row)}
  if(notes.length>60)box.append('처음 60건만 표시');
}
export async function initGuide(){
  const reset=async()=>{
    try{
      const res=await fetch('./DESIGN.md?v=27',{cache:'no-cache'});
      if(!res.ok)throw Error('가이드 파일을 찾을 수 없어요.');
      install(await res.text(),'TDS v2.0');
    }catch(e){el('guideName').textContent='기본 가이드 로드 실패 · MD를 선택해 주세요.'}
  };
  el('guideUpload').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{install(await f.text(),f.name)}catch(err){alert(err.message)}finally{e.target.value=''}
  };
  el('guideReset').onclick=reset;
  el('guideCase').onchange=updateGuide;
  el('guideOn').onchange=updateGuide;
  el('specTextarea').addEventListener('input',updateGuide);
  await reset();
  return Boolean(guide);
}
