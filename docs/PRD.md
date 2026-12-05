## Modelo de datos inicial (Sprint 1)

### 1. Servicio
- `id` (string): identificador único del servicio (ej. `"corte-estilo"`).
- `nombre` (string): nombre visible en la carta y selector.
- `duracionMin` (number): duración en minutos usada para calcular el fin del intervalo.
- `precio` (number): tarifa referencial del servicio.

### 2. Reserva
- `id` (string): identificador único de la cita.
- `cliente` (string): nombre del cliente.
- `servicioId` (string): referencia al servicio elegido.
- `inicioMin` (number): hora de inicio expresada en minutos desde las `00:00`.
- `finMin` (number): hora de fin (`inicioMin + duracionMin`) usada para detectar choques.

### 3. TurnoCola
- `posicion` (number): orden consecutivo (`1..n`) tras ordenar por `inicioMin`.
- `cliente` (string): nombre del cliente en espera/turno.
- `servicioNombre` (string): nombre del servicio asignado.
- `rangoHorario` (string): intervalo legible en formato `HH:MM - HH:MM`.

## Modelo Entidad-Relacion - PostgreSQL (Sprint 2 · H10.1)

Evolucion del modelo inicial en memoria hacia PostgreSQL, alineada con las funcionalidades de Silla Urbana (clientes, barberos, servicios, reservas, cola) y normalizada mediante una tabla intermedia (reserva_servicios) para la relacion N:M entre reservas y servicios.

### Diagrama Entidad-Relacion

```mermaid
erDiagram
    CLIENTES {
        uuid id PK
        varchar nombre
        varchar telefono UK
        varchar correo
        timestamptz creado_en
    }

    BARBEROS {
        uuid id PK
        varchar nombre
        varchar especialidad
        int numero_silla UK
        boolean activo
        timestamptz creado_en
    }

    SERVICIOS {
        uuid id PK
        varchar slug UK
        varchar nombre
        int duracion_min
        numeric precio
        boolean activo
        timestamptz creado_en
    }

    RESERVAS {
        uuid id PK
        uuid cliente_id FK
        uuid barbero_id FK
        date fecha
        int inicio_min
        int fin_min
        varchar estado
        timestamptz creado_en
    }

    RESERVA_SERVICIOS {
        uuid reserva_id PK, FK
        uuid servicio_id PK, FK
        int duracion_aplicada_min
        numeric precio_aplicado
    }

    COLA_TURNOS {
        uuid id PK
        uuid reserva_id UK, FK
        date fecha
        int posicion
        varchar estado_turno
        timestamptz actualizado_en
    }

    CLIENTES ||--o{ RESERVAS : "solicita"
    BARBEROS ||--o{ RESERVAS : "atiende"
    RESERVAS ||--|{ RESERVA_SERVICIOS : "incluye"
    SERVICIOS ||--o{ RESERVA_SERVICIOS : "forma parte de"
    RESERVAS ||--o| COLA_TURNOS : "genera turno en"
```

### Descripcion de Entidades y Reglas de Integridad

1. **CLIENTES**: datos del cliente con telefono unico (UK) para evitar duplicados.
2. **BARBEROS**: barberos activos, especialidad y 
umero_silla unico.
3. **SERVICIOS**: catalogo de servicios con slug unico, duracion_min y precio.
4. **RESERVAS**: citas por cliente_id, arbero_id, echa, inicio_min, in_min y estado para deteccion de choques por intervalos.
5. **RESERVA_SERVICIOS (N:M)**: relacion muchos a muchos entre reservas y servicios con llave compuesta (reserva_id, servicio_id) y valores aplicados (duracion_aplicada_min, precio_aplicado).
6. **COLA_TURNOS**: cola del dia (echa, posicion) asociada a RESERVAS (eserva_id unico).

## Modelo Entidad-Relación (Sprint 2 · H10.1)

```mermaid
erDiagram
    clientes {
        int id PK
        varchar nombre
        varchar telefono
        varchar correo
    }
    barberos {
        int id PK
        varchar nombre
        varchar especialidad
        boolean activo
    }
    servicios {
        int id PK
        varchar slug UK
        varchar nombre
        int duracion_min
        numeric precio
        boolean activo
    }
    reservas {
        int id PK
        int cliente_id FK
        int barbero_id FK
        date fecha
        int inicio_min
        int fin_min
        varchar estado
    }
    reserva_servicios {
        int reserva_id PK,FK
        int servicio_id PK,FK
        int duracion_min
        numeric precio_unitario
    }
    cola_turnos {
        int id PK
        int reserva_id FK,UQ
        date fecha
        int posicion
        varchar estado_turno
    }

    clientes ||--o{ reservas : "solicita"
    barberos ||--o{ reservas : "atiende"
    reservas ||--o{ reserva_servicios : "incluye"
    servicios ||--o{ reserva_servicios : "forma_parte_de"
    reservas ||--o| cola_turnos : "genera_turno"
```

- **Relación muchos a muchos (N:M):** eservas y servicios se conectan mediante eserva_servicios (eserva_id, servicio_id).
- **Integridad y reglas de negocio:** claves primarias y foráneas, NOT NULL, UNIQUE, CHECK y detección de choques de horario por barbero y fecha.
