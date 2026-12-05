import { request } from '../shared/http-client.ts';
import type { Reserva, ReservaInput } from './reserva.model.ts';

export const reservaApi = {
  list: () => request<Reserva[]>('/reservas'),
  getById: (id: number) => request<Reserva>(`/reservas/${id}`),
  create: (input: ReservaInput) =>
    request<Reserva>('/reservas', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: ReservaInput) =>
    request<Reserva>(`/reservas/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/reservas/${id}`, { method: 'DELETE' }),
};