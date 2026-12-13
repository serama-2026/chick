# 세라의 작은 방 · GESERA

살아 있는 식빵, 세라마 암탉 세라의 작은 홈페이지.

**사이트:** https://serama-2026.github.io/chick/

## 들어 있는 것

- 직접 그린 픽셀 세라와 낮/밤이 바뀌는 작은 방
- 쓰다듬기, 간식, 식빵 굽기, 낮잠, 기지개, 가상 방구 효과
- 바닥을 눌러 이동하기, 가만히 두면 나타나는 쉬는 동작
- 실제 세라 사진 4장과 확대 앨범
- 개세라 도감, 단어에 반응하는 장난스러운 대화
- 닭소리일보 24개, 한마디 20개, 식빵 수집 8종
- 모바일 화면, 키보드 조작, 동작 줄이기 설정 대응

별도 빌드나 서버가 필요 없는 HTML/CSS/JavaScript 사이트입니다. 모든 파일은 같은 저장소에서 불러옵니다. 외부 분석 도구나 계정 등록은 없습니다. 수집 기록은 방문한 브라우저의 localStorage에만 저장되며, 실제 동물 돌봄 기록이 아닙니다. 사운드는 사용자가 켠 뒤에만 재생됩니다.

## 실행

이 디렉터리에서 `python3 -m http.server 8000`을 실행한 뒤 `http://localhost:8000`을 엽니다.

## GitHub Pages

저장소 **Settings → Pages → Build and deployment**에서 **Deploy from a branch**, **main**, **/(root)**를 선택하면 됩니다. `.nojekyll` 파일을 포함합니다.

## 파일 안내

- `index.html`, `style.css`: 화면 구조와 반응형 디자인
- `app.js`: 상호작용, 효과음, 앨범, 수집 기록
- `sera-sprite.js`, `sera-room.js`: 원본 픽셀 렌더러
- `sera-content.js`: 한국어 대사와 도감, 가상 뉴스
- `assets/`: 세라 사진, 파비콘, 로컬 글꼴

## 글꼴 및 사진

Galmuri11 by Lee Minseo ([quiple/galmuri](https://github.com/quiple/galmuri)), SIL Open Font License 1.1. 라이선스 전문은 `assets/Galmuri-LICENSE.txt`에 포함되어 있습니다.

세라 사진은 사이트 소유자가 제공했습니다. 사진과 캐릭터의 무단 재사용을 허용하는 라이선스는 부여하지 않습니다.
