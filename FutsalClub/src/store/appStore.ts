import { create } from 'zustand';
import { Socio, PagoMensualidad, Torneo, Tarea, Club } from '../domain/entities';
import { storage } from '../data/storage/asyncStorage';
import { v4 as uuidv4 } from 'uuid';

interface AppState {
  socios: Socio[];
  pagos: PagoMensualidad[];
  torneos: Torneo[];
  tareas: Tarea[];
  club: Club;
  isLoading: boolean;

  loadData: () => Promise<void>;

  addSocio: (socio: Omit<Socio, 'id'>) => Promise<void>;
  updateSocio: (id: string, socio: Partial<Socio>) => Promise<void>;
  deleteSocio: (id: string) => Promise<void>;

  addPago: (pago: Omit<PagoMensualidad, 'id'>) => Promise<void>;
  getPagosBySocio: (socioId: string) => PagoMensualidad[];

  addTorneo: (torneo: Omit<Torneo, 'id'>) => Promise<void>;
  updateTorneo: (id: string, torneo: Partial<Torneo>) => Promise<void>;
  deleteTorneo: (id: string) => Promise<void>;

  addTarea: (tarea: Omit<Tarea, 'id'>) => Promise<void>;
  updateTarea: (id: string, tarea: Partial<Tarea>) => Promise<void>;
  deleteTarea: (id: string) => Promise<void>;

  updateClub: (club: Partial<Club>) => Promise<void>;
}

const initialClub: Club = {
  id: '1',
  nombre: 'Club de Futsal',
  icono: '⚽',
};

export const useAppStore = create<AppState>((set, get) => ({
  socios: [],
  pagos: [],
  torneos: [],
  tareas: [],
  club: initialClub,
  isLoading: true,

  loadData: async () => {
    const [socios, pagos, torneos, tareas, club] = await Promise.all([
      storage.get<Socio[]>(storage.KEYS.SOCIOS),
      storage.get<PagoMensualidad[]>(storage.KEYS.PAGOS),
      storage.get<Torneo[]>(storage.KEYS.TORNEOS),
      storage.get<Tarea[]>(storage.KEYS.TAREAS),
      storage.get<Club>(storage.KEYS.CLUB),
    ]);

    set({
      socios: socios || [],
      pagos: pagos || [],
      torneos: torneos || [],
      tareas: tareas || [],
      club: club || initialClub,
      isLoading: false,
    });
  },

  addSocio: async (socioData) => {
    const newSocio: Socio = { ...socioData, id: uuidv4() };
    const newSocios = [...get().socios, newSocio];
    await storage.set(storage.KEYS.SOCIOS, newSocios);
    set({ socios: newSocios });
  },

  updateSocio: async (id, updates) => {
    const newSocios = get().socios.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    );
    await storage.set(storage.KEYS.SOCIOS, newSocios);
    set({ socios: newSocios });
  },

  deleteSocio: async (id) => {
    const newSocios = get().socios.filter((s) => s.id !== id);
    await storage.set(storage.KEYS.SOCIOS, newSocios);
    set({ socios: newSocios });
  },

  addPago: async (pagoData) => {
    const newPago: PagoMensualidad = { ...pagoData, id: uuidv4() };
    const newPagos = [...get().pagos, newPago];
    await storage.set(storage.KEYS.PAGOS, newPagos);
    set({ pagos: newPagos });
  },

  getPagosBySocio: (socioId) => {
    return get().pagos.filter((p) => p.socioId === socioId);
  },

  addTorneo: async (torneoData) => {
    const newTorneo: Torneo = { ...torneoData, id: uuidv4() };
    const newTorneos = [...get().torneos, newTorneo];
    await storage.set(storage.KEYS.TORNEOS, newTorneos);
    set({ torneos: newTorneos });
  },

  updateTorneo: async (id, updates) => {
    const newTorneos = get().torneos.map((t) =>
      t.id === id ? { ...t, ...updates } : t
    );
    await storage.set(storage.KEYS.TORNEOS, newTorneos);
    set({ torneos: newTorneos });
  },

  deleteTorneo: async (id) => {
    const newTorneos = get().torneos.filter((t) => t.id !== id);
    const newTareas = get().tareas.filter((t) => t.torneoId !== id);
    await storage.set(storage.KEYS.TORNEOS, newTorneos);
    await storage.set(storage.KEYS.TAREAS, newTareas);
    set({ torneos: newTorneos, tareas: newTareas });
  },

  addTarea: async (tareaData) => {
    const newTarea: Tarea = { ...tareaData, id: uuidv4() };
    const newTareas = [...get().tareas, newTarea];
    await storage.set(storage.KEYS.TAREAS, newTareas);
    set({ tareas: newTareas });
  },

  updateTarea: async (id, updates) => {
    const newTareas = get().tareas.map((t) =>
      t.id === id ? { ...t, ...updates } : t
    );
    await storage.set(storage.KEYS.TAREAS, newTareas);
    set({ tareas: newTareas });
  },

  deleteTarea: async (id) => {
    const newTareas = get().tareas.filter((t) => t.id !== id);
    await storage.set(storage.KEYS.TAREAS, newTareas);
    set({ tareas: newTareas });
  },

  updateClub: async (updates) => {
    const newClub = { ...get().club, ...updates };
    await storage.set(storage.KEYS.CLUB, newClub);
    set({ club: newClub });
  },
}));
