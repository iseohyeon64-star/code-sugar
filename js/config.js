/* ─────────────────────────────────────────────
   캐릭터 설정 파일 — 글자, 모델, 타이포그래피는 여기서 바꿉니다.

   모델 파일 넣는 법
   · assets/models/ 폴더에 아래 이름으로 GLB 를 넣고 새로고침하면 끝입니다.
   · uncolored / solid 파일이 없으면 color 모델에 점토색 / 금속색을 자동으로 입혀 보여줍니다.
   · color 파일도 없으면 "3D 모델 준비 중" 으로 자리를 비워 둡니다.
   ───────────────────────────────────────────── */
// 위에 적힌 캐릭터가 첫 번째로 나오고, 사이트를 열 때 먼저 보입니다
window.CHARACTERS = [
  {
    id: "nula",
    number: "01",
    name: "NULA",
    nameArt: "assets/typography/nula-name.svg",
    role: "당분 탐지 담당",
    description: "안테나로 숨은 당분을 척척 찾아낸다. 다만 덤벙대다 꼭 하나씩 흘리고 온다.",
    tile: "#d3e8b8",
    models: {
      color:     "assets/models/nula-color.glb",
      uncolored: "assets/models/nula-uncolored.glb",
      solid:     "assets/models/nula-solid.glb",
    },
    // 룰라보다 작은 캐릭터라 0.765 배로 보여줍니다 (안테나 포함 키 기준. 1 이면 룰라와 같은 키)
    fit: { rotate: 0, scale: 0.765, lift: 0 },
    typography: { src: "assets/typography/nula.png", left: 3.2, top: 11.8, width: 93.5 },
    // 선택 버튼 얼굴 그림. faceWidth / faceTop 은 버튼 크기에 대한 % 입니다
    face: "assets/characters/nula-face.svg", faceWidth: 77, faceTop: 4,
    // 턴어라운드 그림과, 눌렀을 때 3D 모델이 돌아갈 각도
    views: [
      { label: "정면",   src: "assets/characters/nula-front.svg",   angle: 0 },
      { label: "반측면", src: "assets/characters/nula-quarter.svg", angle: 35 },
      { label: "측면",   src: "assets/characters/nula-side.svg",    angle: 90 },
      { label: "뒷면",   src: "assets/characters/nula-back.svg",    angle: 180 },
    ],
  },
  {
    id: "lula",                       // css/themes.css 의 data-character 이름과 같아야 합니다
    number: "02",
    name: "LULA",
    nameArt: "assets/typography/lula-name.svg",   // 이름 글자 그림 (지우면 일반 글씨로 나옵니다)
    role: "별사탕 정제 담당",
    description: "채집기로 모은 원물을 한 치의 오차 없이 별사탕으로 정제한다. 계획에 없던 일은 질색이다.",
    tile: "#f6c3b6",                  // 선택 버튼 배경색
    models: {
      color:     "assets/models/lula-color.glb",
      uncolored: "assets/models/lula-uncolored.glb",
      solid:     "assets/models/lula-solid.glb",
    },
    // 모델이 옆을 보고 있으면 rotate 를 90, -90, 180 으로, 크기는 scale 로 조절하세요
    fit: { rotate: 0, scale: 1, lift: 0 },
    // 배경 타이포그래피: left / top / width 는 뷰어 크기에 대한 % 입니다
    typography: { src: "assets/typography/lula.png", left: 7.8, top: 14.8, width: 89.1 },
    // 선택 버튼 얼굴 그림. faceWidth / faceTop 은 버튼 크기에 대한 % 입니다
    face: "assets/characters/lula-face.svg", faceWidth: 74, faceTop: 10,
    // 턴어라운드 그림과, 눌렀을 때 3D 모델이 돌아갈 각도
    views: [
      { label: "정면",   src: "assets/characters/lula-front.svg",   angle: 0 },
      { label: "반측면", src: "assets/characters/lula-quarter.svg", angle: 35 },
      { label: "측면",   src: "assets/characters/lula-side.svg",    angle: 90 },
      { label: "뒷면",   src: "assets/characters/lula-back.svg",    angle: 180 },
    ],
    /* 장비 보기 버튼 (뷰어 오른쪽 위). 여기 적은 값만 캐릭터 정보 대신 쓰입니다.
       models 파일이 없으면 poster 그림을 받침대에 대신 세우고, 파일을 넣으면 3D 로 자동 교체됩니다.
       poster.height: 룰라 키가 2 일 때의 높이, poster.lift: 받침대에서 떠 있는 높이 */
    items: [
      { id: "base", label: "기본", thumb: "assets/characters/lula-face.svg" },
      {
        id: "equip", label: "장착", thumb: "assets/gear/equip.webp",
        models: { color: "assets/models/lula-equip.glb" },
        fit: { rotate: 0, scale: 1, lift: 0 },
        poster: { src: "assets/gear/equip.webp", height: 1.9, lift: 0 },
      },
      {
        id: "gear", label: "채집기", thumb: "assets/gear/gear.webp",
        eyebrow: "LULA / GEAR", name: "COLLECTOR",
        nameArt: "assets/typography/gear-name.svg", nameScale: 0.7,   // 글자가 길어서 0.7 배 높이로
        role: "룰라의 별사탕 정제 장비",
        description: "달콤한 원물을 모아 그 자리에서 정제하고, 별사탕으로 뽑아낸다.",
        models: { color: "assets/models/lula-gear.glb" },
        fit: { rotate: 0, scale: 0.92, lift: 0.28 },
        start: { turn: 52, tilt: 8 },      // 처음 보여줄 각도: 옆으로 52도, 살짝 위에서
        poster: { src: "assets/gear/gear.webp", height: 1.4, lift: 0.34, float: true },
        viewHeight: 0.82,   // 턴어라운드 그림 높이 (1 = 캐릭터와 같음)
        views: [
          { label: "정면",   src: "assets/gear/line-front.svg", angle: 0,   span: 1 },
          { label: "왼쪽",   src: "assets/gear/line-side.svg",  angle: 90,  span: 1.75 },
          { label: "뒷면",   src: "assets/gear/line-back.svg",  angle: 180, span: 1 },
          { label: "오른쪽", src: "assets/gear/line-side2.svg", angle: 270, span: 1.75 },
        ],
      },
    ],
  },
];
