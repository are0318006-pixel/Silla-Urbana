// GET    /api/reservas       200 lista
// GET    /api/reservas/:id   200 una reserva · 404 si no existe
// POST   /api/reservas       201 creada      · 400 si los datos no son válidos · 409 si hay choque
// PUT    /api/reservas/:id   200 editada     · 400 · 404 · 409 si hay choque
// DELETE /api/reservas/:id   204 sin contenido · 404
import { Router } from 'express';
import { z } from 'zod';
import { ReservaInputSchema, type ReservaInput } from './reserva.model.ts';
import type { ReservaRepository } from './reserva.repository.ts';
import { hayChoqueHorario, type IntervaloHorario } from './reserva.schedule.ts';

const IdParam = z.coerce.number().int().positive();

async function tieneChoque(
  reservas: ReservaRepository,
  input: ReservaInput,
  excludeId?: number,
): Promise<boolean> {
  if (input.estado === 'cancelada') {
    return false;
  }
  const existentes = await reservas.listByBarberoFecha(input.barberoId, input.fecha);
  const intervalos: IntervaloHorario[] = existentes
    .filter((item) => item.id !== excludeId)
    .map((item) => ({
      id: item.id,
      inicioMin: item.inicioMin,
      finMin: item.finMin,
    }));
  intervalos.push({
    inicioMin: input.inicioMin,
    finMin: input.finMin,
  });
  return hayChoqueHorario(intervalos);
}

export function createReservaRouter(reservas: ReservaRepository): Router {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      res.json(await reservas.list());
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const id = IdParam.parse(req.params.id);
      const reserva = await reservas.findById(id);
      if (!reserva) {
        res.status(404).json({ error: 'Reserva no encontrada' });
        return;
      }
      res.json(reserva);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = ReservaInputSchema.parse(req.body);
      if (await tieneChoque(reservas, input)) {
        res.status(409).json({ error: 'Conflicto de horario con otra reserva del barbero' });
        return;
      }
      const created = await reservas.create(input);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const id = IdParam.parse(req.params.id);
      const input = ReservaInputSchema.parse(req.body);
      const actual = await reservas.findById(id);
      if (!actual) {
        res.status(404).json({ error: 'Reserva no encontrada' });
        return;
      }
      if (await tieneChoque(reservas, input, id)) {
        res.status(409).json({ error: 'Conflicto de horario con otra reserva del barbero' });
        return;
      }
      const updated = await reservas.update(id, input);
      if (!updated) {
        res.status(404).json({ error: 'Reserva no encontrada' });
        return;
      }
      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const id = IdParam.parse(req.params.id);
      const removed = await reservas.remove(id);
      res.status(removed ? 204 : 404).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}