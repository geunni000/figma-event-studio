/**
 * T 다이렉트샵(shop.tworld.co.kr/exhibition) 실무 퀄리티 기반
 * 샘플 기획서 프리셋 + 고품질 로컬 디자인 생성 엔진
 * - 3D 느낌 인라인 SVG 키비주얼 & 제품 목업 (회색 IMAGE SLOT 제거)
 * - D-Day 타임라인 + 플로팅 라인 배너(LineBn) + 대비형 벤토 카드 + 형광펜 할인 명세서 카드
 * - 단일 반응형 HTML/CSS (PC 1920/1180 + MO 720 자동 변환)
 */

export const SAMPLE_SPECS = [
  {
    id: 'tds-flagship',
    title: 'T 다이렉트샵 플래그십 페스타',
    badge: 'TDS 실무형',
    figmaUrl: 'https://www.figma.com/design/SAMPLE001/TDS-Flagship-Festa?node-id=101-24',
    mood: 'TDS 기본 가이드',
    specText: `# 피그마 기획서: T 다이렉트샵 슈퍼 플래그십 페스타
선택된 프레임: YYYYMMDD_TDS_PC_Event_Flagship_1920

## [섹션 1] 상단 키비주얼 (KV)
[제목] 다채로운 혜택으로 만나는 플래그십 페스타
[소제목] T 다이렉트샵 단독 이용권부터 온가족 특별 할인까지 한 번에
- 행사 기간: 2026.12.28(월) ~ 2027.01.10(일)
- 핵심 혜택: T 다이렉트샵 이용권 최대 50만 원 증정 + N pay 추가 적립
- CTA 버튼: 지금 바로 혜택 받기

## [섹션 2] T 다이렉트샵 단독 혜택 3종
[제목] 오직 티다에서만 열리는 3가지 스페셜 혜택
- 혜택 01: T 다이렉트샵 이용권 최대 50만 원 (프리미엄 단말기 개통 고객 전원)
- 혜택 02: 온가족 특별 추가 할인 100,000원 (다이렉트 플랜 5G 가입 시 즉시 적용)
- 혜택 03: T 기프트 프리미엄 사은품 100% 증정 (무선충전기·정품케이스·N pay 쿠폰 중 택1)

## [섹션 3] T 다이렉트샵 추천 휴대폰
[제목] 할인 혜택 가득 담은 T 다이렉트샵 추천 휴대폰
- 상품1: Galaxy S26 Ultra 256GB | 출고가 1,698,400원 -> 월 119,070원 (온가족 할인 -100,000원) | BEST 1위
- 상품2: iPhone 17 Pro 256GB | 출고가 1,782,000원 -> 월 122,771원 (온가족 할인 -100,000원) | 사전예약 인기
- 상품3: Galaxy Z Fold8 512GB | 출고가 2,198,000원 -> 월 146,200원 (티다 단독 -150,000원) | 티다 단독
- 상품4: Galaxy Z Flip8 256GB | 출고가 1,485,000원 -> 월 96,400원 (지원금 최대 적용) | 2030 PICK

## [섹션 4] 구매 및 참여 방법 3 STEP
[제목] 3분 만에 끝나는 온라인 개통 가이드
- STEP 01: 원하는 단말기와 색상·용량 선택 후 맞춤 요금제 확인
- STEP 02: T 다이렉트샵 단독 쿠폰 및 온가족 특별 할인 자동 적용
- STEP 03: 오늘도착 무료배송 또는 가까운 T 월드 매장 바로픽업 선택
- CTA: 나에게 맞는 요금제 계산하기

## [섹션 5] 유의사항
[안내/캡션] 본 이벤트는 T 다이렉트샵 공식 온라인 몰 개통 고객에 한해 적용됩니다.
[안내/캡션] 온가족 특별 할인은 다이렉트 플랜 5G 69 이상 요금제 및 24개월 할부 선택 기준입니다.
[안내/캡션] T 기프트 사은품은 한정 수량으로 재고 소진 시 동급 상품으로 대체될 수 있습니다.`,
  },
  {
    id: 'winter-beauty',
    title: '윈터 글로우 뷰티 페스타',
    badge: '와이어프레임형',
    figmaUrl: 'https://www.figma.com/design/SAMPLE002/Winter-Glow-Beauty-Spec?node-id=101-24',
    mood: '트렌디 에디토리얼',
    specText: `# 피그마 기획서: 2026 윈터 글로우 뷰티 페스타
선택된 프레임: 기획전_메인_기획서_v3

## [섹션 1] 상단 히어로 배너
[제목] WINTER GLOW BEAUTY FESTA
[소제목] 건조한 겨울, 피부에 빛을 채우는 7일간의 스페셜 큐레이션
- 행사 기간: 2026.12.28(월) ~ 2027.01.03(일) 단 7일간
- 핵심 배지: 최대 68% OFF / 전 구매 5% 추가적립
- CTA 버튼: 지금 바로 쿠폰 받기

## [섹션 2] 스페셜 쿠폰팩 (최대 35,000원 혜택)
[제목] 전 고객 선착순 쿠폰팩
- 쿠폰1: 15% 장바구니 쿠폰 (5만원 이상 구매 시 최대 15,000원)
- 쿠폰2: 20,000원 앱 전용 스페셜 쿠폰 (10만원 이상 구매 시)
- 쿠폰3: 무료배송 쿠폰 (1원 이상 구매 시 1일 1회)

## [섹션 3] MD 추천 베스트 특가 상품 (4종)
[제목] MD PICK 겨울 보습 베스트셀러
- 상품1: 세라마이드 딥 배리어 크림 100ml | 정가 42,000원 -> 특가 18,900원 (55% OFF) | 1+1 한정기획
- 상품2: 히알루론 글로우 앰플 세럼 50ml | 정가 38,000원 -> 특가 19,800원 (48% OFF) | 올리브 1위
- 상품3: 시어버터 립 슬리핑 마스크 듀오 | 정가 26,000원 -> 특가 11,900원 (54% OFF) | 겨울 필수템
- 상품4: 프로폴리스 광채 쿠션 본품+리필 | 정가 45,000원 -> 특가 24,500원 (45% OFF) | 증정 파우치

## [섹션 4] 유의사항
[안내/캡션] 본 이벤트는 당사 사정에 의해 사전 고지 없이 변경 또는 조기 종료될 수 있습니다.
[안내/캡션] 쿠폰은 ID당 1회 발급 가능하며 일부 특가 상품은 적용이 제외됩니다.`,
  },
  {
    id: 'lucky-draw',
    title: '브랜드 콜라보 럭키드로우',
    badge: '문서+메모형',
    figmaUrl: 'https://www.figma.com/design/SAMPLE003/Brand-Collab-LuckyDraw?node-id=42-8',
    mood: '팝 & 키치',
    specText: `# 피그마 기획서: STREET POP x STUDIO D 럭키드로우
선택된 프레임: 이벤트_기획안_최종

## [섹션 1] 키비주얼 & 이벤트 개요
[제목] 매일 오전 11시! 100원 럭키드로우
[소제목] 한정판 콜라보 굿즈부터 시크릿 경품까지 매일 응모하세요
- 기간: 12월 28일 ~ 1월 5일 (9일간 매일 오픈)
- 배지: 100% 당첨 / 매일 1회 무료 응모
- CTA: 오늘의 드로우 응모하기

## [섹션 2] 참여 방법 3 STEP
[제목] 3초 만에 끝나는 응모 방법
- STEP 01: 앱 로그인 후 이벤트 페이지 접속
- STEP 02: 원하는 한정판 아이템 선택 후 응모 버튼 클릭
- STEP 03: 매일 오후 5시 푸시 알림으로 당첨 결과 확인

## [섹션 3] 릴레이 드로우 라인업
[제목] 이번 주 한정판 경품 라인업
- DAY 1 (12/28): 콜라보 리미티드 스니커즈 | 정상가 249,000원 -> 100원 (10명) | 한정판
- DAY 2 (12/29): 노이즈캔슬링 무선 헤드폰 | 정상가 429,000원 -> 100원 (5명) | 인기 1위
- DAY 3 (12/30): 시크릿 럭키박스 | 30만원 상당 -> 100원 (30명) | 시크릿
- DAY 4 (12/31): 미니멀 캐리어 20인치 | 정상가 189,000원 -> 100원 (15명) | 여행필수

## [섹션 4] 유의사항
[안내/캡션] 제세공과금(22%)은 5만원 초과 경품 당첨 시 본인 부담입니다.
[안내/캡션] 부정한 방법으로 참여 시 당첨이 취소될 수 있습니다.`,
  },
];

