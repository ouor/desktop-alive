# 한강을 건너는 동안 · 야시로

![](docs/showcase.webp)

지금 시각과 우리 동네 날씨로 달리는 지하철. [야시로](https://chzzk.naver.com/d6e680f5b17eba0b078f978dd722c0f3)가 방송을 켜면 벽의 포스터에 불이 들어옵니다.

| 방송 시작 | 터널 |
|:-:|:-:|
| <img src="docs/live.webp" width="400" height="267"> | <img src="docs/tunnel.webp" width="400" height="267"> |
| **비** | **눈** |
| <img src="docs/rain.webp" width="400" height="267"> | <img src="docs/snow.webp" width="400" height="267"> |

손잡이와 가방 장식은 눌러 보세요.

## 설치

[**yasiro-train.zip**](https://github.com/ouor/desktop-alive/releases/download/yasiro-v1.0/yasiro-train.zip)을 받아 압축을 풉니다.

| 1. Steam에서 우클릭 | 2. `projects` → `myprojects` 열기 |
|:-:|:-:|
| <img src="docs/setup/steam.webp" width="400" height="235"> | <img src="docs/setup/projects.webp" width="336" height="112"> |
| **3. 압축 푼 폴더 넣기** | **4. Wallpaper Engine에서 고르기** |
| <img src="docs/setup/myprojects.webp" width="336" height="112"> | <img src="wallpaper/preview.jpg" width="336" height="189"> |

안 보이면 Wallpaper Engine을 다시 켭니다.

## 설정

Wallpaper Engine에서 이 배경화면을 고르면 오른쪽에 나옵니다.

### 우리 동네 날씨

| 고르면 | 창밖이 바뀝니다 |
|:-:|:-:|
| <img src="docs/setup/weather.webp" width="378" height="120"> | <img src="docs/setup/weather-done.webp" width="400" height="228"> |

### CPU · GPU · RAM

[Libre Hardware Monitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases/latest)를 받아 실행합니다.

| 순서대로 누르면 | 전광판에 나옵니다 |
|:-:|:-:|
| <img src="docs/setup/monitor.webp" width="366" height="422"> | <img src="docs/setup/monitor-done.webp" width="400" height="190"> |

> [!WARNING]
> Windows 방화벽이 물으면 **취소**를 누르세요. 허용하면 같은 네트워크의 다른 기기도 PC 정보를 볼 수 있습니다.

### 그 밖에

| | |
|---|---|
| 노을이나 밤으로 고정 | <img src="docs/setup/time.webp" width="378" height="40"> |
| 방송 알림 끄기 | <img src="docs/setup/stream.webp" width="378" height="40"> |
| foobar2000 재생 버튼 | [Beefweb](https://www.foobar2000.org/components/view/foo_beefweb) 설치 후 `foobar2000 · Beefweb` 선택<br><img src="docs/setup/buttons.webp" width="378" height="40"> |
| 듣는 곡 제목 | Wallpaper Engine 일반 설정에서 미디어 통합 켜기 |

<details>
<summary>직접 빌드</summary>

Python, Chrome이 필요합니다.

```
git clone -b yasiro https://github.com/ouor/desktop-alive
cd desktop-alive
pip install playwright
python tools/bake.py
python tools/deploy.py
```

</details>

## 크레딧

- 날씨 [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · 고른 지역의 좌표만 보냅니다
- 지역 좌표 [Korea_District_Coordinates](https://github.com/jhseoeo/Korea_District_Coordinates)
- 글꼴 NeoDunggeunmo Pro ([SIL OFL](wallpaper/OFL.txt))
- 전광판 참고 [서울경제](https://v.daum.net/v/ZEnrKuTNCB?f=p)
