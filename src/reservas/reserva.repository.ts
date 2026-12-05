import type { Pool } from 'pg';
import type { EstadoReserva, Reserva, ReservaInput } from './reserva.model.ts';

interface ReservaRow {
  id: number;
  cliente_id: number;
  barbero_id: number;
  fecha: string | Date;
  inicio_min: number;
  fin_min: number;
  estado: EstadoReserva;
  creado_en: string | Date;
}

const COLUMNS = 'id, cliente_id, barbero_id, fecha, inicio_min, fin_min, estado, creado_en';

function formatFecha(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function formatIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toReserva(row: ReservaRow): Reserva {
  return {
    id: row.id,
    clienteId: row.cliente_id,
    barberoId: row.barbero_id,
    fecha: formatFecha(row.fecha),
    inicioMin: row.inicio_min,
    finMin: row.fin_min,
    estado: row.estado,
    creadoEn: formatIso(row.creado_en),
  };
}

export function createReservaRepository(pool: Pool) {
  return {
    async list(): Promise<Reserva[]> {
      const { rows } = await pool.query<ReservaRow>(
        `SELECT ${COLUMNS} FROM reservas ORDER BY fecha DESC, inicio_min DESC, id DESC LIMIT 500`,
      );
      return rows.map(toReserva);
    },

    async listByBarberoFecha(barberoId: number, fecha: string): Promise<Reserva[]> {
      const { rows } = await pool.query<ReservaRow>(
        `SELECT ${COLUMNS}
         FROM reservas
         WHERE barbero_id = $1
           AND fecha = $2::date
           AND estado <> 'cancelada'
         ORDER BY inicio_min ASC, fin_min ASC, id ASC`,
        [barberoId, fecha],
      );
      return rows.map(toReserva);
    },

    async findById(id: number): Promise<Reserva | null> {
      const { rows } = await pool.query<ReservaRow>(
        `SELECT ${COLUMNS} FROM reservas WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toReserva(row) : null;
    },

    async create(input: ReservaInput): Promise<Reserva> {
      const { rows } = await pool.query<ReservaRow>(
        `INSERT INTO reservas (cliente_id, barbero_id, fecha, inicio_min, fin_min, estado)
         VALUES ($1, $2, $3::date, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [input.clienteId, input.barberoId, input.fecha, input.inicioMin, input.finMin, input.estado],
      );
      return toReserva(rows[0]);
    },

    async update(id: number, input: ReservaInput): Promise<Reserva | null> {
      const { rows } = await pool.query<ReservaRow>(
        `UPDATE reservas
         SET cliente_id = $1,
             barbero_id = $2,
             fecha = $3::date,
             inicio_min = $4,
             fin_min = $5,
             estado = $6
         WHERE id = $7
         RETURNING ${COLUMNS}`,
        [
          input.clienteId,
          input.barberoId,
          input.fecha,
          input.inicioMin,
          input.finMin,
          input.estado,
          id,
        ],
      );
      const row = rows[0];
      return row ? toReserva(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const { rowCount } = await pool.query('DELETE FROM reservas WHERE id = $1', [id]);
      return (rowCount ?? 0) > 0;
    },
  };
}

export type ReservaRepository = ReturnType<typeof createReservaRepository>;