# 한강을 건너는 동안 · 작업 노트

2026-12-29 기준. Wallpaper Engine용 WebGL 웹 배경화면이다. 실행 진입점은 wallpaper/index.html이며 설치와 지역 및 PC 설정은 [README.md](README.md)에 정리했다. [현재 미리보기](preview.jpg)는 시연용 수치가 포함된 화면이다.

## 작업 경과와 기준

1. 제공된 낮잠 소녀 일러스트의 인물·가방·객실을 유지했다. 18초 참고 영상에서 세 시간대와 색 전환을 가져왔으며 PSD나 Cubism 모델 없이 WebGL로 구현했다. 창밖 한강과 서울 풍경은 세 시간대를 같은 구도로 그린 별도 그림이다.
2. 첫 버전의 18초 자동 순환과 좌우 왕복은 폐기했다. 현재는 PC 현지 시각 기준 06시, 16시, 20시 전후 15분씩 조명이 전환된다. 설정으로 고정할 수도 있다. 시계는 실제 시각을 유지한다. 창밖 이동은 오른쪽에서 왼쪽으로만 진행하고 양 끝을 겹쳐 잇는다. 해·달과 노을 반사는 따로 처리했다.
3. 전체 화면의 거친 입자를 줄였다. 얼굴과 옷의 선은 원본에 가깝게 두고 창문 마스크가 지워 버렸던 양쪽 귀 안쪽을 복구했다. 손잡이와 전광판 몸체는 수채화 질감의 새 그림으로 교체했다.
4. 숨쉬기, 머리와 머리카락의 흔들림, 가방 장식과 손잡이 클릭 반응, 졸음, 가방 속 가상 알림 빛을 추가했다. 반대편 열차와 터널은 별도 연출이다. 터널에는 진입·탈출 때 지나가는 아치, 기둥, 경고 표식, 내부 조명과 반사가 있다. 기본 주기는 반대편 열차 90초, 터널 180초, 졸음 48초, 알림 144초다. 실제 알림을 읽지 않는다.
5. 두 개의 부유식 정보창을 없앴다. 좁힌 창문의 오른쪽 유리 안에 손잡이를 옮기고 벽 상단에 [서울 지하철 전광판 사진](https://v.daum.net/v/ZEnrKuTNCB?f=p)을 참고한 세 줄 LED를 배치했다. 날짜·한 글자 요일·시간·날씨·기온, CPU·GPU·RAM, 음악·재생 제어 순이다. 사용자가 원하지 않은 일정과 하루 진행률은 넣지 않았다. 배터리 표시는 세 줄 개편에서 제외했다.
6. 원본 좌표 1672×941에서 최종 전광판은 (1248,30) 크기 372×174다. 이전보다 84픽셀 줄이고 창문 오른쪽 끝을 1100에서 1184로 확장했다. 글자 크기는 31 기준을 유지했다. 제목은 한 줄이며 자리보다 길면 2초 멈췄다가 글꼴 픽셀 단위로 흐른다. 대기·일시 정지 상태에서도 자리를 유지한다. 사용률과 기온은 항상 세 자리 폭을 확보해 단위와 아이콘이 움직이지 않으며, 아이콘 크기와 아이콘·값 간격은 design.css의 --icon과 --gap으로 모든 행에 똑같이 적용한다. 같은 크기의 SVG 틀과 동일한 간격을 적용하고, 음악 버튼 자체에 여백을 확보했다.
7. 서울 중구를 기본으로 시·도와 시·군·구의 두 단계 선택을 지원한다. 지역명은 표시하지 않는다. [공개 좌표](https://github.com/jhseoeo/Korea_District_Coordinates)에서 출발해 군위군, 강원·전북 명칭 및 [인천 신설 지역](https://www.incheon.go.kr/IC01070101)을 반영했다. 전국 17개 그룹, 230개 하위 선택지이며 개편 지역은 근사 좌표다. [Open-Meteo](https://open-meteo.com/en/docs)에서 온도·운량·기상 코드를 받아 비, 눈, 안개, 흐림과 채광에 반영한다.
8. 초기 자체 CMD·C# 수집기를 배포에서 제외했다. [Libre Hardware Monitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases/latest)의 로컬 웹 서버에서 사용률을 읽는다. [Wallpaper Engine 미디어 통합](https://docs.wallpaperengine.io/en/web/audio/media.html)은 곡명과 상태를 담당한다. Wallpaper Engine에는 재생 제어 기능이 없어 기본으로는 버튼을 숨긴다. Windows 미디어 세션을 부르는 보조 실행 파일도 만들어 봤지만, 서명 없는 exe 실행을 요구하게 되어 넣지 않았다. 선택 시 [Beefweb](https://www.foobar2000.org/components/view/foo_beefweb)으로 foobar2000에 명령을 전송할 수 있다. 새 배포본에는 별도 실행 파일이 없다.
9. 쇼케이스에서 DEMO 배지와 하단 장면 자막을 제거했다. 최종 영상은 무음 48초, 1280×720, 24fps다. 촬영용 페이지에서만 시간, 날씨, 곡명과 센서값을 시뮬레이션한다. 터널 발췌는 36~43초다.

10. 2026-12-29 전체 검토 후 수정했다. Wallpaper Engine의 FPS 설정을 따르고, WebGL 컨텍스트가 사라져도 설정을 유지한 채 복구한다. RAM에 가상 메모리 수치가 표시되던 문제와 클릭한 손잡이가 한 시간마다 다시 흔들리던 문제를 고쳤다. 비와 눈은 서로 독립적으로 옅어진다. 화면 비율이 달라도 그림을 늘리지 않고 자르며, 세로 화면에서는 인물을 따라가고 전광판을 창문 위쪽에 건다. 빗방울은 크기가 섞여 맺히고 풍경을 굴절시키며 흘러내린다. 그림 처리를 빌드 단계로 옮겨 Chrome 기준 준비 시간이 약 1.07초에서 0.23초로 줄었고 결과 화면은 픽셀 단위로 같다.
11. 전광판 아래 벽에 치지직 방송 포스터를 추가했다. 치지직 API는 외부 페이지의 요청을 403으로 거부하므로 별도 프로젝트 space/streamer-status의 Cloudflare Worker를 거친다. 포스터는 캔버스에 그려 셰이더 텍스처로 올리므로 시간대 색과 터널의 어둠을 함께 받는다. 주소는 stream.js의 channel에 있다.

## 소스와 재생성

| 파일 | 역할 |
|---|---|
| train.webp, city.webp, interior.webp | 원본 구도, 생성된 시간대별 풍경, 수채화 소품. 품질 95의 WebP이며 무손실 PNG는 버전 관리에서 제외한 ref/에 있다 |
| bake.py, bake.js | 위 그림의 입자 제거·창문 마스크·전광판 합성을 미리 처리해 wallpaper/assets.js 생성 |
| wallpaper/assets.js | 로컬 파일에서 WebGL로 읽을 수 있도록 처리된 PNG를 Base64로 내장. 생성 파일이라 버전 관리에서 제외하며 클론 후 bake.py로 만든다 |
| wallpaper/scene.js | 창문 마스크, 객실 합성, 카메라, 색과 반사, 시간과 이동, 이벤트, 클릭 영역 |
| wallpaper/design.css, display.js, index.html | 공통 색·간격·크기, SVG 아이콘과 표시·조작 |
| wallpaper/stream.js | 방송 상태 확인, 포스터 그리기와 시작 알림 |
| wallpaper/panel.js, sensors.js | 날씨·설정·미디어 이벤트, 센서 해석과 로컬 연결 |
| regions.json, locations.py | 지역 목록 원자료, 선택지 및 기본값 생성 |
| wallpaper/project.json, locations.js | Wallpaper Engine 설정과 지역별 기본 좌표 |
| wallpaper/NeoDunggeunmoPro.woff, OFL.txt | 설치된 네오둥근모 Pro를 변환한 웹 폰트와 라이선스 |
| deploy.py | Wallpaper Engine의 myprojects/yasiro-train으로 복사. 링크 폴더는 목록에 나타나지 않아 실제로 복사한다 |
| package_wallpaper.py | 허용한 월페이퍼 파일과 README만 ZIP으로 묶고 무결성 검사 |

프로젝트 폴더에서 Python 3.11, Chrome, playwright, numpy, opencv-python, av를 사용한다. 대소문자를 포함한 실제 파일명은 저장소를 기준으로 한다.

    python -m pip install playwright numpy opencv-python av
    python locations.py
    python fit.py
    python timecheck.py
    python checklocation.py
    python check_integrations.py
    python check_regressions.py
    python showcase.py
    python video_check.py
    python clip.py
    python package_wallpaper.py

지역 목록이 바뀔 때만 locations.py를 실행한다. 그림을 교체하면 bake.py를 실행한다. check_regressions.py는 검사 이름을 인자로 주면 그것만 실행한다. 창문이나 전광판 배치를 바꾸면 scene.js의 합성 좌표·클릭 좌표·셰이더·HTML 배치와 쇼케이스 구도를 함께 확인한다. 원본 참고 영상과 작업용 임시 캡처, 이전 monitor 폴더, 렌더링한 MP4와 ZIP은 버전 관리에서 제외한다. 원본 영상은 실행이나 재렌더링에 필요하지 않다.

## 검증 결과와 한계

- Chrome에서 800, 1280, 1672, 1920픽셀 너비 및 1~100% 수치, 영하 두 자릿수 기온을 검사했다. 세 숫자와 아이콘 사이 간격은 같은 너비에서 동일했다. 연속 행 중심 간격의 차이는 0.03픽셀 이내였다. 재생·일시 정지·다음 곡 아이콘의 경계가 음악 행 안에 들어간다.
- 자정·정오·18시 장면에서 반복 지점 전후의 도시 이동 방향을 비교했다. 세 경우 모두 왼쪽으로 이어졌고 WebGL 오류가 없었다.
- 230개 하위 선택지의 좌표 반영을 확인했다. 경기도 고양시로 보낸 실제 날씨 요청이 HTTP 200을 반환했다. 서울로 돌아왔을 때 앞서 선택한 강남구 값이 유지됐다.
- Libre Hardware Monitor의 모의 JSON에서 CPU 15%, GPU 9%, RAM 55%를 추출했다. GPU 메모리와 CPU 개별 코어를 전체 사용률에서 제외했다. 모의 재생 서버에서 두 버튼의 POST 경로를 확인했다. 실제 재생 프로그램에는 명령을 보내지 않았다.
- check_regressions.py로 FPS 제한, 컨텍스트 복구, 비·눈 전환, 8개 화면 크기의 비율과 전광판 위치, 손잡이 클릭을 검사했다.
- 실제 Wallpaper Engine의 설정 UI와 FPS 전달, Libre Hardware Monitor 실기 연결 및 foobar2000 재생 전환은 미검증이다. 이전 자체 보조 프로그램으로 확인했던 실측값은 현재 연동 검증에 포함하지 않는다. 포트, 로컬 접근 정책, 센서 이름과 플레이어에 따라 표시가 달라질 수 있다.
- 영상 전체 1152프레임과 터널 영상 168프레임을 디코딩했고 장면별 표본으로 자막 제거를 확인했다. ZIP에는 CMD, EXE, C# 소스나 개발용 테스트가 포함되지 않는다.
