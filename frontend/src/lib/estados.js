// Patrón STATE: cada estado conoce sus transiciones válidas y qué roles pueden ejecutarlas.
// Las reglas definitivas las valida el backend; esto solo decide qué botones mostrar.

export const norm = (valor) => (valor || '').toString().toUpperCase().trim().replace(/\s+/g, '_');

const ATENCION = ['Funcionario', 'Administrador', 'Supervisor'];
const GESTION = ['Administrador', 'Supervisor'];

export class EstadoSolicitud {
  constructor(codigo, etiqueta, transiciones = []) {
    this.codigo = codigo;
    this.etiqueta = etiqueta;
    this.transiciones = transiciones;
  }

  // Transiciones que el rol indicado puede ejecutar desde este estado
  transicionesPara(rol) {
    return this.transiciones.filter((t) => t.roles.includes(rol));
  }

  get esFinal() {
    return this.codigo === 'CERRADA';
  }
}

// Valores exactos que se envían al backend en PUT /solicitudes/{id}/estado
const t = (a, etiquetaBoton, roles, requiereObservacion = false) => ({
  a, etiquetaBoton, roles, requiereObservacion
});

export const ESTADOS = {
  REGISTRADA: new EstadoSolicitud('REGISTRADA', 'Registrada', []),
  ASIGNADA: new EstadoSolicitud('ASIGNADA', 'Asignada', [
    t('EN_PROCESO', 'Iniciar atención', ATENCION)
  ]),
  EN_PROCESO: new EstadoSolicitud('EN_PROCESO', 'En proceso', [
    t('RESUELTA', 'Marcar como resuelta', ATENCION, true)
  ]),
  RESUELTA: new EstadoSolicitud('RESUELTA', 'Resuelta', [
    t('CERRADA', 'Cerrar solicitud', ATENCION)
  ]),
  CERRADA: new EstadoSolicitud('CERRADA', 'Cerrada', [
    t('REABIERTA', 'Reabrir solicitud', GESTION, true)
  ]),
  REABIERTA: new EstadoSolicitud('REABIERTA', 'Reabierta', [
    t('EN_PROCESO', 'Retomar atención', ATENCION)
  ])
};

export const ORDEN_ESTADOS = Object.keys(ESTADOS);

export function obtenerEstado(valor) {
  const codigo = norm(valor);
  return ESTADOS[codigo] ?? new EstadoSolicitud(codigo, valor || '—', []);
}

export const etiquetaEstado = (valor) => obtenerEstado(valor).etiqueta;
