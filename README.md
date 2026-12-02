# El Cartero Invisible

Aplicación web para crear, consultar, editar y eliminar cartas. El backend guarda las cartas en un archivo JSON y permite asociarlas a un usuario mediante una cookie; el frontend ofrece una interfaz de tablero y una tabla.

## Tecnologías

- **Python 3.10+ y FastAPI** para la API REST. FastAPI valida los datos con Pydantic y genera la documentación interactiva de Swagger.
- **Archivo JSON** como almacenamiento sencillo del proyecto. Los routers comparten las operaciones y la lista de datos de `backend/db.py`.
- **JavaScript ES modules** para separar las peticiones HTTP, la manipulación del DOM, las utilidades y la coordinación de eventos sin necesitar un proceso de compilación.
- **HTML y CSS** con Grid/Flexbox para la interfaz adaptable. Las clases CSS usan nombres descriptivos existentes (`.grid-cartes`, `.btn-principal`, `.accions-carta`); no se aplica BEM de forma estricta para mantener la nomenclatura del proyecto.

## Requisitos

- Python 3.10 o posterior.
- Node.js y npm para instalar y ejecutar los tests del frontend.
- Git.

## Instalación y ejecución

### Backend

En PowerShell, desde la raíz del proyecto:

```powershell
py -m venv backend\.venv
.\backend\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

La configuración de Gemini es opcional. Si se necesita, desde la raíz copia la plantilla con `Copy-Item backend\.env.example backend\.env` y añade la clave en `GEMINI_API_KEY`. No compartas ni subas claves al repositorio.

Si PowerShell impide activar el entorno virtual por la política de ejecución, puedes omitir la activación y usar `.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt` y `.\backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload` desde la raíz del proyecto.

Arranca la API desde la raíz del proyecto:

```powershell
uvicorn backend.main:app --reload
```

La API estará disponible en `http://127.0.0.1:8000`. Swagger está en `http://127.0.0.1:8000/docs` y el esquema OpenAPI en `http://127.0.0.1:8000/openapi.json`.

### Frontend

En otra terminal, desde la raíz:

```powershell
Set-Location frontend
npm install
npm test
```

Para abrir la interfaz, sirve la carpeta `frontend` en `http://127.0.0.1:5500` con la extensión Live Server de VS Code. Como alternativa, ejecuta `python -m http.server 5500 --bind 127.0.0.1` desde la carpeta `frontend`.

### Tests del backend

Desde la raíz del proyecto, activa el entorno virtual y ejecuta:

```powershell
.\backend\.venv\Scripts\Activate.ps1
python -m pytest
```

`pytest.ini` configura `backend` como ruta de importación y descubre los tests de `backend/test`. `backend/test/conftest.py` crea un archivo JSON temporal y datos aislados para cada test.

La aplicación FastAPI sirve también el frontend: `/` abre la oficina y `/portada.html` abre la cartellera. En Vercel, configura el directorio raíz del proyecto en la raíz del repositorio; `pyproject.toml` selecciona `backend.main:app`. Define `GEMINI_API_KEY` y `GEMINI_MODEL` en las variables de entorno de Vercel si vas a usar la IA.

## Variables de entorno

| Variable | Uso |
|---|---|
| `GEMINI_API_KEY` | Clave opcional de Gemini. `/config` solo indica si está configurada; no devuelve su valor. |
| `GEMINI_MODEL` | Modelo opcional de Gemini. Por defecto usa `gemini-3.5-flash-lite`. |
| `DEBUG` | Activa el indicador `debug` de `/config` cuando su valor es `true`. Por defecto es `false`. |

## Endpoints de la API

Todos los ejemplos usan `http://127.0.0.1:8000` como URL base. Los cuerpos JSON de las cartas requieren `remitent`, `destinatari`, `contingut` y `personatge`; `usuari_id` es opcional. El contenido no puede estar vacío ni compuesto solo por espacios.

### Cartas

| Método y URL | Descripción |
|---|---|
| `GET /cartas?limit=10&offset=0` | Lista las cartas. También admite el filtro opcional `personatge`. |
| `GET /cartas/{id}` | Consulta una carta por ID. |
| `POST /cartas` | Crea una carta. Responde `201 Created`. |
| `PUT /cartas/{id}` | Actualiza una carta existente. |
| `DELETE /cartas/{id}` | Elimina una carta. Responde `204 No Content`. |

#### Listar cartas

**Petición**

```http
GET http://127.0.0.1:8000/cartas?limit=10&offset=0
```

Cuerpo: ninguno.

**Respuesta `200 OK`**

```json
[
  {
    "id": 1,
    "remitent": "Maria",
    "destinatari": "Joan",
    "contingut": "Hola, com estàs?",
    "personatge": "Einstein"
  }
]
```

#### Consultar una carta

**Petición**

```http
GET http://127.0.0.1:8000/cartas/1
```

Cuerpo: ninguno.

**Respuesta `200 OK`**

```json
{
  "id": 1,
  "remitent": "Maria",
  "destinatari": "Joan",
  "contingut": "Hola, com estàs?",
  "personatge": "Einstein"
}
```

Si no existe el ID, la API responde `404` con `{"detail": "Carta no trobada"}`.

#### Crear una carta

**Petición**

```http
POST http://127.0.0.1:8000/cartas
Content-Type: application/json
```

```json
{
  "remitent": "Maria",
  "destinatari": "Joan",
  "contingut": "Hola, com estàs?",
  "personatge": "Einstein"
}
```

