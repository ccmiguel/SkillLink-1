// src/pages/Tutorias/Calificaciones.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { calificacionApi } from '../../services/calificacionApi';

const Calificaciones = () => {
  const { id } = useParams(); // id de la tutoría
  const [estudiantes, setEstudiantes] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [calificaciones, setCalificaciones] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
    try {
      // En una implementación real, aquí harías las llamadas a la API
      // Para cargar estudiantes inscritos y evaluaciones de la tutoría
      
      // Datos de ejemplo - reemplaza con llamadas reales a tu API
      const estudiantesEjemplo = [
        { id_estudiante: 1, nombres: 'Juan', apellidos: 'Pérez' },
        { id_estudiante: 2, nombres: 'María', apellidos: 'Gómez' },
        { id_estudiante: 3, nombres: 'Carlos', apellidos: 'López' }
      ];
      
      const evaluacionesEjemplo = [
        { id_evaluacion: 1, nombre_evaluacion: 'Examen Parcial 1' },
        { id_evaluacion: 2, nombre_evaluacion: 'Examen Parcial 2' },
        { id_evaluacion: 3, nombre_evaluacion: 'Trabajo Final' }
      ];

      setEstudiantes(estudiantesEjemplo);
      setEvaluaciones(evaluacionesEjemplo);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando datos:', error);
      setLoading(false);
    }
  };

  const handleCalificar = async (id_evaluacion, id_estudiante, nota) => {
    if (nota < 0 || nota > 100) {
      alert('La nota debe estar entre 0 y 100');
      return;
    }

    try {
      const response = await calificacionApi.calificarEvaluacion(
        id_evaluacion, 
        id_estudiante, 
        nota
      );
      
      // Actualizar estado local
      setCalificaciones(prev => ({
        ...prev,
        [`${id_evaluacion}-${id_estudiante}`]: nota
      }));
      
      console.log('Calificación guardada:', response.data);
    } catch (error) {
      console.error('Error calificando:', error);
      alert('Error al guardar calificación');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Gestión de Calificaciones - Tutoría #{id}
        </h1>
        <Link 
          to={`/dashboard/tutorias/${id}`}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
        >
          Volver a Tutoría
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-max">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                <th className="p-4 text-left font-semibold text-gray-900 dark:text-white">
                  Estudiante
                </th>
                {evaluaciones.map(evaluacion => (
                  <th key={evaluacion.id_evaluacion} className="p-4 text-center font-semibold text-gray-900 dark:text-white">
                    {evaluacion.nombre_evaluacion}
                  </th>
                ))}
                <th className="p-4 text-center font-semibold text-gray-900 dark:text-white">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {estudiantes.map(estudiante => (
                <tr key={estudiante.id_estudiante} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="p-4 font-medium text-gray-900 dark:text-white">
                    {estudiante.nombres} {estudiante.apellidos}
                  </td>
                  
                  {evaluaciones.map(evaluacion => (
                    <td key={evaluacion.id_evaluacion} className="p-4 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-center dark:bg-gray-700 dark:text-white"
                        placeholder="0-100"
                        onChange={(e) => handleCalificar(
                          evaluacion.id_evaluacion, 
                          estudiante.id_estudiante, 
                          parseFloat(e.target.value)
                        )}
                      />
                    </td>
                  ))}
                  
                  <td className="p-4 text-center">
                    <Link
                      to={`/dashboard/tutorias/${id}/reporte-calificaciones?estudiante=${estudiante.id_estudiante}`}
                      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                    >
                      Ver Reporte
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {estudiantes.length === 0 && (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            No hay estudiantes inscritos en esta tutoría
          </div>
        )}
      </div>

      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
          Instrucciones:
        </h3>
        <ul className="text-blue-700 dark:text-blue-400 text-sm list-disc list-inside space-y-1">
          <li>Ingresa las calificaciones entre 0 y 100</li>
          <li>Las calificaciones se guardan automáticamente</li>
          <li>Haz clic en "Ver Reporte" para ver la nota final del estudiante</li>
        </ul>
      </div>
    </div>
  );
};

export default Calificaciones;