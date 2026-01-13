const express = require('express');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const logger = require('./logger');
const { swaggerUi, specs } = require('./swagger');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(require('helmet')());
app.use(cors({ origin: 'https://construindopropositos.com.br', credentials: true }));

const globalLimiter = rateLimit({ windowMs: 60*60*1000, max: 1000, standardHeaders: true });
const loginLimiter = rateLimit({ windowMs: 15*60*1000, max: 5, skipSuccessfulRequests: true });
const registerLimiter = rateLimit({ windowMs: 60*60*1000, max: 3 });
const apiLimiter = rateLimit({ windowMs: 60*1000, max: 30 });

app.use(globalLimiter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  user: 'agendamentos_user',
  password: 'PostgreSQL@Agendamentos2026!',
  database: 'agendamentos_db',
  max: 20,
});

const auth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Sem token' });
  jwt.verify(token, 'sua_chave_secreta_super_segura_2026', (err, user) => {
    if (err) return res.status(403).json({ error: 'Inválido' });
    req.user = user;
    next();
  });
};

app.post('/api/login', loginLimiter, async (req, res) => {
  const { email, senha } = req.body;
  try {
    const r = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (!r.rows.length) return res.status(401).json({ error: 'Inválido' });
    const valid = await bcryptjs.compare(senha, r.rows[0].senha);
    if (!valid) return res.status(401).json({ error: 'Inválido' });
    const token = jwt.sign({ id: r.rows[0].id, email }, 'sua_chave_secreta_super_segura_2026', { expiresIn: '24h' });
    res.json({ token });
  } catch (e) {
    res.status(500).json({ error: 'Erro' });
  }
});

app.post('/api/register', registerLimiter, async (req, res) => {
  const { nome, email, senha, telefone } = req.body;
  try {
    const r = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (r.rows.length) return res.status(400).json({ error: 'Existe' });
    const h = await bcryptjs.hash(senha, 12);
    const nr = await pool.query('INSERT INTO usuarios (nome, email, senha, telefone, ativo, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [nome, email, h, telefone, true, new Date()]);
    const token = jwt.sign({ id: nr.rows[0].id, email }, 'sua_chave_secreta_super_segura_2026', { expiresIn: '24h' });
    res.status(201).json({ token });
  } catch (e) {
    res.status(500).json({ error: 'Erro' });
  }
});

app.get('/api/agenda', apiLimiter, auth, async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM agendamentos WHERE usuario_id = $1 ORDER BY data', [req.user.id]);
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ error: 'Erro' });
  }
});

app.post('/api/agendamentos/criar', apiLimiter, auth, async (req, res) => {
  const { data, hora, descricao } = req.body;
  try {
    const r = await pool.query('INSERT INTO agendamentos (usuario_id, data, hora, descricao, status, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [req.user.id, data, hora, descricao, 'confirmado', new Date()]);
    res.status(201).json(r.rows[0]);
  } catch (e) {
    res.status(500).json({ error: 'Erro' });
  }
});

app.get('/api/usuarios', auth, async (req, res) => {
  try {
    const r = await pool.query('SELECT id, nome, email FROM usuarios');
    res.json(r.rows);
  } catch (e) {
    res.status(500).json({ error: 'Erro' });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'online', ts: new Date() }));
app.get('/', (req, res) => res.json({ msg: 'API v1.0.0', docs: '/api-docs' }));
app.use((req, res) => res.status(404).json({ error: '404' }));
app.use((err, req, res, n) => res.status(500).json({ error: 'Erro' }));

app.listen(3000, () => logger.info('✅ Server online'));
module.exports = app;
