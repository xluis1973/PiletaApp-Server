import { Response, NextFunction } from 'express';
import Token from '../classes/token';
import Usuario from '../models/usuario.model';

export const verificaToken = async (req: any, resp: Response, next: NextFunction) => {
    try {
        const decoder: any = await Token.compareToken(req.get('x-token') || '');
        const usuario = await Usuario.findByPk(decoder.usuario._id);
        if (!usuario || !usuario.getDataValue('estado')) {
            return resp.status(401).json({ ok: false, msg: 'Usuario no habilitado' });
        }
        req.usuario = decoder.usuario;
        next();
    } catch {
        resp.status(401).json({ ok: false, msg: 'El token no es correcto' });
    }
};

export const verificaTokenOtros = verificaToken;

export const verificaAdministrador = (req: any, resp: Response, next: NextFunction) => {
    const adminIds = (process.env.ADMIN_USER_IDS || '').split(',').map(id => id.trim()).filter(Boolean);
    if (!adminIds.includes(String(req.usuario?._id))) {
        return resp.status(403).json({ ok: false, msg: 'Operacion reservada a administradores' });
    }
    next();
};
