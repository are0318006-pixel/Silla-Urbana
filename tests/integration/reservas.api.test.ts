import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createPool } from '../../src/shared/db.ts';
import { createApp } from '../../src/app/create-app.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

let clienteId = 0;
let barberoId = 0;

beforeAll(async () => {
  await pool.query(
    'TRUNCATE TABLE cola_turnos, reserva_servicios, reservas, servicios, barberos, clientes RESTART IDENTITY CASCADE',
  );
  const clienteRes = await pool.query<{ id: number }>(
    `INSERT INTO clientes (nombre, telefono, correo)
     VALUES ($1, $2, $3)
     RETURNING id`,
    ['Cliente Prueba', '+584121234567', 'prueba@sillaurbana.local'],
  );
  const barberoRes = await pool.query<{ id: number }>(
    `INSERT INTO barberos (nombre, especialidad, numero_silla, activo)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    ['Barbero Prueba', 'Fade urbano', 1, true],
  );
  clienteId = clienteRes.rows[0].id;
  barberoId = barberoRes.rows[0].id;
});

beforeEach(async () => {
  await pool.query('TRUNCATE TABLE cola_turnos, reserva_servicios, reservas RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/reservas', () => {
  it('crea y lista reservas', async () => {
    const created = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 540,
      finMin: 585,
      estado: 'confirmada',
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 540,
      finMin: 585,
      estado: 'confirmada',
    });

    const list = await request(app).get('/api/reservas');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(created.body.id);
  });

  it('obtiene una reserva por id y responde 404 si no existe', async () => {
    const created = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-11',
      inicioMin: 600,
      finMin: 630,
    });

    const found = await request(app).get(`/api/reservas/${created.body.id}`);
    expect(found.status).toBe(200);
    expect(found.body.id).toBe(created.body.id);

    const missing = await request(app).get('/api/reservas/999999');
    expect(missing.status).toBe(404);
  });

  it('rechaza horarios inválidos con 400', async () => {
    const res = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 660,
      finMin: 600,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('rechaza con 409 si hay choque de horario y permite horarios contiguos', async () => {
    const first = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 540,
      finMin: 585,
      estado: 'confirmada',
    });
    expect(first.status).toBe(201);

    const overlap = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 570,
      finMin: 615,
      estado: 'pendiente',
    });
    expect(overlap.status).toBe(409);

    const contiguous = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-10',
      inicioMin: 585,
      finMin: 630,
      estado: 'pendiente',
    });
    expect(contiguous.status).toBe(201);
  });

  it('edita una reserva existente y rechaza edición si solapa con otra', async () => {
    const r1 = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-12',
      inicioMin: 480,
      finMin: 510,
      estado: 'pendiente',
    });
    const r2 = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-12',
      inicioMin: 540,
      finMin: 570,
      estado: 'pendiente',
    });

    const res = await request(app).put(`/api/reservas/${r1.body.id}`).send({
      clienteId,
      barberoId,
      fecha: '2026-12-12',
      inicioMin: 510,
      finMin: 540,
      estado: 'completada',
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      inicioMin: 510,
      finMin: 540,
      estado: 'completada',
    });

    const clash = await request(app).put(`/api/reservas/${r2.body.id}`).send({
      clienteId,
      barberoId,
      fecha: '2026-12-12',
      inicioMin: 520,
      finMin: 560,
      estado: 'pendiente',
    });
    expect(clash.status).toBe(409);
  });

  it('elimina una reserva y luego responde 404', async () => {
    const created = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: '2026-12-13',
      inicioMin: 720,
      finMin: 750,
    });

    expect((await request(app).delete(`/api/reservas/${created.body.id}`)).status).toBe(204);
    expect((await request(app).get(`/api/reservas/${created.body.id}`)).status).toBe(404);
  });

  it('no permite inyección SQL en fecha: se trata como dato parametrizado', async () => {
    const malicious = "2026-12-14'; DROP TABLE reservas; --";
    const res = await request(app).post('/api/reservas').send({
      clienteId,
      barberoId,
      fecha: malicious,
      inicioMin: 600,
      finMin: 630,
    });
    expect(res.status).toBe(400);

    const list = await request(app).get('/api/reservas');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(0);
  });
});