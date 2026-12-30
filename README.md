# 여행 한곳

**날씨, 숙소, 풍경, 음식점을 한곳에서 찾는 국내 여행 검색 사이트입니다.**

지역을 고르면 현재 날씨와 한국관광공사에 등록된 여행 정보를 한 화면에서 볼 수 있습니다.

[상세 문서](README_DETAIL.md)

![여행 한곳 대시보드. 추천 여행지, 현재 날씨, 인기 여행지](docs/screenshots/dashboard.webp)

## 한눈에 보기

| 문제 | 데이터 | 분석 | 결과 |
| --- | --- | --- | --- |
| 여행 전에 날씨 · 숙소 · 맛집을 따로 찾아야 한다 | OpenWeather 현재 날씨, 한국관광공사 TourAPI | 17개 시 · 도 기준으로 날씨와 장소 연결 | 지역 하나로 모두 찾는 여행 검색 화면 |

## 무엇을 할 수 있나요?

| 기능 | 내용 |
| --- | --- |
| 지역 둘러보기 | 17개 시 · 도를 일러스트 지도에서 선택 |
| 현재 날씨 | 선택한 지역 대표 도시의 날씨 확인 |
| 장소 찾기 | 관광지 · 숙소 · 음식점 검색 |
| 숙소 상세 | 소개 · 주차 · 체크인 정보와 반경 5km 주변 장소 확인 |
| 숙소 예약 연결 | 숙소명을 복사한 뒤 아고다에서 직접 검색 |

## 만드는 과정

API 연결 → 지역별 정보 정리 → 검색 · 분류 → 지도 · 대시보드 화면 구성

## 사용 기술

| 분야 | 도구 |
| --- | --- |
| 화면 | HTML · CSS · JavaScript |
| 서버 · DB | Python · FastAPI · SQLite |
| 데이터 | OpenWeather API · 한국관광공사 TourAPI |

## 실행하기

Python 3.12, Windows PowerShell 기준입니다.

**1. 설치**

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

**2. API 키 입력** | `.env.example`을 `.env`로 복사하고 발급받은 키를 넣습니다.

```dotenv
OPENWEATHER_API_KEY=
TOUR_API_KEY=
```

키는 [OpenWeather](https://openweathermap.org/current)와 [공공데이터포털 TourAPI](https://www.data.go.kr/data/15101578/openapi.do)에서 발급받습니다. `.env`는 GitHub에 올리지 마세요. 키가 없어도 화면은 열리며, 예시 모드로 둘러볼 수 있습니다.

**3. 실행**

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001
```

브라우저에서 `http://127.0.0.1:8001`을 엽니다.

## 알아 두세요

- 날씨는 대표 도시의 현재 날씨이며, 여행일 예보가 아닙니다.
- 장소 정보만으로 현재 영업 여부를 알 수 없습니다. 방문 전에 확인해 주세요.
- 숙소 가격 비교와 예약은 제공하지 않습니다.

## 데이터 출처·저작권

- 날씨: OpenWeather | 관광지 · 숙소 · 음식점: 한국관광공사 TourAPI
- 장소 사진은 공공누리 이용 조건을 확인한 것만 출처와 함께 표시합니다. 사진이 없으면 일러스트로 대신합니다.
