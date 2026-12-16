import fs from 'fs/promises';
import path from 'path';

export async function guardarFoto(body: any): Promise<string> {
    if (!body.foto) return '';
    const afiliado = String(body.nroAfiliado);
    const dni = String(body.dni);
    if (!/^\d+$/.test(afiliado) || !/^\d+$/.test(dni)) throw new Error('Identificador de foto invalido');
    const nombre = afiliado + dni + '.jpg';
    const datos = Buffer.from(body.foto, 'base64');
    if (datos.length > 10 * 1024 * 1024 || datos.length < 3 || datos[0] !== 0xff || datos[1] !== 0xd8 || datos[2] !== 0xff) {
        throw new Error('La fotografia debe ser JPEG y no superar 10 MB');
    }
    const directorio = path.resolve(process.cwd(), 'public', 'upload');
    await fs.mkdir(directorio, { recursive: true });
    await fs.writeFile(path.join(directorio, nombre), datos);
    return '/upload/' + nombre;
}
