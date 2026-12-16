import express from 'express';
import db from '../db/conection';
import userRouter from '../routes/usuario';
import { verificaToken } from '../middelware/autenticacion';
import fileUpload from 'express-fileupload';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

export default class Server {
    public app: express.Application;
    public port: number = Number(process.env.PORT || 3000);
    public host: string = process.env.IP || process.env.HOST || '127.0.0.1';

    constructor() {
        this.app = express();
        this.app.disable('x-powered-by');
        this.middleware();
        this.routes();
    }

    middleware() {
        if (process.env.FRONTEND_ORIGIN) {
            this.app.use(cors({ origin: process.env.FRONTEND_ORIGIN }));
        }
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(fileUpload({ limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true }));
    }

    routes() {
        this.app.get('/api/health', async (_req, res) => {
            try {
                await db.authenticate();
                res.json({ ok: true });
            } catch {
                res.status(503).json({ ok: false });
            }
        });
        this.app.use('/api', userRouter);
        this.app.use('/api', (_req, res) => res.status(404).json({ ok: false, msg: 'Ruta no encontrada' }));

        // Las fotos no son archivos publicos: requieren un token valido.
        const uploadDir = path.resolve(process.cwd(), 'public', 'upload');
        fs.mkdirSync(uploadDir, { recursive: true });
        this.app.use('/upload', verificaToken, (req, res, next) => {
            if (!/^\/[0-9]+\.jpe?g$/i.test(req.path)) {
                return res.sendStatus(404);
            }
            res.setHeader('Cache-Control', 'private, no-store');
            res.setHeader('X-Content-Type-Options', 'nosniff');
            next();
        }, express.static(uploadDir, { index: false, dotfiles: 'deny' }));
        this.app.use('/upload', (_req, res) => res.sendStatus(404));

        // AlwaysData Free: servir el build Ionic y la API en un mismo dominio.
        if (process.env.FRONTEND_DIR) {
            const frontendDir = path.resolve(process.env.FRONTEND_DIR);
            const index = path.join(frontendDir, 'index.html');
            if (!fs.existsSync(index)) throw new Error('No se encontro index.html en FRONTEND_DIR');
            this.app.use(express.static(frontendDir, { dotfiles: 'deny' }));
            this.app.get('*', (req, res) => {
                if (req.accepts('html') && !path.extname(req.path)) {
                    return res.sendFile(index);
                }
                res.sendStatus(404);
            });
        } else {
            this.app.get('/', (_req, res) => res.json({ service: 'PiletaApp API' }));
        }
    }

    async start(callback: () => void) {
        await db.authenticate();
        this.app.listen(this.port, this.host, callback);
    }
}
