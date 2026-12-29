# 한강을 건너는 동안 · Yasiro

## Wallpaper Engine
저장소를 클론했다면 먼저 `python bake.py`로 wallpaper/assets.js를 만듭니다. Chrome과 Python 패키지 playwright가 필요합니다. 배포용 ZIP에는 이미 들어 있습니다.

ZIP을 풀고 wallpaper 폴더의 index.html을 Wallpaper Engine 웹 배경화면으로 엽니다. 설정과 미리보기를 함께 불러오려면 wallpaper 폴더 전체를 Wallpaper Engine 설치 폴더 아래 projects/myprojects/yasiro-train 으로 복사하세요. project.json이 yasiro-train 폴더 바로 아래에 있어야 합니다. 브라우저에서는 index.html로 미리 볼 수 있습니다.

- PC 현지 시각에 맞춰 05:45~06:15, 15:45~16:15, 19:45~20:15에 각각 낮, 노을, 밤으로 전환합니다. 창밖 이동 속도는 독립적으로 조절합니다.
- 기본 위치는 서울특별시 중구입니다. 실시간 날씨를 켠 뒤 ‘날씨 · 시·도’와 ‘날씨 · 시·군·구’를 차례로 선택하세요. 예를 들어 경기도를 고른 뒤 고양시를 선택합니다. [지자체별 중심 좌표](https://github.com/jhseoeo/Korea_District_Coordinates)를 사용하며 [인천 행정구역 개편](https://www.incheon.go.kr/IC01070101) 지역에는 근사 대표 좌표를 사용합니다. 지역명은 표시하지 않습니다. 실시간 날씨를 켜면 좌표를 Open-Meteo에 보내 15분마다 기온·운량·기상 코드를 읽습니다. 위치 자동 추적은 하지 않습니다. 연결 실패 시 5분 후 재시도합니다.
- 날씨 데이터는 [Open-Meteo](https://open-meteo.com/) 제공, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)입니다. 기온은 반올림하고 날씨 코드는 한국어 설명과 시각 효과로 변환합니다. 개인 비상업용 무료 API를 사용합니다.
- 객실 우측 상단 전광판에는 월/일·요일·시각·날씨·기온, CPU·GPU·RAM, 곡명·재생 제어가 세 줄로 고정됩니다. 전광판의 LED 색은 [서울경제 보도 사진](https://v.daum.net/v/ZEnrKuTNCB?f=p)을 참고했습니다.
- Wallpaper Engine 일반 설정에서 미디어 통합을 켜면 지원 플레이어의 곡명이 나타납니다. 긴 곡명은 전광판처럼 흘러갑니다. 마우스를 올리면 전체 제목을 볼 수 있습니다. 일시 정지하면 곡명을 유지하고 정지하면 대기로 바뀝니다. 배경화면 자체에는 음악이 없습니다.
- 손잡이와 가방 장식은 마우스 입력이 전달될 때 클릭으로 움직입니다. 가방 속 알림 빛은 연출이며 실제 알림을 읽지 않습니다.
- 전광판의 글꼴, 크기, 색, 간격, 테두리는 wallpaper/design.css 상단에서 조정합니다. NeoDunggeunmo Pro를 WOFF로 변환했습니다. 저작권 및 SIL OFL은 wallpaper/OFL.txt를 참조하세요.

## PC 사용률

배포본에는 별도의 실행 파일이나 CMD가 없습니다. 사용률이 필요하면 다음과 같이 연결합니다.

1. [Libre Hardware Monitor 공식 릴리스](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases/latest)를 받아 실행합니다.
2. Options → Remote Web Server → Run을 켭니다. 주소는 기본값(0.0.0.0)으로 둡니다. 0.9.6에는 127.0.0.1 선택지가 없고, 다른 특정 주소를 고르면 배경화면이 연결되지 않습니다. 기본값은 모든 네트워크 주소에서 응답하므로 Windows 방화벽에서 8085 포트의 외부 접속을 허용하지 마세요.
3. 기본 포트는 8085입니다. 다른 포트라면 월페이퍼의 ‘Libre Hardware Monitor 포트’도 동일하게 맞춥니다.
4. 프로그램이 실행되는 동안 배경화면은 로컬 /data.json 을 약 4초마다 읽습니다. 연결되지 않으면 15초 뒤 재시도합니다. 사용할 수 없는 센서는 --%로 남습니다. PC 정보는 외부로 보내지 않습니다. GPU는 코어 부하를 우선하고 해당 센서가 없으면 3D 사용률을 사용합니다.

## 음악

[Wallpaper Engine 미디어 통합](https://docs.wallpaperengine.io/en/web/audio/media.html)이 곡명과 재생 상태를 제공합니다. Wallpaper Engine은 재생을 제어하는 기능을 제공하지 않으므로, 버튼을 쓰려면 작은 보조 프로그램이 필요합니다.

- media/build.cmd를 한 번 실행하면 Windows에 포함된 컴파일러로 YasiroMedia.exe가 만들어집니다. 이 파일을 실행해 두면 창 없이 동작하며, 브라우저를 비롯해 Windows 미디어 컨트롤을 지원하는 앱을 제어합니다. `YasiroMedia.exe stop`으로 끕니다.
- 현재 플레이어가 받지 않는 버튼은 흐리게 표시됩니다. 예를 들어 브라우저 탭이 다음 곡을 제공하지 않으면 다음 곡 버튼이 꺼집니다.
- 이 PC 안(127.0.0.1:47836)에서만 접속할 수 있고 웹사이트의 요청은 거부합니다. 키 입력을 흉내 내지 않습니다.

- foobar2000을 사용하는 경우 [Beefweb Remote Control](https://www.foobar2000.org/components/view/foo_beefweb)을 설치하고 로컬 기본 포트 8880을 사용합니다. ‘재생 제어 연결’에서 ‘foobar2000 · Beefweb’을 선택하면 마지막 줄의 버튼이 해당 플레이어로만 재생 전환·다음 곡 요청을 보냅니다. 다른 플레이어가 표시되는 경우 사용에 유의하세요.
- 버튼이 필요 없으면 ‘곡명과 상태만 표시’를 선택합니다.

## 쇼케이스 재생성
개발용 저장소에서 wallpaper 폴더와 showcase.py를 같은 위치에 두세요. Chrome, Python 3.11 및 Python 패키지 playwright, av, numpy, opencv-python이 필요합니다.

    python -m pip install playwright av numpy opencv-python
    python showcase.py --width 1280 --fps 24 --out showcase.mp4

48초 무음 MP4를 생성합니다. 시연용 시간·음악 정보·PC 수치·날씨를 오프라인 렌더링 페이지에만 주입합니다. 원본 월페이퍼 설정은 변경하지 않습니다.
