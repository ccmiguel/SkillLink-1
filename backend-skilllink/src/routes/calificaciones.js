// routes/calificaciones.js
import { Router } from "express";
import pool from "../db.js";

const router = Router();

// POST - Calificar evaluación manualmente
router.post("/evaluacion/:id_evaluacion/estudiante/:id_estudiante", async (req, res) => {
  try {
    const { id_evaluacion, id_estudiante } = req.params;
    const { nota_final } = req.body;

    // Validar que la evaluación existe
    const evaluacion = await pool.query(
      `SELECT * FROM public.evaluaciones 
       WHERE id_evaluacion = $1 AND activo = TRUE`,
      [id_evaluacion]
    );

    if (evaluacion.rows.length === 0) {
      return res.status(404).json({ error: "Evaluación no encontrada" });
    }

    // Validar rango de nota (0-100)
    if (nota_final < 0 || nota_final > 100) {
      return res.status(400).json({ error: "La nota debe estar entre 0 y 100" });
    }

    // Insertar o actualizar calificación
    const result = await pool.query(
      `INSERT INTO public.calificaciones 
       (id_evaluacion, id_estudiante, nota_final)
       VALUES ($1, $2, $3)
       ON CONFLICT (id_evaluacion, id_estudiante) 
       WHERE activo = true
       DO UPDATE SET nota_final = $3, fecha_calificacion = CURRENT_TIMESTAMP
       RETURNING *`,
      [id_evaluacion, id_estudiante, nota_final]
    );

    res.json({
      calificacion: result.rows[0],
      mensaje: "Calificación guardada correctamente"
    });

  } catch (error) {
    console.error("Error al calificar evaluación:", error.message);
    res.status(500).json({ error: "Error al calificar evaluación" });
  }
});

// POST - Calificación automática de evaluación
router.post("/calificacion-automatica", async (req, res) => {
  try {
    const { id_evaluacion, id_estudiante, respuestas } = req.body;

    // Validar que la evaluación existe
    const evaluacion = await pool.query(
      `SELECT * FROM public.evaluaciones 
       WHERE id_evaluacion = $1 AND activo = TRUE`,
      [id_evaluacion]
    );

    if (evaluacion.rows.length === 0) {
      return res.status(404).json({ error: "Evaluación no encontrada" });
    }

    // Lógica de calificación automática
    let nota_final = 0;
    
    if (respuestas && Array.isArray(respuestas)) {
      const totalPreguntas = respuestas.length;
      const correctas = respuestas.filter(r => r.es_correcta).length;
      nota_final = totalPreguntas > 0 ? (correctas / totalPreguntas) * 100 : 0;
      // Redondear a 2 decimales
      nota_final = Math.round(nota_final * 100) / 100;
    }

    // Insertar calificación automática
    const result = await pool.query(
      `INSERT INTO public.calificaciones 
       (id_evaluacion, id_estudiante, nota_final)
       VALUES ($1, $2, $3)
       ON CONFLICT (id_evaluacion, id_estudiante) 
       WHERE activo = true
       DO UPDATE SET nota_final = $3, fecha_calificacion = CURRENT_TIMESTAMP
       RETURNING *`,
      [id_evaluacion, id_estudiante, nota_final]
    );

    res.json({
      calificacion: result.rows[0],
      mensaje: "Calificación automática realizada",
      nota_final,
      total_preguntas: respuestas?.length || 0
    });

  } catch (error) {
    console.error("Error en calificación automática:", error.message);
    res.status(500).json({ error: "Error en calificación automática" });
  }
});

// GET - Calcular nota final de la tutoría para un estudiante
router.get("/tutoria/:id_tutoria/estudiante/:id_estudiante/nota-final", async (req, res) => {
  try {
    const { id_tutoria, id_estudiante } = req.params;

    // 1. Obtener configuración de pesos
    const config = await pool.query(
      `SELECT peso_evaluaciones, peso_actividades, nota_minima_aprobatoria
       FROM public.configuracion_calificaciones
       WHERE id_tutoria = $1 AND activo = TRUE`,
      [id_tutoria]
    );

    if (config.rows.length === 0) {
      return res.status(404).json({ error: "Configuración de calificaciones no encontrada" });
    }

    const configData = config.rows[0];

    // 2. Obtener calificaciones de evaluaciones
    const calificacionesEvaluaciones = await pool.query(
      `SELECT c.*, e.nombre_evaluacion, e.tipo_evaluacion
       FROM public.calificaciones c
       JOIN public.evaluaciones e ON c.id_evaluacion = e.id_evaluacion
       WHERE e.id_tutoria = $1 
       AND c.id_estudiante = $2 
       AND c.activo = TRUE
       AND e.activo = TRUE`,
      [id_tutoria, id_estudiante]
    );

    // 3. Calcular promedio de evaluaciones
    let promedioEvaluaciones = 0;
    let promedioActividades = 0; // Por si agregas actividades después

    if (calificacionesEvaluaciones.rows.length > 0) {
      const sumaEvaluaciones = calificacionesEvaluaciones.rows.reduce((sum, calif) => 
        sum + parseFloat(calif.nota_final), 0);
      promedioEvaluaciones = sumaEvaluaciones / calificacionesEvaluaciones.rows.length;
    }

    // 4. Calcular nota final ponderada
    // Por ahora solo consideramos evaluaciones (60%)
    const nota_final = promedioEvaluaciones * (configData.peso_evaluaciones / 100);
    const aprobado = nota_final >= configData.nota_minima_aprobatoria;

    res.json({
      nota_final: Math.round(nota_final * 100) / 100,
      promedio_evaluaciones: Math.round(promedioEvaluaciones * 100) / 100,
      promedio_actividades: 0, // Por defecto 0 hasta que agregues actividades
      total_evaluaciones: calificacionesEvaluaciones.rows.length,
      total_actividades: 0,
      aprobado: aprobado,
      configuracion: configData,
      evaluaciones: calificacionesEvaluaciones.rows
    });

  } catch (error) {
    console.error("Error calculando nota final:", error.message);
    res.status(500).json({ error: "Error calculando nota final" });
  }
});

export default router;