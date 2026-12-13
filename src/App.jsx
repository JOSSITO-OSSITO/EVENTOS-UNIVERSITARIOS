import { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import {
  createEvento,
  createParticipante,
  deleteEvento,
  getEventos,
  getParticipantes,
  updateEvento,
} from './api';

function EventosView() {
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ titulo: '', tipo: 'Conferencia', fecha: '', lugar: '', cupo: 50 });

  const cargar = async () => {
    const [e, p] = await Promise.all([getEventos(), getParticipantes()]);
    setEventos(e.data);
    setParticipantes(p.data);
  };

  useEffect(() => { cargar(); }, []);

  const guardar = async (e) => {
    e.preventDefault();
    if (editId) {
      await updateEvento(editId, form);
      setEditId(null);
    } else {
      await createEvento(form);
    }
    setForm({ titulo: '', tipo: 'Conferencia', fecha: '', lugar: '', cupo: 50 });
    cargar();
  };

  const editar = (ev) => {
    setEditId(ev.id);
    setForm({ titulo: ev.titulo, tipo: ev.tipo, fecha: ev.fecha, lugar: ev.lugar, cupo: ev.cupo });
  };

  const eliminar = async (id) => {
    await deleteEvento(id);
    cargar();
  };

  const filtrados = eventos.filter((ev) =>
    `${ev.titulo} ${ev.tipo} ${ev.lugar}`.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Gestión de Eventos</h3>
        <input
          className="form-control w-auto"
          placeholder="Buscar evento..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <form onSubmit={guardar} className="card card-body mb-4">
        <h5>{editId ? 'Editar Evento' : 'Nuevo Evento'}</h5>
        <div className="row g-2">
          <div className="col-md-4">
            <input className="form-control" placeholder="Título" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option>Conferencia</option>
              <option>Taller</option>
              <option>Seminario</option>
            </select>
          </div>
          <div className="col-md-2">
            <input type="date" className="form-control" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <input className="form-control" placeholder="Lugar" value={form.lugar} onChange={(e) => setForm({ ...form, lugar: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <input type="number" className="form-control" min="1" value={form.cupo} onChange={(e) => setForm({ ...form, cupo: Number(e.target.value) })} required />
          </div>
        </div>
        <div className="mt-2 d-flex gap-2">
          <button className="btn btn-primary" type="submit">{editId ? 'Actualizar' : 'Registrar'}</button>
          {editId && <button className="btn btn-secondary" type="button" onClick={() => { setEditId(null); setForm({ titulo: '', tipo: 'Conferencia', fecha: '', lugar: '', cupo: 50 }); }}>Cancelar</button>}
        </div>
      </form>

      <div className="row">
        {filtrados.map((ev) => {
          const inscritos = participantes.filter((p) => Number(p.eventoId) === Number(ev.id)).length;
          return (
            <div className="col-md-4 mb-3" key={ev.id}>
              <div className="card h-100">
                <div className="card-body">
                  <span className="badge bg-info text-dark mb-1">{ev.tipo}</span>
                  <h5>{ev.titulo}</h5>
                  <p className="mb-1 small">Fecha: {ev.fecha} | Lugar: {ev.lugar}</p>
                  <p className="small">Inscritos: {inscritos} / {ev.cupo}</p>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => editar(ev)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(ev.id)}>Eliminar</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ParticipantesView() {
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [form, setForm] = useState({ nombre: '', correo: '', rol: 'Estudiante', eventoId: '' });

  const cargar = async () => {
    const [e, p] = await Promise.all([getEventos(), getParticipantes()]);
    setEventos(e.data);
    setParticipantes(p.data);
    if (e.data.length > 0 && !form.eventoId) setForm((prev) => ({ ...prev, eventoId: e.data[0].id }));
  };

  useEffect(() => { cargar(); }, []);

  const inscribir = async (e) => {
    e.preventDefault();
    await createParticipante({ ...form, eventoId: Number(form.eventoId) });
    setForm((prev) => ({ ...prev, nombre: '', correo: '' }));
    cargar();
  };

  const lista = filtro ? participantes.filter((p) => Number(p.eventoId) === Number(filtro)) : participantes;

  return (
    <div className="container">
      <h3 className="mb-3">Participantes e Inscripciones</h3>
      <form onSubmit={inscribir} className="card card-body mb-4">
        <div className="row g-2">
          <div className="col-md-3"><input className="form-control" placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></div>
          <div className="col-md-3"><input type="email" className="form-control" placeholder="Correo" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required /></div>
          <div className="col-md-2">
            <select className="form-select" value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}>
              <option>Estudiante</option>
              <option>Docente</option>
            </select>
          </div>
          <div className="col-md-4">
            <select className="form-select" value={form.eventoId} onChange={(e) => setForm({ ...form, eventoId: e.target.value })}>
              {eventos.map((ev) => <option key={ev.id} value={ev.id}>{ev.titulo}</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-success mt-2 align-self-start" type="submit">Inscribir</button>
      </form>

      <div className="d-flex justify-content-between mb-2">
        <h5>Lista de Inscritos</h5>
        <select className="form-select w-auto" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos los eventos</option>
          {eventos.map((ev) => <option key={ev.id} value={ev.id}>{ev.titulo}</option>)}
        </select>
      </div>

      <table className="table table-bordered">
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Evento</th></tr></thead>
        <tbody>
          {lista.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.correo}</td>
              <td>{p.rol}</td>
              <td>{eventos.find((e) => Number(e.id) === Number(p.eventoId))?.titulo || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container">
          <span className="navbar-brand">Eventos Universitarios</span>
          <div className="d-flex gap-3">
            <NavLink className="nav-link text-white" to="/">Eventos</NavLink>
            <NavLink className="nav-link text-white" to="/participantes">Participantes</NavLink>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<EventosView />} />
        <Route path="/participantes" element={<ParticipantesView />} />
      </Routes>
    </BrowserRouter>
  );
}