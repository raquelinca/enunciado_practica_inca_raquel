let mockReminders = [
  {
    id: 1,
    title: "Reunión con equipo de desarrollo",
    description: "Revisar avances del sprint actual y planificar siguiente iteración",
    due_at: "2026-01-10T10:00:00Z",
    priority: "HIGH",
    status: "PENDING"
  },
  {
    id: 2,
    title: "Comprar despensa",
    description: "Leche, pan, huevos, frutas y verduras",
    due_at: "2026-01-08T18:00:00Z",
    priority: "MEDIUM",
    status: "PENDING"
  },
  {
    id: 3,
    title: "Llamar al doctor",
    description: "Agendar cita de control mensual",
    due_at: "2026-01-05T09:00:00Z",
    priority: "HIGH",
    status: "DONE"
  },
  {
    id: 4,
    title: "Pagar servicios",
    description: "Luz, agua, internet",
    due_at: "2026-01-15T23:59:00Z",
    priority: "HIGH",
    status: "PENDING"
  },
  {
    id: 5,
    title: "Gimnasio",
    description: "Sesión de entrenamiento cardiovascular",
    due_at: "2026-01-07T07:00:00Z",
    priority: "LOW",
    status: "PENDING"
  },
  {
    id: 6,
    title: "Entregar proyecto final",
    description: "Sistema de gestión de recordatorios completo",
    due_at: "2026-01-20T23:59:00Z",
    priority: "HIGH",
    status: "PENDING"
  }
];

let nextId = 7;

// Simular delay de red
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockReminderService = {
  getAll: async () => {
    await delay(500);
    return { data: [...mockReminders] };
  },

  getById: async (id) => {
    await delay(300);
    const reminder = mockReminders.find(r => r.id === id);
    if (!reminder) {
      throw {
        response: {
          status: 404,
          data: { message: 'Recordatorio no encontrado' }
        }
      };
    }
    return { data: reminder };
  },

  create: async (reminder) => {
    await delay(500);
    const newReminder = { 
      ...reminder, 
      id: nextId++,
      due_at: reminder.due_at || new Date().toISOString()
    };
    mockReminders.push(newReminder);
    return { data: newReminder };
  },

  update: async (id, reminder) => {
    await delay(500);
    const index = mockReminders.findIndex(r => r.id === id);
    if (index === -1) {
      throw {
        response: {
          status: 404,
          data: { message: 'Recordatorio no encontrado' }
        }
      };
    }
    mockReminders[index] = { ...reminder, id };
    return { data: mockReminders[index] };
  },

  delete: async (id) => {
    await delay(500);
    const index = mockReminders.findIndex(r => r.id === id);
    if (index === -1) {
      throw {
        response: {
          status: 404,
          data: { message: 'Recordatorio no encontrado' }
        }
      };
    }
    mockReminders = mockReminders.filter(r => r.id !== id);
    return { data: null };
  },

  findByStatus: async (status) => {
    await delay(500);
    const filtered = mockReminders.filter(r => r.status === status);
    return { data: filtered };
  },

  findByPriority: async (priority) => {
    await delay(500);
    const filtered = mockReminders.filter(r => r.priority === priority);
    return { data: filtered };
  },

  searchByTitle: async (title) => {
    await delay(500);
    const searchTerm = title.toLowerCase().trim();
    const filtered = mockReminders.filter(r => 
      r.title.toLowerCase().includes(searchTerm)
    );
    return { data: filtered };
  },
};

export default { mockReminderService };