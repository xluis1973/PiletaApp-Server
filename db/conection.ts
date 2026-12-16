import { Sequelize } from 'sequelize';

function required(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Falta la variable de entorno ${name}`);
    return value;
}

const db = new Sequelize(
    required('DB_NAME'),
    required('DB_USER'),
    required('DB_PASSWORD'),
    {
        host: required('DB_HOST'),
        port: Number(process.env.DB_PORT || 3306),
        dialect: 'mysql',
        logging: false
    }
);

export default db;
