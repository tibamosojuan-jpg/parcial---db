# Parcial Bases de Datos Multimedia — USB 2026-1

## Descripción
Aplicación web con Node.js + Express + MySQL que consume **dos bases de datos separadas**:

| Base de datos    | Descripción                                                  |
|------------------|--------------------------------------------------------------|
| `db_academico`   | Profesores, títulos académicos y estado institucional        |
| `db_repositorio` | Tesis, autores, tutores, archivos adjuntos e historial       |

---

## Estructura del proyecto

```
parcial-db/
├── config/
│   ├── db.academico.js       # Conexión a db_academico
│   └── db.repositorio.js     # Conexión a db_repositorio
├── controllers/
│   ├── profesor.controller.js
│   └── tesis.controller.js
├── db/
│   ├── academico.sql         # Script de creación db_academico
│   └── repositorio.sql       # Script de creación db_repositorio
├── diagramas/
│   ├── academico.png         # Diagrama ER db_academico
│   └── repositorio.png       # Diagrama ER db_repositorio
├── routes/
│   ├── profesores.routes.js
│   └── tesis.routes.js
├── .env.example
├── .gitignore
├── index.js
└── package.json
```

---

## Instalación y configuración

### 1. Clonar e instalar dependencias
```bash
git clone <URL_REPO>
cd parcial-db
npm install
```

### 2. Crear las bases de datos en MySQL
```bash
mysql -u root -p < db/academico.sql
mysql -u root -p < db/repositorio.sql
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus credenciales de MySQL
```

### 4. Iniciar el servidor
```bash
npm start
# o en desarrollo:
npm run dev
```

---

## Endpoints

### Profesores (`db_academico`)

| Método | Ruta                   | Descripción           |
|--------|------------------------|-----------------------|
| POST   | `/api/profesores`      | Registrar un profesor |
| GET    | `/api/profesores`      | Listar profesores     |
| GET    | `/api/profesores/:id`  | Obtener un profesor   |

**Body para registrar profesor:**
```json
{
  "cedula": "12345678",
  "nombres": "Carlos",
  "apellidos": "Gómez",
  "email": "cgomez@usb.edu.co",
  "telefono": "3001234567",
  "fecha_vinculacion": "2020-01-15",
  "titulos": [
    {
      "titulo_id": 3,
      "institucion": "Universidad Nacional",
      "anio_obtencion": 2015
    }
  ]
}
```

### Tesis (`db_repositorio`)

| Método | Ruta                     | Descripción                  |
|--------|--------------------------|------------------------------|
| POST   | `/api/tesis`             | Registrar una tesis          |
| GET    | `/api/tesis`             | Listar tesis                 |
| GET    | `/api/tesis/:id/estado`  | Consultar estado de una tesis|

**Body para registrar tesis:**
```json
{
  "titulo": "Sistema de reconocimiento facial con IA",
  "resumen": "Investigación sobre modelos de deep learning...",
  "fecha_inicio": "2026-02-01",
  "fecha_fin_estimada": "2026-12-01",
  "tutor_principal_id": 1,
  "cotutor_id": 2,
  "autores": [
    {
      "cedula": "1020304050",
      "nombres": "Ana",
      "apellidos": "Martínez",
      "email": "ana.martinez@estudiante.usb.edu.co",
      "programa": "Ingeniería de Sistemas"
    }
  ]
}
```

---

## Reglas de negocio implementadas

- ✅ Toda tesis debe tener un **tutor principal** (obligatorio) y puede tener un **cotutor** (opcional).
- ✅ Un profesor **no puede tener más de 3 tesis activas** simultáneamente (estados: `en_progreso` o `en_revision`).
- ✅ El tutor debe existir y estar en estado **activo** en `db_academico`.
- ✅ El tutor principal y el cotutor **no pueden ser el mismo** profesor.
- ✅ Se registra un **historial de estados** por cada tesis.

---

## Títulos académicos disponibles (catálogo)

| ID | Nombre           | Nivel |
|----|------------------|-------|
| 1  | Pregrado         | 1     |
| 2  | Especialización  | 2     |
| 3  | Maestría         | 3     |
| 4  | Doctorado        | 4     |

## Estados de tesis disponibles

| Nombre       | Descripción                          |
|--------------|--------------------------------------|
| en_progreso  | Desarrollo activo                    |
| en_revision  | Enviada, siendo revisada             |
| aprobada     | Aprobada por el comité               |
| rechazada    | Requiere correcciones mayores        |
| suspendida   | Proceso temporalmente suspendido     |
