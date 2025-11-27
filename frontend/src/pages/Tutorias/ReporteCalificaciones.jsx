// components/ReporteCalificaciones.jsx
import React, { useState, useEffect } from 'react';
import { calificacionApi } from '../../services/calificacionApi'; // ✅ Importar servicio

const ReporteCalificaciones = ({ tutoria, estudiante }) => {
  const { id } = useParams(); // id de la tutoría
  const [searchParams] = useSearchParams();
  const estudianteId = searchParams.get('estudiante');
  
  const [notaFinal, setNotaFinal] = useState(null);
  const [detalleCalificaciones, setDetalleCalificaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estudianteInfo, setEstudianteInfo] = useState(null);

  useEffect(() => {
    if (id && estudianteId) {
      cargarReporte();
      cargarEstudianteInfo();
    }
  }, [id, estudianteId]);

  const cargarEstudianteInfo = async () => {
    // Aquí cargarías la información del estudiante
    setEstudianteInfo({
      id_estudiante: estudianteId,
      nombres: 'Estudiante',
      apellidos: 'Ejemplo'
    });
  };

  const cargarReporte = async () => {
    setLoading(true);
    try {
      const [responseFinal, responseDetalle] = await Promise.all([
        calificacionApi.getNotaFinal(id, estudianteId),
        calificacionApi.getCalificacionesByEstudiante(estudianteId)
      ]);

      setNotaFinal(responseFinal.data);
      setDetalleCalificaciones(responseDetalle.data.calificaciones || []);
    } catch (error) {
      console.error('Error cargando reporte:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Resumen final */}
      {notaFinal && (
        <div className={`p-6 rounded-lg border-2 ${
          notaFinal.aprobado 
            ? 'border-green-200 bg-green-50 dark:bg-green-900/20' 
            : 'border-red-200 bg-red-50 dark:bg-red-900/20'
        }`}>
          <h3 className="text-xl font-bold mb-2">Nota Final: {notaFinal.nota_final}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p><strong>Evaluaciones:</strong> {notaFinal.promedio_evaluaciones}</p>
              <p><strong>Actividades:</strong> {notaFinal.promedio_actividades}</p>
            </div>
            <div>
              <p><strong>Total Eval:</strong> {notaFinal.total_evaluaciones}</p>
              <p><strong>Total Act:</strong> {notaFinal.total_actividades}</p>
            </div>
          </div>
          <p className={`text-lg font-semibold mt-2 ${
            notaFinal.aprobado ? 'text-green-700' : 'text-red-700'
          }`}>
            Estado: {notaFinal.aprobado ? 'Aprobado' : 'Reprobado'}
          </p>
        </div>
      )}

      {/* Tabla de calificaciones detalladas */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <h4 className="text-lg font-semibold p-4 border-b">Detalle de Calificaciones</h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                <th className="p-3 text-left">Evaluación</th>
                <th className="p-3 text-left">Nota Final</th>
                <th className="p-3 text-left">Fecha</th>
                <th className="p-3 text-left">Porcentaje</th>
              </tr>
            </thead>
            <tbody>
              {detalleCalificaciones.map((calif, index) => (
                <tr key={calif.id_calificacion || index} className="border-b dark:border-gray-700">
                  <td className="p-3">{calif.nombre_evaluacion}</td>
                  <td className="p-3">{calif.nota_final}</td>
                  <td className="p-3">
                    {calif.fecha_calificacion ? new Date(calif.fecha_calificacion).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="p-3">{((calif.nota_final / 100) * 100).toFixed(1)}%</td>
                </tr>
              ))}
              {detalleCalificaciones.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    No hay calificaciones registradas
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReporteCalificaciones;