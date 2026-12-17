# CODE:SUGAR — 3D 캐릭터 전시 웹사이트

## 폴더 구조
```
code-sugar/
├─ index.html               화면 뼈대
├─ css/
│  ├─ themes.css            ★ 색상 (캐릭터 × 모드별)
│  └─ style.css             레이아웃, 글꼴
├─ js/
│  ├─ config.js             ★ 이름, 소개 글, 모델·타이포 파일 경로
│  ├─ app.js                버튼 동작
│  ├─ viewer.js             3D 뷰어
│  └─ vendor/               Three.js (건드리지 않아도 됩니다)
└─ assets/
   ├─ models/               ★ GLB 파일 넣는 곳
   ├─ typography/           ★ lula.png, nula.png
   ├─ characters/           얼굴 썸네일, 턴어라운드 그림 (SVG)
   └─ fonts/
```
★ 표시한 곳만 바꾸면 됩니다.

## 1. 3D 모델 넣기
`assets/models/` 폴더에 아래 이름으로 저장하고 새로고침하세요. 코드는 고치지 않아도 됩니다.

| 파일 이름 | 쓰이는 곳 |
|---|---|
| `lula-color.glb` | LULA 채색 모델 (실제 HD 모델을 웹용으로 압축한 파일) |
| `lula-uncolored.glb` | LULA 미채색 모델 (선택) |
| `lula-solid.glb` | LULA 솔리드 모델 (선택) |
| `nula-color.glb` | NULA 채색 모델 (실제 모델을 웹용으로 압축한 파일) |
| `nula-uncolored.glb`, `nula-solid.glb` | NULA 미채색·솔리드 모델 (선택) |

- 룰라 장비: `lula-gear.glb` 는 채집기(팬이 분리된 웹용 파일), `lula-equip.glb` 는 채집기를 든 룰라입니다. 없으면 그림이 대신 보입니다.
- 모델 안에 `fan_spin` 이라는 이름의 부품이 있으면 자동으로 회전합니다.
- 선택 파일이 없으면 채색 모델에 점토 / 금속 재질을 자동으로 입힙니다. 이때 개발자 도구 콘솔에 404 가 보여도 정상입니다.
- 크기와 위치는 자동으로 맞춰집니다. 옆이나 뒤를 보고 있으면 `js/config.js` 의 `rotate` 를 `90`, `-90`, `180` 으로 바꾸세요.
- 파일 이름은 영문 소문자까지 정확히 같아야 합니다. GitHub Pages 는 대소문자를 구분합니다.
- 원본 HD 파일(수십 MB)을 그대로 넣지 말고 압축해서 넣으세요. 파일당 10MB 이하를 권장합니다. 더 크면 https://gltf.report 에서 압축하세요. Draco, Meshopt 압축 파일을 모두 읽을 수 있습니다.

## 2. 타이포그래피 바꾸기
`assets/typography/` 의 PNG 를 같은 이름으로 덮어쓰세요. 배경이 투명하면 검은 선도 자동으로 흰색이 됩니다.
위치와 크기는 `js/config.js` 의 `left`, `top`, `width` (%) 로 조절합니다.

## 2-0. 이름과 소개 글 바꾸기
`js/config.js` 의 `role`(역할)과 `description`(설명)을 고치세요. 이름 글자는 `assets/typography/` 의 `lula-name.svg`, `nula-name.svg` 입니다. 화면 모드에 맞춰 색이 자동으로 바뀝니다.

## 2-1. 얼굴 썸네일과 턴어라운드 그림
`assets/characters/` 의 SVG 는 캐릭터 시트를 벡터로 옮긴 것입니다. 원본 일러스트레이터 파일이 있다면 같은 이름의 SVG 로 내보내 덮어쓰면 더 정확합니다.
왼쪽의 작은 그림 4개를 누르면 3D 모델이 그 방향으로 돌아갑니다. 각도는 `js/config.js` 의 `angle` 로 조절합니다. 모델이 없는 캐릭터는 그림만 보입니다.

## 3. 내 컴퓨터에서 실행하기
`index.html` 을 더블클릭하면 화면은 나오지만 3D 모델은 보이지 않습니다. 브라우저 보안 때문이며, 아래처럼 열면 됩니다.

1. https://code.visualstudio.com 에서 VS Code 를 설치합니다.
2. **파일 → 폴더 열기** 로 `code-sugar` 폴더를 엽니다.
3. 왼쪽 확장(Extensions) 아이콘에서 **Live Server** 를 검색해 설치합니다.
4. `index.html` 을 오른쪽 클릭 → **Open with Live Server** 를 누릅니다.

## 4. GitHub Pages 로 배포하기
1. https://github.com 에 로그인하고 오른쪽 위 **+ → New repository** 를 누릅니다.
2. 이름에 `code-sugar` 를 쓰고 **Public** 을 선택한 뒤 **Create repository** 를 누릅니다.
3. **uploading an existing file** 링크를 누릅니다.
4. `code-sugar` 폴더를 열고 **안에 있는 것들**(index.html, css, js, assets)을 모두 끌어다 놓습니다. 폴더째 올리면 주소가 달라집니다.
5. 업로드가 끝나면 **Commit changes** 를 누릅니다.
6. **Settings → Pages** 에서 Source 는 **Deploy from a branch**, Branch 는 **main**, 폴더는 **/ (root)** 로 고르고 **Save** 합니다.
7. 1~3분 뒤 `https://내아이디.github.io/code-sugar/` 로 접속합니다.

수정할 때는 저장소에서 **Add file → Upload files** 로 같은 위치에 다시 올리면 됩니다. 모델을 바꾸려면 먼저 `assets/models` 폴더로 들어간 뒤 올리세요.
브라우저로 올릴 수 있는 파일은 하나에 25MB 까지입니다.

## 조작 방법
드래그(터치) 회전 · 휠이나 두 손가락으로 확대/축소 · 키보드 방향키 회전, `+` `-` 확대/축소, `0` 초기화

## 라이선스
Three.js (MIT), Pretendard (SIL OFL 1.1), Arimo (SIL OFL 1.1)