const THEMES = {
  '정제된 제품 화보': {
    name: '정제된 제품 화보',
    bg: '#FFFFFF',
    altBg: '#F6F6F8',
    softBg: '#F2F2F2',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 72% 42%, rgba(54, 23, 206, 0.08) 0%, transparent 48%), linear-gradient(135deg, #F8F9FB 0%, #FFFFFF 55%, #F2F4F8 100%)',
    heroText: '#151518',
    accent: '#3617CE',
    accent2: '#007EFF',
    accentSoft: '#EFF4FF',
    highlightBar: 'rgba(54, 23, 206, 0.14)',
    text: '#151518',
    muted: '#5E5E5E',
    border: '#EAECEF',
    badgeBg: '#151518',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #151518 0%, #2C2E38 100%)',
    bentoVividBg: 'linear-gradient(145deg, #3617CE 0%, #5B3DF5 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #1E293B 0%, #334155 100%)',
    palette: ['#F6F6F8', '#151518', '#3617CE', '#F2F2F2', '#FFFFFF'],
    rationale: 'DESIGN.md v2.2 Page 7 [정제된 제품 화보(Apple·카카오뱅크)] 기준: 밝고 조용한 여백 속에 제품의 선과 실루엣을 또렷하게 세우고 본문은 절제된 위계로 정돈했습니다.',
  },
  '경쾌한 선물': {
    name: '경쾌한 선물',
    bg: '#FFFFFF',
    altBg: '#FFF8F3',
    softBg: '#F5FBD9',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 74% 38%, rgba(255, 64, 78, 0.14) 0%, transparent 46%), linear-gradient(135deg, #FFFBF7 0%, #FFFFFF 52%, #FFF3EC 100%)',
    heroText: '#222222',
    accent: '#FF404E',
    accent2: '#3617CE',
    accentSoft: '#FFF0F1',
    highlightBar: 'rgba(255, 64, 78, 0.16)',
    text: '#222222',
    muted: '#5E5E5E',
    border: '#F0E8E4',
    badgeBg: '#FF404E',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #2A1D24 0%, #4A2838 100%)',
    bentoVividBg: 'linear-gradient(145deg, #FF404E 0%, #FF785A 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #3617CE 0%, #7F6BE1 100%)',
    palette: ['#FFFBF7', '#FF404E', '#3617CE', '#FFF8F3', '#222222'],
    rationale: 'DESIGN.md v2.2 Page 7 [경쾌한 선물(멤버십 초대·파파고)] 기준: 따뜻한 흰 바탕 위 동적인 선물 무드와 부드러운 무광·유광 대비, 군더더기 없는 깔끔한 카드 구성을 적용했습니다.',
  },
  '강한 혜택': {
    name: '강한 혜택',
    bg: '#FFFFFF',
    altBg: '#F5F5F5',
    softBg: '#F2F4FF',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 72% 40%, rgba(255, 64, 78, 0.34) 0%, transparent 46%), linear-gradient(135deg, #0D0E14 0%, #171826 55%, #241222 100%)',
    heroText: '#FFFFFF',
    accent: '#FF404E',
    accent2: '#3617CE',
    accentSoft: '#FFF0F2',
    highlightBar: 'rgba(255, 64, 78, 0.18)',
    text: '#222222',
    muted: '#5E5E5E',
    border: '#EAECEF',
    badgeBg: '#FF404E',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #0F1018 0%, #23192D 100%)',
    bentoVividBg: 'linear-gradient(145deg, #FF404E 0%, #F5202F 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #3617CE 0%, #0F005B 100%)',
    palette: ['#0D0E14', '#FF404E', '#FFFFFF', '#F5F5F5', '#3617CE'],
    rationale: 'DESIGN.md v2.2 Page 7 [강한 혜택(블랙프라이데이·넾다세일)] 기준: 어두운 포스터형 KV에 강조색 하나를 집중하고, 본문에서는 빛을 걷어 금액과 버튼에만 강조색이 돋보이게 설계했습니다.',
  },
  '친절한 서비스': {
    name: '친절한 서비스',
    bg: '#FFFFFF',
    altBg: '#EFF3FF',
    softBg: '#F5F7FC',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 74% 36%, rgba(0, 126, 255, 0.16) 0%, transparent 48%), linear-gradient(135deg, #EFF3FF 0%, #FFFFFF 55%, #EEF6FF 100%)',
    heroText: '#161D39',
    accent: '#3649BF',
    accent2: '#007EFF',
    accentSoft: '#EBF2FF',
    highlightBar: 'rgba(0, 126, 255, 0.16)',
    text: '#161D39',
    muted: '#5E5E5E',
    border: '#E2E8F5',
    badgeBg: '#3649BF',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #161D39 0%, #283566 100%)',
    bentoVividBg: 'linear-gradient(145deg, #3649BF 0%, #007EFF 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #007EFF 0%, #0052CC 100%)',
    palette: ['#EFF3FF', '#161D39', '#3649BF', '#007EFF', '#FFFFFF'],
    rationale: 'DESIGN.md v2.2 Page 7 [친절한 서비스(에이닷·전자문서)] 기준: 제목과 서비스 기능의 축을 맞추고, 차분한 라이트 블루·화이트 면 위에 정보 가독성을 최우선으로 정리했습니다.',
  },
  '몰입감 있는 콘텐츠': {
    name: '몰입감 있는 콘텐츠',
    bg: '#0E1016',
    altBg: '#141722',
    softBg: '#191D2A',
    surface: '#1A1E2B',
    heroBg: 'radial-gradient(circle at 70% 35%, rgba(127, 107, 225, 0.28) 0%, transparent 50%), linear-gradient(145deg, #0A0B10 0%, #151824 55%, #201A33 100%)',
    heroText: '#FFFFFF',
    accent: '#7F6BE1',
    accent2: '#FF404E',
    accentSoft: '#25213A',
    highlightBar: 'rgba(127, 107, 225, 0.24)',
    text: '#F5F6FA',
    muted: '#A8AEBF',
    border: '#2A2F42',
    badgeBg: '#7F6BE1',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #141722 0%, #23283D 100%)',
    bentoVividBg: 'linear-gradient(145deg, #3617CE 0%, #7F6BE1 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #1E2438 0%, #111420 100%)',
    palette: ['#0A0B10', '#7F6BE1', '#FFFFFF', '#141722', '#2A2F42'],
    rationale: 'DESIGN.md v2.2 Page 7 [몰입감 있는 콘텐츠(네넷다이닝·스포티파이)] 기준: 어두운 배경과 사진 그림자를 자연스럽게 연결하고 장면 사이 여백으로 몰입감을 높였습니다.',
  },
  '풍성한 시즌 장면': {
    name: '풍성한 시즌 장면',
    bg: '#FFFFFF',
    altBg: '#F6F4FA',
    softBg: '#F2F5FC',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 76% 44%, rgba(127, 107, 225, 0.16) 0%, transparent 48%), linear-gradient(135deg, #F4F5FA 0%, #FAF8FF 52%, #EEF2FB 100%)',
    heroText: '#1A1C24',
    accent: '#3617CE',
    accent2: '#FF404E',
    accentSoft: '#F1EEFF',
    highlightBar: 'rgba(54, 23, 206, 0.15)',
    text: '#222222',
    muted: '#5E5E5E',
    border: '#E6E8F0',
    badgeBg: '#3617CE',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #0F005B 0%, #281B78 100%)',
    bentoVividBg: 'linear-gradient(145deg, #3617CE 0%, #7F6BE1 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #007EFF 0%, #002886 100%)',
    palette: ['#F4F5FA', '#3617CE', '#FF404E', '#F6F4FA', '#0F005B'],
    rationale: 'DESIGN.md v2.2 Page 7 [풍성한 시즌 장면(삼성 겨울 프로모션·BIG 멤버십데이)] 기준: 한 바닥을 공유하는 시즌 KV 무드에서 본문은 포인트 컬러와 여백만 남겨 정보와 경쟁하지 않도록 구성했습니다.',
  },
  'TDS 기본 가이드': {
    name: 'TDS 기본 가이드',
    bg: '#FFFFFF',
    altBg: '#FFF4F6',
    softBg: '#F3F6FF',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 26% 32%, rgba(92, 160, 255, 0.42) 0%, transparent 45%), radial-gradient(circle at 78% 24%, rgba(255, 64, 78, 0.25) 0%, transparent 42%), linear-gradient(135deg, #0D0636 0%, #24138F 46%, #4C3CE0 100%)',
    heroText: '#FFFFFF',
    accent: '#3617CE',
    accent2: '#FF404E',
    accentSoft: '#EFF4FF',
    highlightBar: 'rgba(255, 64, 78, 0.16)',
    text: '#111111',
    muted: '#5E5E5E',
    border: '#E5E8F0',
    badgeBg: '#FF404E',
    badgeText: '#FFFFFF',
    bentoDarkBg: 'linear-gradient(155deg, #090E24 0%, #172356 100%)',
    bentoVividBg: 'linear-gradient(145deg, #5B24FF 0%, #8E2DE2 55%, #C82BFF 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #007EFF 0%, #0052CC 100%)',
    palette: ['#3617CE', '#FF404E', '#007EFF', '#FFF4F6', '#0D0636'],
    rationale: 'T 다이렉트샵(shop.tworld.co.kr/exhibition) 실무 시안을 기반으로 스튜디오 글로우 KV, D-Day 타임라인, 플로팅 라인배너, 대비형 벤토 카드, 형광펜 가격 명세표로 완성도를 끌어올렸습니다.',
  },
  '트렌디 에디토리얼': {
    name: '트렌디 에디토리얼',
    bg: '#FCFBF9',
    altBg: '#F6EFEA',
    softBg: '#F3EEE8',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 22% 28%, rgba(235, 149, 112, 0.35) 0%, transparent 46%), linear-gradient(145deg, #1A1412 0%, #3B2821 55%, #6B4435 100%)',
    heroText: '#FAF7F2',
    accent: '#C8522A',
    accent2: '#E07A5F',
    accentSoft: '#FCEEE8',
    highlightBar: 'rgba(200, 82, 42, 0.16)',
    text: '#1A1614',
    muted: '#665E58',
    border: '#EAE2DA',
    badgeBg: '#F2D3C2',
    badgeText: '#2A1A14',
    bentoDarkBg: 'linear-gradient(155deg, #1E1715 0%, #3D2B24 100%)',
    bentoVividBg: 'linear-gradient(145deg, #B8431D 0%, #E07A5F 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #4A3830 0%, #2B201B 100%)',
    palette: ['#1A1412', '#C8522A', '#F2D3C2', '#F6EFEA', '#FFFFFF'],
    rationale: '에디토리얼 스튜디오 조명과 웜 아이보리·블러시 틴트 섹션 전환, 대비형 벤토 그리드로 매거진 화보 같은 프리미엄 기획전 무드를 연출했습니다.',
  },
  '팝 & 키치': {
    name: '팝 & 키치',
    bg: '#FFFDF7',
    altBg: '#F7F0FF',
    softBg: '#EEF8FF',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 25% 25%, rgba(216, 255, 62, 0.32) 0%, transparent 40%), linear-gradient(135deg, #4C1DFF 0%, #9E22FF 54%, #FF2A8D 100%)',
    heroText: '#FFFFFF',
    accent: '#FF2A8D',
    accent2: '#5B2EFF',
    accentSoft: '#FFE8F4',
    highlightBar: 'rgba(255, 42, 141, 0.18)',
    text: '#141124',
    muted: '#5D5875',
    border: '#E5DFF5',
    badgeBg: '#D8FF3E',
    badgeText: '#141124',
    bentoDarkBg: 'linear-gradient(155deg, #15102E 0%, #2C1E6B 100%)',
    bentoVividBg: 'linear-gradient(145deg, #FF2A8D 0%, #FF6B4A 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #4C1DFF 0%, #00A3FF 100%)',
    palette: ['#4C1DFF', '#FF2A8D', '#D8FF3E', '#F7F0FF', '#141124'],
    rationale: '네온 퍼플-마젠타 스튜디오 글로우와 라임 뱃지, 기울어진 플로팅 태그 벤토 카드로 참여형 이벤트의 경쾌한 에너지를 극대화했습니다.',
  },
  '럭셔리 다크': {
    name: '럭셔리 다크',
    bg: '#0C0D12',
    altBg: '#12141C',
    softBg: '#171A24',
    surface: '#181B24',
    heroBg: 'radial-gradient(circle at 24% 30%, rgba(212, 175, 106, 0.28) 0%, transparent 45%), linear-gradient(150deg, #07080B 0%, #171A26 55%, #272014 100%)',
    heroText: '#F8F4EC',
    accent: '#D4AF6A',
    accent2: '#F0CF8E',
    accentSoft: '#252016',
    highlightBar: 'rgba(212, 175, 106, 0.24)',
    text: '#F5F2EB',
    muted: '#A39F96',
    border: '#2B2F3C',
    badgeBg: '#D4AF6A',
    badgeText: '#11100E',
    bentoDarkBg: 'linear-gradient(155deg, #12141E 0%, #1F2333 100%)',
    bentoVividBg: 'linear-gradient(145deg, #6E5424 0%, #B89146 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #1E2438 0%, #111420 100%)',
    palette: ['#0C0D12', '#181B24', '#D4AF6A', '#F8F4EC', '#2B2F3C'],
    rationale: '딥 옵시디언 스튜디오 배경 위에 샴페인 골드 글로우와 정제된 프라이빗 명세서 카드로 하이엔드 VIP 아카이브 무드를 완성했습니다.',
  },
  '클린 미니멀': {
    name: '클린 미니멀',
    bg: '#FFFFFF',
    altBg: '#F4F7FC',
    softBg: '#EDF3FF',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 26% 32%, rgba(56, 189, 248, 0.35) 0%, transparent 45%), linear-gradient(140deg, #0B142C 0%, #163168 55%, #1D5BFF 100%)',
    heroText: '#FFFFFF',
    accent: '#1D5BFF',
    accent2: '#0EA5E9',
    accentSoft: '#EBF2FF',
    highlightBar: 'rgba(29, 91, 255, 0.14)',
    text: '#0F172A',
    muted: '#5B677A',
    border: '#E2E8F0',
    badgeBg: '#38BDF8',
    badgeText: '#082F49',
    bentoDarkBg: 'linear-gradient(155deg, #0F172A 0%, #1E293B 100%)',
    bentoVividBg: 'linear-gradient(145deg, #1D5BFF 0%, #0EA5E9 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #2563EB 0%, #1E40AF 100%)',
    palette: ['#0B142C', '#1D5BFF', '#38BDF8', '#F4F7FC', '#FFFFFF'],
    rationale: '클린 화이트와 코발트 블루 글로우, 명확한 벤토 위계로 혜택과 가격 비교 정보를 가장 빠르고 신뢰감 있게 스캔할 수 있게 설계했습니다.',
  },
  '페스티벌/세일': {
    name: '페스티벌/세일',
    bg: '#FFFFFF',
    altBg: '#FFF4F3',
    softBg: '#FFF8EC',
    surface: '#FFFFFF',
    heroBg: 'radial-gradient(circle at 25% 28%, rgba(255, 230, 0, 0.3) 0%, transparent 42%), linear-gradient(140deg, #B80F28 0%, #FF2F44 55%, #FF7A1A 100%)',
    heroText: '#FFFFFF',
    accent: '#E81C34',
    accent2: '#FF6B00',
    accentSoft: '#FFE8EB',
    highlightBar: 'rgba(232, 28, 52, 0.16)',
    text: '#1D1214',
    muted: '#6C5A5D',
    border: '#F3D6D9',
    badgeBg: '#FFE600',
    badgeText: '#1D1214',
    bentoDarkBg: 'linear-gradient(155deg, #240B10 0%, #521320 100%)',
    bentoVividBg: 'linear-gradient(145deg, #E81C34 0%, #FF6B00 100%)',
    bentoBlueBg: 'linear-gradient(145deg, #FF4D2E 0%, #C8102E 100%)',
    palette: ['#E81C34', '#FF6B00', '#FFE600', '#FFF4F3', '#FFFFFF'],
    rationale: '강렬한 레드-오렌지 스튜디오 히어로와 옐로우 뱃지, 형광펜 특가 강조로 할인율과 마감 긴박감을 극대화한 커머스 페스타 스타일입니다.',
  },
};

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickTheme(specText, requestedMood) {
  if (requestedMood && THEMES[requestedMood]) {
    return THEMES[requestedMood];
  }
  const lower = specText.toLowerCase();
  if (lower.includes('티다') || lower.includes('다이렉트') || lower.includes('갤럭시') || lower.includes('아이폰') || lower.includes('galaxy') || lower.includes('iphone')) {
    return THEMES['TDS 기본 가이드'];
  }
  if (lower.includes('vip') || lower.includes('블랙') || lower.includes('프라이빗') || lower.includes('럭셔리') || lower.includes('시크릿')) {
    return THEMES['럭셔리 다크'];
  }
  if (lower.includes('드로우') || lower.includes('100원') || lower.includes('팝') || lower.includes('콜라보') || lower.includes('키치')) {
    return THEMES['팝 & 키치'];
  }
  if (lower.includes('뷰티') || lower.includes('글로우') || lower.includes('에디토리얼')) {
    return THEMES['트렌디 에디토리얼'];
  }
  if (lower.includes('특가') || lower.includes('타임딜') || lower.includes('세일') || lower.includes('페스타')) {
    return THEMES['페스티벌/세일'];
  }
  return THEMES['TDS 기본 가이드'];
}

