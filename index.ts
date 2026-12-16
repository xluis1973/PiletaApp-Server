import Server from './classes/server';

async function main() {
    const server = new Server();
    await server.start(() => console.log(`Servidor iniciado en el puerto ${server.port}`));
}

main().catch(error => {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
});