**Respuesta `201 Created`**

```json
{
  "id": 3,
  "remitent": "Maria",
  "destinatari": "Joan",
  "contingut": "Hola, com estàs?",
  "personatge": "Einstein",
  "usuari_id": null
}
```

El ID se genera a partir de las cartas guardadas. Si se envía la cookie `usuari_id`, esta se usa para asociar la carta al usuario.

#### Actualizar una carta

**Petición**

```http
PUT http://127.0.0.1:8000/cartas/1
Content-Type: application/json
```

```json
{
  "remitent": "Maria",
  "destinatari": "Joan",
  "contingut": "Te escribo de nuevo.",
  "personatge": "Einstein"
}
```

**Respuesta `200 OK`**

```json
{
  "id": 1,
  "remitent": "Maria",
  "destinatari": "Joan",
  "contingut": "Te escribo de nuevo.",
  "personatge": "Einstein"
}
```

Si el ID no existe, responde `404`.

#### Eliminar una carta

**Petición**

```http
DELETE http://127.0.0.1:8000/cartas/1
```

Cuerpo: ninguno.

**Respuesta:** `204 No Content`, sin cuerpo. Si el ID no existe, responde `404`.

### Usuarios

| Método y URL | Descripción |
|---|---|
| `POST /login?nom_usuari=Maria` | Crea la cookie `usuari_id`. |
| `GET /perfil` | Devuelve el usuario y sus cartas; requiere la cookie. |
| `DELETE /logout` | Elimina la cookie de sesión. |

Los endpoints de usuarios no llevan el prefijo `/cartas`; en Swagger aparecen bajo la etiqueta `Usuaris`. `/login` recibe `nom_usuari` como parámetro de consulta, no como cuerpo JSON.

### IA i Estadístiques

| Método y URL | Descripción |
|---|---|
| `POST /ia/resposta` | Genera una respuesta histórica en catalán para `personatge` y `carta`. |
| `GET /estadistiques` | Devuelve los totales públicos y el ránquing de personatges. |
| `GET /api/health` | Comprueba que la API está disponible. |

Ejemplo de `POST /ia/resposta`:

```json
{
  "personatge": "Einstein",
  "carta": "Què en penses de la curiositat?"
}
```

Ejemplo de `GET /estadistiques`:

```json
{
  "total_cartes": 2,
  "total_personatges": 2,
  "total_usuaris": 0,
  "paraules_mitjanes": 5,
  "personatges": [
    {"nom": "Einstein", "cartes": 1},
    {"nom": "Frida", "cartes": 1}
  ],
  "ia_configurada": false
}
```

## Estructura del proyecto

```text
projectoRaul/
├── backend/
│   ├── routers/
│   │   ├── cartes.py       # Endpoints de cartas, prefijo /cartas
│   │   ├── usuaris.py      # Endpoints de usuario y sesión
│   │   ├── ia.py           # Endpoint de respuestas generadas por Gemini
│   │   └── estadistiques.py # Totales públicos para la cartellera
│   ├── test/
│   │   ├── conftest.py     # Datos y archivo temporales por test
│   │   └── test_*.py       # Tests de API, cookies, errores y documentación
│   ├── .env.example        # Plantilla opcional de configuración
│   ├── cartas.json         # Datos persistidos de cartas
│   ├── db.py               # Archivo, lectura/escritura y lista compartida
│   ├── main.py             # Aplicación FastAPI, CORS y registro de routers
│   ├── models.py           # Modelo Pydantic Carta
│   └── requirements.txt    # Dependencias del backend
├── frontend/
│   ├── js/
│   │   ├── api.js          # Llamadas HTTP
│   │   ├── app.js          # Inicialización y eventos
│   │   ├── dom.js          # Renderizado, errores y almacenamiento del navegador
│   │   ├── portada.js      # Datos y renderizado de la cartellera
│   │   ├── transicio.js    # Transición de telón entre portada y oficina
│   │   └── utils.js        # Cookies y funciones auxiliares
│   ├── css/
│   │   ├── style.css       # Estilos de la interfaz
│   │   ├── portada.css     # Estilos de la cartellera
│   │   ├── transicio.css   # Telón animado entre páginas
│   │   └── boto.css        # Estilos compartidos de botones
│   ├── test/               # Tests de módulos y del cliente
│   ├── index.html          # Entrada del frontend
│   ├── portada.html        # Cartellera pública
│   └── package.json        # Dependencias y comando de tests
├── pytest.ini              # Configuración de descubrimiento de tests
└── README.md
```

## Decisiones técnicas

- **FastAPI** permite definir endpoints tipados, validar entradas con Pydantic y mantener Swagger actualizado a partir de las rutas.
- **Routers separados por recurso** mantienen la creación de la aplicación en `main.py` y agrupan los endpoints de cartas y usuarios. `cartes.py` añade el prefijo `/cartas` y la etiqueta `Cartes`; `usuaris.py` mantiene las rutas `/login`, `/perfil` y `/logout` bajo la etiqueta `Usuaris`.
- **`db.py` y JSON** ofrecen persistencia simple para el alcance didáctico del proyecto. No sustituyen a una base de datos para un despliegue con concurrencia o múltiples procesos.
- **Módulos ES6** separan API, DOM, utilidades y coordinación de la interfaz sin introducir un bundler.
- **CSS descriptivo** conserva las clases ya utilizadas por el HTML y JavaScript. No se renombra a BEM en este refactor para no afectar selectores ni ampliar el alcance.
