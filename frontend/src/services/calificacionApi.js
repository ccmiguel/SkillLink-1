// src/services/calificacionApi.js (versión simplificada)
import axios from 'axios';

// URL directa - ajusta el puerto según tu backend
const API_BASE_URL = 'http://localhost:3000/api';

export const calificacionApi = {
  // Calificación manual de evaluación
  calificarEvaluacion: (id_evaluacion, id_estudiante, nota_final) => 
    axios.post(`${API_BASE_URL}/calificaciones/evaluacion/${id_evaluacion}/estudiante/${id_estudiante}`, 
      { nota_final }),
  
  // Calificación automática
  calificacionAutomatica: (data) => 
    axios.post(`${API_BASE_URL}/calificaciones/calificacion-automatica`, data),
  
  // Nota final con pesos
  getNotaFinal: (id_tutoria, id_estudiante) => 
    axios.get(`${API_BASE_URL}/calificaciones/tutoria/${id_tutoria}/estudiante/${id_estudiante}/nota-final`),
  
  // Obtener calificaciones por evaluación
  getCalificacionesByEvaluacion: (id_evaluacion) => 
    axios.get(`${API_BASE_URL}/calificaciones/evaluacion/${id_evaluacion}`),
  
  // Obtener calificaciones por estudiante
  getCalificacionesByEstudiante: (id_estudiante) => 
    axios.get(`${API_BASE_URL}/calificaciones/estudiante/${id_estudiante}`)
};