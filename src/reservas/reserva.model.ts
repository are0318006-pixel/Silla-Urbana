import { z } from 'zod';

export const ESTADOS_RESERVA = [
  'pendiente',
  'confirmada',
  'en_atencion',
  'completada',
  'cancelada',
] as const;

export type EstadoReserva = (typeof ESTADOS_RESERVA)[number];

export interface Reserva {
  id: number;
  clienteId: number;
  barberoId: number;
  fecha: string;
  inicioMin: number;
  finMin: number;
  estado: EstadoReserva;
  creadoEn: string;
}

export const ReservaInputSchema = z
  .object({
    clienteId: z.coerce.number().int().positive(),
    barberoId: z.coerce.number().int().positive(),
    fecha: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha YYYY-MM-DD'),
    inicioMin: z.coerce.number().int().min(0).max(1439),
    finMin: z.coerce.number().int().min(1).max(1440),
    estado: z.enum(ESTADOS_RESERVA).optional().default('pendiente'),
  })
  .refine((data) => data.finMin > data.inicioMin, {
    message: 'finMin debe ser mayor que inicioMin',
    path: ['finMin'],
  });

export type ReservaInput = z.infer<typeof ReservaInputSchema>;