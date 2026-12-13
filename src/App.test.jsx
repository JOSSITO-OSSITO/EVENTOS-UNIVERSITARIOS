import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';
import * as api from './api';

vi.mock('./api', () => ({
  getEventos: vi.fn(),
  createEvento: vi.fn(),
  updateEvento: vi.fn(),
  deleteEvento: vi.fn(),
  getParticipantes: vi.fn(),
  createParticipante: vi.fn(),
}));

const eventosMock = [
  { id: 1, titulo: 'Congreso de Sistemas', tipo: 'Conferencia', fecha: '2026-12-20', lugar: 'Auditorio A', cupo: 100 },
  { id: 2, titulo: 'Taller de React', tipo: 'Taller', fecha: '2026-12-22', lugar: 'Lab 2', cupo: 30 },
];

const participantesMock = [
  { id: 1, nombre: 'Ana Lopez', correo: 'ana@uni.edu', rol: 'Estudiante', eventoId: 1 },
];

describe('Eventos Universitarios - Frontend e Integracion', () => {
  beforeEach(() => {
    api.getEventos.mockReset();
    api.getParticipantes.mockReset();
    api.createEvento.mockReset();
    api.deleteEvento.mockReset();
    api.createParticipante.mockReset();

    api.getEventos.mockResolvedValue({ data: eventosMock });
    api.getParticipantes.mockResolvedValue({ data: participantesMock });
    api.createEvento.mockResolvedValue({ data: { id: 3 } });
    api.deleteEvento.mockResolvedValue({ data: {} });
    api.createParticipante.mockResolvedValue({ data: { id: 2 } });
  });

  it('carga y muestra eventos con su conteo de inscritos', async () => {
    render(<App />);
    expect(await screen.findByText('Congreso de Sistemas')).toBeInTheDocument();
    expect(screen.getByText('Taller de React')).toBeInTheDocument();
    expect(screen.getByText(/Inscritos: 1 \/ 100/i)).toBeInTheDocument();
  });

  it('filtra eventos al escribir en el buscador', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Congreso de Sistemas');

    const buscador = screen.getByPlaceholderText(/buscar evento/i);
    await user.type(buscador, 'React');

    expect(screen.queryByText('Congreso de Sistemas')).not.toBeInTheDocument();
    expect(screen.getByText('Taller de React')).toBeInTheDocument();
  });

  it('registra un nuevo evento llamando a createEvento y recarga la lista', async () => {
    const user = userEvent.setup();
    api.getEventos
      .mockResolvedValueOnce({ data: eventosMock })
      .mockResolvedValueOnce({
        data: [
          ...eventosMock,
          { id: 3, titulo: 'Seminario IA', tipo: 'Seminario', fecha: '2026-12-25', lugar: 'Sala 1', cupo: 40 },
        ],
      });

    render(<App />);
    await screen.findByText('Congreso de Sistemas');

    await user.type(screen.getByPlaceholderText(/^t/i), 'Seminario IA');
    const dateInput = document.querySelector('input[type="date"]');
    await user.type(dateInput, '2026-12-25');
    await user.type(screen.getByPlaceholderText(/lugar/i), 'Sala 1');
    await user.click(screen.getByRole('button', { name: /registrar/i }));

    await waitFor(() => {
      expect(api.createEvento).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Seminario IA')).toBeInTheDocument();
  });

  it('elimina un evento al pulsar Eliminar', async () => {
    const user = userEvent.setup();
    api.getEventos
      .mockResolvedValueOnce({ data: eventosMock })
      .mockResolvedValueOnce({ data: [eventosMock[1]] });

    render(<App />);
    await screen.findByText('Congreso de Sistemas');

    const botonesEliminar = screen.getAllByRole('button', { name: /eliminar/i });
    await user.click(botonesEliminar[0]);

    await waitFor(() => {
      expect(api.deleteEvento).toHaveBeenCalledWith(1);
    });
    await waitFor(() => {
      expect(screen.queryByText('Congreso de Sistemas')).not.toBeInTheDocument();
    });
  });

  it('navega a Participantes y permite inscribir un nuevo participante', async () => {
    const user = userEvent.setup();
    api.getParticipantes.mockResolvedValue({
      data: [
        ...participantesMock,
        { id: 2, nombre: 'Carlos Quispe', correo: 'carlos@uni.edu', rol: 'Estudiante', eventoId: 1 },
      ],
    });

    render(<App />);
    await screen.findByText('Congreso de Sistemas');

    await user.click(screen.getByRole('link', { name: /participantes/i }));
    expect(await screen.findByText('Participantes e Inscripciones')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/nombre/i), 'Carlos Quispe');
    await user.type(screen.getByPlaceholderText(/correo/i), 'carlos@uni.edu');
    await user.click(screen.getByRole('button', { name: /inscribir/i }));

    await waitFor(() => {
      expect(api.createParticipante).toHaveBeenCalledTimes(1);
    });
    const tabla = screen.getByRole('table');
    expect(await within(tabla).findByText('Carlos Quispe')).toBeInTheDocument();
  });
});