function parseSpecSections(specText) {
  const lines = specText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections = [];
  let current = { title: '히어로', items: [] };
  for (const line of lines) {
    if (line.startsWith('# ')) {
      current.docTitle = line.replace(/^#\s*/, '').replace(/^피그마 기획서:\s*/, '');
      continue;
    }
    if (line.startsWith('선택된 프레임:')) continue;
    if (line.startsWith('## ')) {
      if (current.items.length > 0) sections.push(current);
      current = { title: line.replace(/^##\s*/, '').replace(/^\[[^\]]+\]\s*/, ''), items: [] };
      continue;
    }
    current.items.push(line.replace(/^-\s*/, ''));
  }
  if (current.items.length > 0) sections.push(current);
  return sections.length ? sections : [{ title: '이벤트 안내', items: lines }];
}

function stripTag(line) {
  return line.replace(/^\[(제목|소제목|기획자 메모|안내\/캡션)\]\s*/, '').trim();
}

function renderTwoToneTitle(titleText) {
  const words = titleText.trim().split(/\s+/);
  if (words.length <= 2) return escapeHtml(titleText);
  const splitIdx = Math.ceil(words.length / 2);
  const first = words.slice(0, splitIdx).join(' ');
  const second = words.slice(splitIdx).join(' ');
  return `${escapeHtml(first)} <span class="ev-accent-word">${escapeHtml(second)}</span>`;
}

function buildHeroArtworkSvg(theme) {
  return `<svg class="ev-kv-art" viewBox="0 0 320 280" width="320" height="280" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="kvGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#3617CE" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="starMain" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7DD3FC"/>
      <stop offset="50%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="${theme.accent}"/>
    </linearGradient>
    <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#C7D2FE" stop-opacity="0.72"/>
    </linearGradient>
  </defs>
  <circle cx="160" cy="145" r="118" fill="url(#kvGlow)"/>
  <path d="M90 175 L160 142 L230 175 L208 242 L160 262 L112 242 Z" fill="url(#boxGrad)" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>
  <path d="M160 142 L160 262" stroke="rgba(99,102,241,0.35)" stroke-width="2"/>
  <path d="M182 28 C186 78 202 98 250 108 C202 118 186 138 182 188 C178 138 162 118 114 108 C162 98 178 78 182 28 Z" fill="url(#starMain)"/>
  <path d="M104 64 C106 84 114 92 134 96 C114 100 106 108 104 128 C102 108 94 100 74 96 C94 92 102 84 104 64 Z" fill="#67E8F9"/>
  <path d="M116 126 C119 152 128 162 154 168 C128 174 119 184 116 210 C113 184 104 174 78 168 C104 162 113 152 116 126 Z" fill="${theme.badgeBg}"/>
</svg>`;
}

function buildProductIllustrationSvg(name, idx, theme) {
  const lower = name.toLowerCase();
  const isPhone = /(galaxy|iphone|폰|폴드|플립|울트라|프로|ultra|pro|fold|flip|단말)/i.test(lower);
  const isBeauty = /(크림|앰플|세럼|마스크|쿠션|립|토너|뷰티)/i.test(lower);
  const accentColors = ['#3617CE', '#007EFF', '#FF404E', '#7F6BE1'];
  const c = accentColors[idx % accentColors.length];

  if (isPhone) {
    return `<svg viewBox="0 0 180 180" width="160" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="162" rx="48" ry="9" fill="rgba(15,23,42,0.14)"/>
      <rect x="48" y="16" width="84" height="142" rx="18" fill="#181A24" stroke="#3B3F54" stroke-width="2.5"/>
      <rect x="54" y="22" width="72" height="130" rx="13" fill="url(#phGrad${idx})"/>
      <defs>
        <linearGradient id="phGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c}" stop-opacity="0.9"/>
          <stop offset="55%" stop-color="#1E293B"/>
          <stop offset="100%" stop-color="#93C5FD" stop-opacity="0.85"/>
        </linearGradient>
      </defs>
      <rect x="76" y="28" width="28" height="5" rx="2.5" fill="rgba(255,255,255,0.45)"/>
      <circle cx="90" cy="86" r="24" fill="rgba(255,255,255,0.16)"/>
      <path d="M90 66 C92 78 96 84 108 86 C96 88 92 94 90 106 C88 94 84 88 72 86 C84 84 88 78 90 66 Z" fill="#FFFFFF" fill-opacity="0.92"/>
    </svg>`;
  }

  if (isBeauty) {
    return `<svg viewBox="0 0 180 180" width="160" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="160" rx="46" ry="9" fill="rgba(15,23,42,0.12)"/>
      <rect x="68" y="26" width="44" height="26" rx="8" fill="#E7DFD6"/>
      <rect x="50" y="50" width="80" height="104" rx="22" fill="url(#btGrad${idx})" stroke="rgba(255,255,255,0.8)" stroke-width="2"/>
      <defs>
        <linearGradient id="btGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="${theme.accentSoft}"/>
        </linearGradient>
      </defs>
      <rect x="64" y="84" width="52" height="34" rx="8" fill="${theme.accent}" fill-opacity="0.14"/>
      <circle cx="90" cy="101" r="10" fill="${theme.accent}"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 180 180" width="160" height="160" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="90" cy="160" rx="50" ry="9" fill="rgba(15,23,42,0.14)"/>
    <rect x="42" y="54" width="96" height="96" rx="22" fill="url(#gfGrad${idx})"/>
    <defs>
      <linearGradient id="gfGrad${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c}"/>
        <stop offset="100%" stop-color="${theme.accent2 || theme.accent}"/>
      </linearGradient>
    </defs>
    <rect x="82" y="54" width="16" height="96" fill="rgba(255,255,255,0.32)"/>
    <rect x="42" y="92" width="96" height="16" fill="rgba(255,255,255,0.32)"/>
    <circle cx="78" cy="44" r="14" stroke="${c}" stroke-width="7" fill="none"/>
    <circle cx="102" cy="44" r="14" stroke="${c}" stroke-width="7" fill="none"/>
  </svg>`;
}

export function generateLocalEventPage({
  specText,
  mood,
  canvasWidth = 1920,
  contentWidth = 1180,
  layoutMode = 'pc-full',
  priority = 'pc',
  customPrompt = '',
}) {
  const theme = pickTheme(`${specText} ${customPrompt}`, mood);
  const sections = parseSpecSections(specText);
  const isDark = theme.name === '럭셔리 다크';
  const isPcBoxed = layoutMode === 'pc-boxed';
  const innerW = 1180;

  const heroSec = sections[0] || { title: 'EVENT', items: [] };
  const heroHeading = stripTag(heroSec.items.find((l) => l.startsWith('[제목]')) || heroSec.items[0] || 'SPECIAL EVENT');
  const heroSub = stripTag(heroSec.items.find((l) => l.startsWith('[소제목]')) || heroSec.items[1] || '지금만 만날 수 있는 특별한 혜택을 확인하세요.');
  const heroMeta = heroSec.items
    .filter((l) => !l.startsWith('[제목]') && !l.startsWith('[소제목]') && !l.toLowerCase().includes('cta') && !l.startsWith('[기획자 메모]'))
    .map(stripTag);
  const ctaLine = heroSec.items.find((l) => l.toLowerCase().includes('cta'));
  const heroCta = ctaLine ? ctaLine.replace(/^.*?(?:cta|버튼)\s*[:：]\s*/i, '').trim() : '혜택 바로 받기';
  const periodLine = heroMeta.find((m) => /(기간|일정|\d{4}|\d{1,2}월)/.test(m)) || heroMeta[0] || '한정 기간 스페셜 프로모션';
  const highlightBannerLine = heroMeta.find((m) => m !== periodLine) || heroSub;

  const bodySectionsHtml = sections
    .slice(1)
    .map((sec, idx) => {
      const secHeading = stripTag(sec.items.find((l) => l.startsWith('[제목]')) || sec.title);
      const cleanItems = sec.items
        .filter((l) => !l.startsWith('[제목]') && !l.startsWith('[기획자 메모]'))
        .map(stripTag);
      const lowerTitle = (sec.title + ' ' + secHeading).toLowerCase();

      // 유의사항 (TDS 공식 컴포넌트에서 처리하지만 raw HTML용도 유지)
      if (lowerTitle.includes('유의') || lowerTitle.includes('확인') || lowerTitle.includes('안내')) {
        return `
    <section class="ev-section ev-notice" data-section="notice-${idx}">
      <div class="ev-inner">
        <div class="ev-notice-box">
          <h3 class="ev-notice-title">${escapeHtml(secHeading)}</h3>
          <ul class="ev-notice-list">
            ${cleanItems.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>`;
      }

      // 혜택 / 쿠폰 → T 다이렉트샵 스타일 대비형 벤토 카드 그리드 + 플로팅 태그
      if (lowerTitle.includes('쿠폰') || lowerTitle.includes('혜택') || lowerTitle.includes('특권')) {
        const cardStyles = ['ev-bento-dark', 'ev-bento-light', 'ev-bento-vivid'];
        return `
    <section class="ev-section ev-section-white" data-section="benefit-${idx}">
      <div class="ev-inner">
        <div class="ev-sec-head">
          <div class="ev-sec-icon">✦</div>
          <p class="ev-sec-sub">SPECIAL BENEFIT 0${idx + 1}</p>
          <h2 class="ev-sec-title">${renderTwoToneTitle(secHeading)}</h2>
        </div>

        <div class="ev-bento-grid">
          ${cleanItems
            .map((item, cIdx) => {
              const parts = item.split(/[:：]/);
              const label = parts.length > 1 ? parts[0].trim() : `BENEFIT 0${cIdx + 1}`;
              const desc = parts.length > 1 ? parts.slice(1).join(':').trim() : item;
              const highlightMatch = desc.match(/(\d+[%％]|\d{1,3}(?:,\d{3})+원|최대\s*\d+만\s*원|무료배송|100%)/);
              const bigValue = highlightMatch ? highlightMatch[1] : `SPECIAL 0${cIdx + 1}`;
              const variant = cardStyles[cIdx % cardStyles.length];
              return `
          <div class="ev-bento-card ${variant}">
            <div class="ev-bento-top">
              <span class="ev-bento-tag">${escapeHtml(label)}</span>
              <div class="ev-bento-val">${escapeHtml(bigValue)}</div>
              <p class="ev-bento-desc">${escapeHtml(desc)}</p>
            </div>
            <div class="ev-bento-footer">
              <span class="ev-bento-pill">혜택 받기 ›</span>
            </div>
          </div>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
      }

      // 추천 상품 / 단말기 / 라인업 → T 다이렉트샵 추천 휴대폰 명세서 스타일 + SVG 제품 목업
      if (
        lowerTitle.includes('상품') ||
        lowerTitle.includes('휴대폰') ||
        lowerTitle.includes('베스트') ||
        lowerTitle.includes('라인업') ||
        lowerTitle.includes('아카이브') ||
        lowerTitle.includes('특가') ||
        cleanItems.some((it) => it.includes('|') || it.includes('->'))
      ) {
        return `
    <section class="ev-section ev-section-tint" data-section="products-${idx}">
      <div class="ev-inner">
        <div class="ev-sec-head">
          <div class="ev-sec-icon">★</div>
          <p class="ev-sec-sub">T DIRECT SHOP CURATION</p>
          <h2 class="ev-sec-title">${renderTwoToneTitle(secHeading)}</h2>
          <div class="ev-callout-box">
            <span class="ev-callout-tag">✦ 혜택 적용 안내 ✦</span>
            <p class="ev-callout-text">기획전 단독 쿠폰 및 온라인 추가 할인 혜택이 적용된 대표 추천 라인업입니다.</p>
          </div>
        </div>

        <div class="ev-product-grid">
          ${cleanItems
            .map((item, pIdx) => {
              const segs = item.split('|').map((s) => s.trim());
              const rawName = (segs[0] || item).replace(/^(상품\d+|DAY\s*\d+[^:]*)\s*[:：]\s*/i, '').trim();
              const dayTagMatch = (segs[0] || '').match(/^(DAY\s*\d+(?:\s*\([^)]+\))?)/i);
              const priceSeg = segs[1] || '';
              const badgeText = segs[2] || (dayTagMatch ? dayTagMatch[1] : `PICK 0${pIdx + 1}`);
              const arrowParts = priceSeg.split(/->|→/).map((s) => s.trim());
              const origPrice = arrowParts.length > 1 ? arrowParts[0] : '';
              const salePriceRaw = arrowParts.length > 1 ? arrowParts[1] : priceSeg;
              const parenMatch = salePriceRaw.match(/\(([^)]+)\)/);
              const discountNote = parenMatch ? parenMatch[1] : '온라인 단독 추가 혜택';
              const cleanSalePrice = salePriceRaw.replace(/\([^)]+\)/g, '').trim() || salePriceRaw;

              return `
          <article class="ev-product-card">
            <div class="ev-product-stage">
              <span class="ev-product-badge">${escapeHtml(badgeText)}</span>
              ${buildProductIllustrationSvg(rawName, pIdx, theme)}
            </div>
            <div class="ev-product-body">
              <h3 class="ev-product-name">${escapeHtml(rawName)}</h3>
              <div class="ev-price-receipt">
                ${
                  origPrice
                    ? `<div class="ev-receipt-row"><span class="ev-r-label">정상가/출고가</span><span class="ev-r-orig">${escapeHtml(origPrice)}</span></div>`
                    : ''
                }
                <div class="ev-receipt-row">
                  <span class="ev-r-highlight">✦ ${escapeHtml(discountNote)}</span>
                </div>
                <div class="ev-receipt-divider"></div>
                <div class="ev-receipt-total">
                  <span class="ev-r-total-label">예상 혜택가</span>
                  <span class="ev-r-total-val">${escapeHtml(cleanSalePrice)}</span>
                </div>
              </div>
              <a class="ev-card-cta" href="#buy-${pIdx + 1}">구매하기</a>
            </div>
          </article>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
      }

      // 참여 방법 / STEP / 사은품 섹션
      const secCtaLine = cleanItems.find((l) => l.toLowerCase().startsWith('cta'));
      const normalItems = cleanItems.filter((l) => !l.toLowerCase().startsWith('cta'));

      return `
    <section class="ev-section ev-section-soft" data-section="steps-${idx}">
      <div class="ev-inner">
        <div class="ev-sec-head">
          <div class="ev-sec-icon">⚡</div>
          <p class="ev-sec-sub">HOW TO JOIN</p>
          <h2 class="ev-sec-title">${renderTwoToneTitle(secHeading)}</h2>
        </div>
        <div class="ev-step-list">
          ${normalItems
            .map((item, sIdx) => {
              const parts = item.split(/[:：]/);
              const title = parts.length > 1 ? parts[0].trim() : `STEP 0${sIdx + 1}`;
              const body = parts.length > 1 ? parts.slice(1).join(':').trim() : item;
              return `
          <div class="ev-step-card">
            <div class="ev-step-badge">STEP 0${sIdx + 1}</div>
            <div class="ev-step-title">${escapeHtml(title)}</div>
            <p class="ev-step-desc">${escapeHtml(body)}</p>
          </div>`;
            })
            .join('')}
        </div>
        ${
          secCtaLine
            ? `<div class="ev-inline-cta-wrap"><a class="ev-cta-btn" href="#event-action">${escapeHtml(
                secCtaLine.replace(/^cta\s*[:：]\s*/i, '')
              )} ›</a></div>`
            : ''
        }
      </div>
    </section>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heroHeading)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif;
      background: ${isPcBoxed ? '#FFFFFF' : theme.bg};
      color: ${theme.text};
      line-height: 1.45;
      letter-spacing: -0.02em;
      -webkit-font-smoothing: antialiased;
    }
    .ev-page { width: 100%; max-width: 1920px; margin: 0 auto; background: ${isPcBoxed ? '#FFFFFF' : theme.bg}; overflow: hidden; }
    .ev-boxed-wrap { width: ${isPcBoxed ? `${innerW}px` : '100%'}; max-width: ${isPcBoxed ? `${innerW}px` : '100%'}; margin: 0 auto; background: ${theme.bg}; overflow: hidden; }
    .ev-inner { width: ${isPcBoxed ? '100%' : `${innerW}px`}; max-width: ${innerW}px; margin: 0 auto; padding: 0 60px; }

    /* Hero KV */
    .ev-hero {
      width: 100%;
      background: ${theme.heroBg};
      color: ${theme.heroText};
      padding: 92px 0 88px;
      position: relative;
      overflow: hidden;
    }
    .ev-hero-grid {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 48px;
    }
    .ev-hero-copy { flex: 1; text-align: left; }
    .ev-hero-visual { width: 320px; flex-shrink: 0; display: flex; justify-content: center; }
    .ev-hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: ${theme.badgeBg};
      color: ${theme.badgeText};
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 8px 18px;
      border-radius: 999px;
      margin-bottom: 22px;
      box-shadow: 0 8px 22px rgba(0,0,0,0.22);
    }
    .ev-hero-title {
      font-size: 56px;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: -0.03em;
      margin-bottom: 18px;
      word-break: keep-all;
    }
    .ev-hero-sub {
      font-size: 21px;
      opacity: 0.9;
      line-height: 1.48;
      margin-bottom: 26px;
      word-break: keep-all;
    }
    .ev-hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 34px;
    }
    .ev-hero-pill {
      background: rgba(255,255,255,0.14);
      border: 1px solid rgba(255,255,255,0.28);
      color: ${theme.heroText};
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 999px;
    }
    .ev-cta-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: #FFFFFF;
      color: #111111;
      font-size: 18px;
      font-weight: 800;
      padding: 17px 38px;
      border-radius: 999px;
      text-decoration: none;
      box-shadow: 0 14px 32px rgba(0,0,0,0.25);
    }

    /* D-Day Timeline + Floating Line Banner (TDS Signature) */
    .ev-ribbon-section {
      background: ${theme.bg};
      padding: 44px 0 16px;
    }
    .ev-timebar {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 22px;
    }
    .ev-timebar-track {
      flex: 1;
      height: 8px;
      background: ${isDark ? '#232635' : '#EBEEF5'};
      border-radius: 999px;
      overflow: hidden;
    }
    .ev-timebar-fill {
      width: 34%;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, ${theme.accent2 || theme.accent}, ${theme.accent});
    }
    .ev-timebar-right { text-align: right; flex-shrink: 0; }
    .ev-timebar-label { font-size: 11px; color: ${theme.muted}; font-weight: 600; }
    .ev-timebar-dday { font-size: 20px; font-weight: 900; color: ${theme.accent}; letter-spacing: -0.02em; }

    .ev-line-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 24px 40px;
      border-radius: 999px;
      background: ${isDark ? 'linear-gradient(90deg, #1A1E2E, #231F3A)' : 'linear-gradient(90deg, #F4F7FF 0%, #FFFFFF 48%, #F3F0FF 100%)'};
      border: 1px solid ${theme.border};
      box-shadow: 0 14px 36px rgba(54, 23, 206, 0.08);
    }
    .ev-line-badge {
      background: ${theme.accent};
      color: ${isDark ? '#11100E' : '#FFFFFF'};
      font-size: 13px;
      font-weight: 800;
      padding: 8px 16px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .ev-line-copy { flex: 1; text-align: center; }
    .ev-line-main { font-size: 22px; font-weight: 900; color: ${theme.text}; margin-bottom: 3px; word-break: keep-all; }
    .ev-line-main strong { color: ${theme.accent}; }
    .ev-line-sub { font-size: 14px; color: ${theme.muted}; word-break: keep-all; }
    .ev-line-tags { display: flex; gap: 6px; flex-shrink: 0; }
    .ev-mini-ticket {
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 800;
      color: #FFFFFF;
      transform: rotate(-4deg);
    }
    .ev-mini-ticket.t1 { background: ${theme.accent}; }
    .ev-mini-ticket.t2 { background: #03C75A; transform: rotate(4deg); }

    /* Sections */
    .ev-section { width: 100%; padding: 84px 0; }
    .ev-section-white { background: ${theme.bg}; }
    .ev-section-tint { background: ${theme.altBg}; }
    .ev-section-soft { background: ${theme.softBg}; }

    .ev-sec-head { text-align: center; margin-bottom: 48px; }
    .ev-sec-icon {
      width: 48px;
      height: 48px;
      margin: 0 auto 14px;
      border-radius: 16px;
      background: ${theme.accentSoft};
      color: ${theme.accent};
      font-size: 22px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 20px rgba(54, 23, 206, 0.1);
    }
    .ev-sec-sub {
      font-size: 15px;
      font-weight: 700;
      color: ${theme.muted};
      margin-bottom: 6px;
      letter-spacing: 0.04em;
    }
    .ev-sec-title {
      font-size: 40px;
      font-weight: 900;
      letter-spacing: -0.03em;
      color: ${theme.text};
      word-break: keep-all;
    }
    .ev-accent-word { color: ${theme.accent2 || theme.accent}; }

    .ev-callout-box {
      max-width: 780px;
      margin: 24px auto 0;
      padding: 18px 28px;
      border-radius: 18px;
      background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.82)'};
      border: 1px solid ${isDark ? '#2A2F3D' : 'rgba(255, 64, 78, 0.16)'};
      box-shadow: 0 10px 26px rgba(255, 64, 78, 0.06);
    }
    .ev-callout-tag {
      display: inline-block;
      font-size: 13px;
      font-weight: 800;
      color: ${theme.accent2 || theme.accent};
      margin-bottom: 4px;
    }
    .ev-callout-text { font-size: 15px; color: ${theme.muted}; word-break: keep-all; }

    /* Bento Benefit Grid (TDS Brand Hall Style) */
    .ev-bento-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .ev-bento-card {
      border-radius: 28px;
      padding: 34px 28px 28px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 290px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }
    .ev-bento-dark { background: ${theme.bentoDarkBg}; color: #FFFFFF; }
    .ev-bento-light { background: ${theme.surface}; color: ${theme.text}; border: 1px solid ${theme.border}; }
    .ev-bento-vivid { background: ${theme.bentoVividBg}; color: #FFFFFF; }
    .ev-bento-tag {
      display: inline-block;
      font-size: 12px;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 16px;
      background: rgba(255,255,255,0.16);
    }
    .ev-bento-light .ev-bento-tag { background: ${theme.accentSoft}; color: ${theme.accent}; }
    .ev-bento-val { font-size: 32px; font-weight: 900; letter-spacing: -0.03em; margin-bottom: 12px; line-height: 1.2; word-break: keep-all; }
    .ev-bento-desc { font-size: 15px; line-height: 1.5; opacity: 0.88; word-break: keep-all; }
    .ev-bento-light .ev-bento-desc { color: ${theme.muted}; opacity: 1; }
    .ev-bento-footer { margin-top: 26px; }
    .ev-bento-pill {
      display: inline-block;
      padding: 9px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 800;
      background: rgba(255,255,255,0.2);
      color: #FFFFFF;
    }
    .ev-bento-light .ev-bento-pill { background: ${theme.accent}; color: ${isDark ? '#11100E' : '#FFFFFF'}; }

    /* Product Cards (TDS Flagship Receipt Style) */
    .ev-product-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
    }
    .ev-product-card {
      background: ${theme.surface};
      border: 1px solid ${theme.border};
      border-radius: 28px;
      padding: 32px;
      box-shadow: 0 20px 48px rgba(15, 23, 42, 0.06);
      display: flex;
      flex-direction: column;
    }
    .ev-product-stage {
      height: 210px;
      border-radius: 20px;
      background: ${isDark ? 'radial-gradient(circle at 50% 45%, #262B3D, #151822)' : 'radial-gradient(circle at 50% 45%, #F8FAFF 0%, #EEF1F8 100%)'};
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
    }
    .ev-product-badge {
      position: absolute;
      top: 16px;
      left: 16px;
      background: ${theme.accent2 || theme.accent};
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 800;
      padding: 6px 13px;
      border-radius: 999px;
    }
    .ev-product-body { flex: 1; display: flex; flex-direction: column; }
    .ev-product-name {
      font-size: 24px;
      font-weight: 900;
      text-align: center;
      margin-bottom: 20px;
      color: ${theme.text};
      word-break: keep-all;
    }
    .ev-price-receipt {
      background: ${isDark ? '#12151E' : '#FAFBFD'};
      border-radius: 16px;
      padding: 18px 20px;
      margin-bottom: 22px;
      flex: 1;
    }
    .ev-receipt-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font-size: 14px;
    }
    .ev-r-label { color: ${theme.muted}; font-weight: 600; }
    .ev-r-orig { color: ${theme.muted}; text-decoration: line-through; }
    .ev-r-highlight {
      display: inline-block;
      font-size: 14px;
      font-weight: 800;
      color: ${theme.accent2 || theme.accent};
      background: linear-gradient(transparent 55%, ${theme.highlightBar} 55%);
      padding: 0 4px;
    }
    .ev-receipt-divider { height: 1px; background: ${theme.border}; margin: 12px 0; }
    .ev-receipt-total { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .ev-r-total-label { font-size: 15px; font-weight: 800; color: ${theme.text}; }
    .ev-r-total-val { font-size: 24px; font-weight: 900; color: ${theme.accent}; letter-spacing: -0.02em; }
    .ev-card-cta {
      display: block;
      width: 100%;
      text-align: center;
      background: ${isDark ? theme.accent : '#111111'};
      color: ${isDark ? '#11100E' : '#FFFFFF'};
      font-size: 16px;
      font-weight: 800;
      padding: 16px 24px;
      border-radius: 999px;
      text-decoration: none;
    }

    /* Steps */
    .ev-step-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .ev-step-card {
      background: ${theme.surface};
      border: 1px solid ${theme.border};
      border-radius: 24px;
      padding: 28px 24px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
    }
    .ev-step-badge {
      display: inline-block;
      background: ${theme.accent};
      color: ${isDark ? '#11100E' : '#FFFFFF'};
      font-size: 12px;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .ev-step-title { font-size: 19px; font-weight: 800; margin-bottom: 8px; color: ${theme.text}; }
    .ev-step-desc { font-size: 15px; color: ${theme.muted}; line-height: 1.5; word-break: keep-all; }
    .ev-inline-cta-wrap { text-align: center; margin-top: 36px; }
    .ev-inline-cta-wrap .ev-cta-btn { background: ${theme.accent}; color: ${isDark ? '#11100E' : '#FFFFFF'}; }

    /* Fallback Notice */
    .ev-notice { padding: 80px 0; background: ${theme.bg}; }
    .ev-notice-box { background: ${isDark ? '#14161B' : '#FFFFFF'}; border: 1px solid ${isDark ? '#2A2D36' : '#CCCCCC'}; padding: 52px 44px; }
    .ev-notice-title { font-size: 28px; font-weight: 800; padding-bottom: 20px; margin-bottom: 24px; border-bottom: 2px solid ${isDark ? '#F3F1ED' : '#000000'}; }
    .ev-notice-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
    .ev-notice-list li { font-size: 16px; color: ${isDark ? '#A8A59E' : '#5E5E5E'}; padding-left: 16px; position: relative; word-break: keep-all; }
    .ev-notice-list li::before { content: "-"; position: absolute; left: 0; }

    /* === 모바일 720px 자동 변환 (TDS MO 가이드: 좌우 40px, 실콘텐츠 640px) === */
    @media (max-width: 768px) {
      .ev-page { max-width: 720px; }
      .ev-boxed-wrap { width: 100% !important; }
      .ev-inner { width: 100% !important; padding: 0 40px; }
      .ev-hero { padding: 72px 0 68px; }
      .ev-hero-grid { flex-direction: column; text-align: center; gap: 32px; }
      .ev-hero-copy { text-align: center; }
      .ev-hero-meta { justify-content: center; }
      .ev-hero-badge { font-size: 17px; padding: 10px 22px; }
      .ev-hero-title { font-size: 48px; }
      .ev-hero-sub { font-size: 23px; }
      .ev-hero-pill { font-size: 17px; padding: 9px 18px; }
      .ev-cta-btn { font-size: 22px; padding: 20px 44px; }
      .ev-line-banner { flex-direction: column; border-radius: 28px; padding: 28px 24px; gap: 14px; }
      .ev-line-main { font-size: 25px; }
      .ev-line-sub { font-size: 18px; }
      .ev-section { padding: 72px 0; }
      .ev-sec-title { font-size: 38px; }
      .ev-callout-text { font-size: 18px; }
      .ev-bento-grid { grid-template-columns: 1fr; gap: 18px; }
      .ev-bento-card { min-height: auto; padding: 32px 28px; }
      .ev-bento-val { font-size: 36px; }
      .ev-bento-desc { font-size: 20px; }
      .ev-product-grid { grid-template-columns: 1fr; gap: 24px; }
      .ev-product-name { font-size: 28px; }
      .ev-receipt-row { font-size: 18px; }
      .ev-r-highlight { font-size: 18px; }
      .ev-r-total-label { font-size: 19px; }
      .ev-r-total-val { font-size: 30px; }
      .ev-card-cta { font-size: 21px; padding: 20px 28px; }
      .ev-step-list { grid-template-columns: 1fr; gap: 16px; }
      .ev-step-title { font-size: 23px; }
      .ev-step-desc { font-size: 19px; }
    }
  </style>
</head>
<body>
  <main class="ev-page">
    <div class="ev-boxed-wrap">
      <header class="ev-hero" data-section="hero">
        <div class="ev-inner">
          <div class="ev-hero-grid">
            <div class="ev-hero-copy">
              <div class="ev-hero-badge">✦ ${escapeHtml(theme.name)} · SPECIAL PROMOTION</div>
              <h1 class="ev-hero-title">${escapeHtml(heroHeading)}</h1>
              <p class="ev-hero-sub">${escapeHtml(heroSub)}</p>
              <div class="ev-hero-meta">
                ${heroMeta.slice(0, 3).map((m) => `<span class="ev-hero-pill">${escapeHtml(m)}</span>`).join('')}
              </div>
              <a class="ev-cta-btn" href="#event-cta">${escapeHtml(heroCta)} ›</a>
            </div>
            <div class="ev-hero-visual">
              ${buildHeroArtworkSvg(theme)}
            </div>
          </div>
        </div>
      </header>

      <section class="ev-ribbon-section" data-section="line-banner">
        <div class="ev-inner">
          <div class="ev-timebar">
            <div class="ev-timebar-track"><div class="ev-timebar-fill"></div></div>
            <div class="ev-timebar-right">
              <div class="ev-timebar-label">진행 중인 스페셜 혜택</div>
              <div class="ev-timebar-dday">D-7 · 23:59</div>
            </div>
          </div>
          <div class="ev-line-banner">
            <span class="ev-line-badge">EVENT PICK</span>
            <div class="ev-line-copy">
              <div class="ev-line-main">${escapeHtml(highlightBannerLine)}</div>
              <div class="ev-line-sub">${escapeHtml(periodLine)}</div>
            </div>
            <div class="ev-line-tags">
              <span class="ev-mini-ticket t1">T direct</span>
              <span class="ev-mini-ticket t2">SPECIAL</span>
            </div>
          </div>
        </div>
      </section>
${bodySectionsHtml}
    </div>
  </main>
</body>
</html>`;

  return {
    concept: {
      title: `${theme.name} (TDS 실무 스타일)`,
      mood: theme.name,
      rationale: theme.rationale + (customPrompt ? ` (요청 반영: ${customPrompt})` : ''),
      palette: theme.palette,
    },
    html,
  };
}
