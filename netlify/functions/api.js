const express = require('express');
const serverless = require('serverless-http');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const router = express.Router();
app.use(express.json());

// Conexión a Supabase (las llaves vienen de las variables de entorno, nunca del código)
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const supabase = url && key ? createClient(url, key) : null;

function requireDb(res) {
  if (!supabase) {
    res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });
    return false;
  }
  return true;
}

function handleDbError(res, error) {
  if (!error) return res.status(500).json({ error: 'Error interno del servidor' });
  if (error.code === '23505') {
    return res.status(409).json({ error: 'El registro ya existe (valor duplicado)', details: error.message });
  }
  if (error.code === '23503' || error.code === '23514' || error.code === '22P02') {
    return res.status(400).json({ error: 'Datos inválidos o referencia inexistente', details: error.message });
  }
  return res.status(500).json({ error: error.message });
}

// Ruta de prueba: https://su-sitio.netlify.app/api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', base_de_datos_configurada: Boolean(supabase) });
});

// ==================== CATEGORÍAS ====================
router.get('/categorias', async (req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase.from('categorias').select('*').order('id');
  if (error) return handleDbError(res, error);
  res.json(data);
});

router.post('/categorias', async (req, res) => {
  if (!requireDb(res)) return;
  const { nombre, descripcion } = req.body || {};
  if (!nombre) return res.status(400).json({ error: 'El campo nombre es obligatorio' });

  const { data, error } = await supabase
    .from('categorias')
    .insert([{ nombre, descripcion: descripcion ?? null }])
    .select()
    .single();

  if (error) return handleDbError(res, error);
  res.status(201).json(data);
});

// ==================== AUTORES ====================
router.get('/autores', async (req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase.from('autores').select('*').order('id');
  if (error) return handleDbError(res, error);
  res.json(data);
});

router.post('/autores', async (req, res) => {
  if (!requireDb(res)) return;
  const { nombre, nacionalidad } = req.body || {};
  if (!nombre) return res.status(400).json({ error: 'El campo nombre es obligatorio' });

  const { data, error } = await supabase
    .from('autores')
    .insert([{ nombre, nacionalidad: nacionalidad ?? null }])
    .select()
    .single();

  if (error) return handleDbError(res, error);
  res.status(201).json(data);
});

// ==================== SOCIOS ====================
router.get('/socios', async (req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase.from('socios').select('*').order('id');
  if (error) return handleDbError(res, error);
  res.json(data);
});

router.post('/socios', async (req, res) => {
  if (!requireDb(res)) return;
  const { nombre, correo, telefono } = req.body || {};
  if (!nombre || !correo) {
    return res.status(400).json({ error: 'Los campos nombre y correo son obligatorios' });
  }

  const { data, error } = await supabase
    .from('socios')
    .insert([{ nombre, correo, telefono: telefono ?? null }])
    .select()
    .single();

  if (error) return handleDbError(res, error);
  res.status(201).json(data);
});

// ==================== LIBROS ====================
router.get('/libros', async (req, res) => {
  if (!requireDb(res)) return;
  const { categoria_id } = req.query;
  let query = supabase.from('libros').select('*').order('id');

  if (categoria_id) {
    query = query.eq('categoria_id', categoria_id);
  }

  const { data, error } = await query;
  if (error) return handleDbError(res, error);
  res.json(data);
});

router.get('/libros/:id', async (req, res) => {
  if (!requireDb(res)) return;
  const { id } = req.params;
  const { data, error } = await supabase.from('libros').select('*').eq('id', id).single();

  if (error) {
    if (error.code === 'PGRST116') return res.status(404).json({ error: 'Libro no encontrado' });
    return handleDbError(res, error);
  }
  res.json(data);
});

router.post('/libros', async (req, res) => {
  if (!requireDb(res)) return;
  const { titulo, isbn, anio_publicacion, ejemplares_disponibles, categoria_id, autor_id } = req.body || {};
  if (!titulo || !isbn || !categoria_id || !autor_id) {
    return res.status(400).json({
      error: 'Los campos titulo, isbn, categoria_id y autor_id son obligatorios'
    });
  }

  const { data, error } = await supabase
    .from('libros')
    .insert([{
      titulo,
      isbn,
      anio_publicacion: anio_publicacion ?? null,
      ejemplares_disponibles: ejemplares_disponibles ?? 1,
      categoria_id,
      autor_id
    }])
    .select()
    .single();

  if (error) return handleDbError(res, error);
  res.status(201).json(data);
});

