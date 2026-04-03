# Trading Analytics Dashboard (MVP)

Proyecto minimo funcional de dashboard para trading e inversiones.

## Stack

- Backend: FastAPI + SQLAlchemy + SQLite (local)
- Tareas periodicas: Celery + Redis
- Calculos: pandas + numpy
- Frontend: React + TailwindCSS
- Graficos: Plotly.js
- Tiempo real: WebSockets

## Estructura

- backend
  - app/main.py: inicia FastAPI, CORS, tablas, seed y websocket
  - app/models.py: modelos SQLAlchemy Asset, Price, Trade, Indicator
  - app/routers/market.py: endpoints REST de assets, precios, trades e indicadores
  - app/services/seed.py: datos de ejemplo para arrancar el dashboard
  - app/services/indicators.py: calculo RSI, MACD y media movil (SMA20)
  - app/tasks/celery_app.py: configuracion de Celery y scheduler
  - app/tasks/jobs.py: tarea periodica de actualizacion de precios
  - requirements.txt: dependencias de Python
- frontend
  - src/App.jsx: dashboard principal y estado global
  - src/components/Filters.jsx: filtro por activo y rango de fechas
  - src/components/PriceChart.jsx: velas + SMA + RSI + MACD con Plotly
  - src/components/TradesTable.jsx: tabla de operaciones
  - src/api.js: cliente REST y WebSocket
  - package.json: dependencias y scripts

## Como funciona cada parte

### Backend

1. Al iniciar FastAPI, se crean tablas y se hace seed inicial (si no hay datos).
2. Los endpoints REST devuelven:
   - GET /api/assets
   - GET /api/prices/{symbol}?start&end&limit
   - GET /api/trades/{symbol}?start&end&limit
   - GET /api/indicators/{symbol}?start&end&limit
3. El endpoint GET /api/indicators/{symbol} calcula indicadores en tiempo real sobre precios historicos:
   - SMA20: media movil simple de 20 periodos
   - RSI14: indice de fuerza relativa de 14 periodos
   - MACD: EMA12 - EMA26, con linea de senal EMA9
4. WebSocket /ws/prices/{symbol} emite ticks sinteticos cada segundo para mostrar tiempo real en frontend.
5. Celery ejecuta la tarea refresh_prices cada 30 segundos para insertar nuevas velas en SQLite.

### Frontend

1. Al cargar, pide lista de activos.
2. Selecciona un activo y consulta historico via REST (precios, trades, indicadores).
3. Abre un WebSocket para ese activo y actualiza el panel de tick en vivo.
4. Permite filtrar por rango de fecha y refrescar datos.
5. Renderiza:
   - Grafico de velas OHLC
   - Serie SMA20
   - Subgrafico RSI14
   - Subgrafico MACD + Signal
   - Tabla de trades recientes

## Ejecucion local

### 1) Base de datos local (SQLite)

No necesitas instalar servidor de base de datos. SQLite crea el archivo automaticamente al iniciar FastAPI:

- `backend/trading_dashboard.db`

### 2) Instalar y arrancar Redis (local)

Opciones comunes en Windows:

1. Redis para Windows (build comunitario) y ejecutar `redis-server.exe`.
2. Memurai (compatible con Redis) y ejecutar el servicio local.

Verifica que Redis responda en `localhost:6379`.

### 3) Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Con esto se crea automaticamente `trading_dashboard.db` y se cargan datos de ejemplo.

### 4) Celery worker y beat (opcional pero recomendado)

En dos terminales nuevas dentro de backend con el mismo entorno virtual activo:

```powershell
celery -A app.tasks.celery_app:celery_app worker --loglevel=info
```

```powershell
celery -A app.tasks.celery_app:celery_app beat --loglevel=info
```

### 5) Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Abrir en navegador: http://localhost:5173

## Datos de ejemplo

El seed inicial inserta:

- 13 activos (BTCUSDT, ETHUSDT, AAPL, NFLX, WBD, PARA, NVDA, INTC, AMD, IBM, SPOT, SSNLF, AMZN)
- 240 velas por activo
- 18 trades por activo
- 1 indicador persistido por activo (solo ejemplo de uso del modelo Indicator)

## Notas

- El websocket emite ticks sinteticos para demo.
- La tarea Celery si persiste nuevas velas en SQLite.
- En produccion se recomienda:
  - usar Alembic para migraciones
  - autenticar endpoints y websocket
  - aislar workers y API en servicios separados
  - no usar datos sinteticos
