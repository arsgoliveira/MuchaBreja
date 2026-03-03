/**
 * Backend Node.js para Mucha Breja
 * Requer: npm install express cors
 * Execute: node server.js
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Configuração de segurança (opcional)
const API_TOKEN = process.env.API_TOKEN || 'SEU_TOKEN_AQUI';

// Middleware de autenticação (descomente se quiser usar)
/*
function authenticate(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token !== API_TOKEN) {
        return res.status(401).json({ error: 'Não autorizado' });
    }
    next();
}
*/

// Criar diretório de backups
async function ensureBackupDir() {
    const backupDir = path.join(__dirname, 'data', 'backups');
    try {
        await fs.mkdir(backupDir, { recursive: true });
    } catch (e) {
        // Diretório já existe
    }
}

// Criar backup
async function createBackup(filePath) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        const backupPath = path.join(
            __dirname,
            'data',
            'backups',
            `${path.basename(filePath, '.json')}-${Date.now()}.json`
        );
        await fs.writeFile(backupPath, data);
        return backupPath;
    } catch (e) {
        console.error('Erro ao criar backup:', e);
    }
}

// Salvar cardápio
app.post('/api/save-menu', async (req, res) => {
    try {
        const { items } = req.body;

        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ error: 'Dados inválidos' });
        }

        // Validar e sanitizar
        const validated = items
            .filter(item => item.name && item.category && item.price !== undefined)
            .map(item => ({
                category: item.category.trim(),
                name: item.name.trim(),
                price: parseFloat(item.price),
                size: item.size?.trim() || null,
                description: item.description?.trim() || null,
                image: item.image?.trim() || null
            }))
            .map(item => {
                // Remover campos null
                const cleaned = {};
                Object.keys(item).forEach(key => {
                    if (item[key] !== null && item[key] !== '') {
                        cleaned[key] = item[key];
                    }
                });
                return cleaned;
            });

        const filePath = path.join(__dirname, 'data', 'menu.json');

        // Criar backup
        await ensureBackupDir();
        if (await fs.access(filePath).then(() => true).catch(() => false)) {
            await createBackup(filePath);
        }

        // Salvar
        await fs.writeFile(
            filePath,
            JSON.stringify(validated, null, 2),
            'utf8'
        );

        res.json({
            success: true,
            message: 'Cardápio salvo com sucesso',
            items_count: validated.length
        });
    } catch (error) {
        console.error('Erro ao salvar cardápio:', error);
        res.status(500).json({ error: 'Erro ao salvar arquivo' });
    }
});

// Salvar eventos
app.post('/api/save-events', async (req, res) => {
    try {
        const { events } = req.body;

        if (!events || !Array.isArray(events)) {
            return res.status(400).json({ error: 'Dados inválidos' });
        }

        // Validar e sanitizar
        const validated = events
            .filter(event => {
                if (!event.date || !event.title) return false;
                // Validar data
                const date = new Date(event.date);
                return !isNaN(date.getTime());
            })
            .map(event => ({
                date: event.date,
                title: event.title.trim(),
                time: event.time?.trim() || null,
                type: event.type?.trim() || null,
                price: event.price?.trim() || null,
                description: event.description?.trim() || null,
                image: event.image?.trim() || null,
                link: event.link?.trim() || null
            }))
            .map(event => {
                // Remover campos null
                const cleaned = {};
                Object.keys(event).forEach(key => {
                    if (event[key] !== null && event[key] !== '') {
                        cleaned[key] = event[key];
                    }
                });
                return cleaned;
            });

        const filePath = path.join(__dirname, 'data', 'events.json');

        // Criar backup
        await ensureBackupDir();
        if (await fs.access(filePath).then(() => true).catch(() => false)) {
            await createBackup(filePath);
        }

        // Salvar
        await fs.writeFile(
            filePath,
            JSON.stringify(validated, null, 2),
            'utf8'
        );

        res.json({
            success: true,
            message: 'Eventos salvos com sucesso',
            events_count: validated.length
        });
    } catch (error) {
        console.error('Erro ao salvar eventos:', error);
        res.status(500).json({ error: 'Erro ao salvar arquivo' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor (modo local)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        console.log(`📝 API disponível em http://localhost:${PORT}/api`);
    });
}

module.exports = app;