router.put('/libros/:id', async (req, res) => {
  if (!requireDb(res)) return;
  const { id } = req.params;
  const { titulo, isbn, anio_publicacion, ejemplares_disponibles, categoria_id, autor_id } = req.body || {};

  const updates = {};
  if (titulo !== undefined) updates.titulo = titulo;
  if (isbn !== undefined) updates.isbn = isbn;
  if (anio_publicacion !== undefined) updates.anio_publicacion = anio_publicacion;
  if (ejemplares_disponibles !== undefined) updates.ejemplares_disponibles = ejemplares_disponibles;
  if (categoria_id !== undefined) updates.categoria_id = categoria_id;
  if (autor_id !== undefined) updates.autor_id = autor_id;

  const { data, error } = await supabase
    .from('libros')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return res.status(404).json({ error: 'Libro no encontrado' });
    return handleDbError(res, error);
  }
  res.json(data);
});

router.delete('/libros/:id', async (req, res) => {
  if (!requireDb(res)) return;
  const { id } = req.params;

  const { data, error } = await supabase
    .from('libros')
    .delete()
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return res.status(404).json({ error: 'Libro no encontrado' });
    return handleDbError(res, error);
  }
  res.json({ message: 'Libro eliminado', libro: data });
});

// ==================== PRÉSTAMOS ====================
router.get('/prestamos', async (req, res) => {
  if (!requireDb(res)) return;
  const { data, error } = await supabase.from('prestamos').select('*').order('id', { ascending: false });
  if (error) return handleDbError(res, error);
  res.json(data);
});

// Crear préstamo: valida libro disponible y socio existente, inserta préstamo y descuenta 1 ejemplar
router.post('/prestamos', async (req, res) => {
  if (!requireDb(res)) return;
  const { libro_id, socio_id, fecha_prestamo } = req.body || {};
  if (!libro_id || !socio_id) {
    return res.status(400).json({ error: 'Los campos libro_id y socio_id son obligatorios' });
  }

  const { data: libro, error: libroError } = await supabase
    .from('libros')
    .select('id, ejemplares_disponibles')
    .eq('id', libro_id)
    .single();

  if (libroError || !libro) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }
  if (libro.ejemplares_disponibles <= 0) {
    return res.status(400).json({ error: 'No hay ejemplares disponibles para este libro' });
  }

  const { data: socio, error: socioError } = await supabase
    .from('socios')
    .select('id')
    .eq('id', socio_id)
    .single();

  if (socioError || !socio) {
    return res.status(404).json({ error: 'Socio no encontrado' });
  }

  const payload = { libro_id, socio_id, estado: 'activo' };
  if (fecha_prestamo) payload.fecha_prestamo = fecha_prestamo;

  const { data: prestamo, error: prestamoError } = await supabase
    .from('prestamos')
    .insert([payload])
    .select()
    .single();

  if (prestamoError) return handleDbError(res, prestamoError);

  const { error: updateLibroError } = await supabase
    .from('libros')
    .update({ ejemplares_disponibles: libro.ejemplares_disponibles - 1 })
    .eq('id', libro_id);

  if (updateLibroError) return handleDbError(res, updateLibroError);

  res.status(201).json(prestamo);
});

// Devolver préstamo: marca 'devuelto', registra fecha_devolucion y suma 1 ejemplar
router.put('/prestamos/:id/devolver', async (req, res) => {
  if (!requireDb(res)) return;
  const { id } = req.params;

  const { data: prestamo, error: findError } = await supabase
    .from('prestamos')
    .select('*')
    .eq('id', id)
    .single();

  if (findError || !prestamo) {
    return res.status(404).json({ error: 'Préstamo no encontrado' });
  }
  if (prestamo.estado === 'devuelto') {
    return res.status(400).json({ error: 'Este préstamo ya fue devuelto' });
  }

  const hoy = new Date().toISOString().split('T')[0];

  const { data: prestamoActualizado, error: updateError } = await supabase
    .from('prestamos')
    .update({
      estado: 'devuelto',
      fecha_devolucion: req.body?.fecha_devolucion || hoy
    })
    .eq('id', id)
    .select()
    .single();

  if (updateError) return handleDbError(res, updateError);

  const { data: libro, error: libroError } = await supabase
    .from('libros')
    .select('id, ejemplares_disponibles')
    .eq('id', prestamo.libro_id)
    .single();

  if (!libroError && libro) {
    await supabase
      .from('libros')
      .update({ ejemplares_disponibles: libro.ejemplares_disponibles + 1 })
      .eq('id', libro.id);
  }

  res.json(prestamoActualizado);
});

app.use('/api/', router);                                   // Todas las rutas empiezan con /api
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

exports.handler = serverless(app);