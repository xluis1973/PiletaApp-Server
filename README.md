# PiletaApp Server — despliegue en AlwaysData

Para la cuenta `micomision`, la API y el frontend se pueden servir con un único sitio Node.js en https://micomision.alwaysdata.net.

## Backend
En la terminal SSH de AlwaysData:
```bash
cd ~
git clone https://github.com/xluis1973/PiletaApp-Server.git
cd PiletaApp-Server
npm ci
npm run build
```

Crear una base MySQL y su usuario desde el panel de AlwaysData, importar el respaldo SQL de manera privada en phpMyAdmin y configurar las siguientes variables de entorno del sitio:
- DB_HOST: mysql-micomision.alwaysdata.net
- DB_PORT: 3306
- DB_NAME y DB_USER: los nombres completos que figuren en el panel.
- DB_PASSWORD: contraseña del usuario MySQL (nunca subir a GitHub).
- JWT_SECRET: secreto nuevo de al menos 32 caracteres; por ejemplo, generar uno mediante `openssl rand -hex 32`. Los tokens anteriores no serán válidos.
- FRONTEND_DIR: /home/micomision/PiletaApp/www
- ADMIN_USER_IDS: opcional; IDs de usuarios autorizados para administrar cuentas, separados por comas. Sin este valor, crear usuarios, listarlos o deshabilitarlos mediante la API queda bloqueado.

Configurar un sitio de tipo Node.js, dirección `micomision.alwaysdata.net`, comando `npm start`, directorio de trabajo `/home/micomision/PiletaApp-Server`. Usar la IP y el puerto inyectados por AlwaysData; activar la redirección HTTPS del panel. URL de salud: `/api/health`.

Si el sitio permite especificar un archivo de entorno, cargarlo explícitamente en el proceso (no se lee .env automáticamente); no incluir secretos en el comando de arranque ni en este repositorio.

## Frontend y fotos
Compilar el otro repositorio (`PiletaApp`) para producción y colocar su carpeta `www` en FRONTEND_DIR. Las rutas de Angular se resuelven desde Express, sin interferir con `/api` ni `/upload`.

Copiar las fotografías originales de manera privada a `/home/micomision/PiletaApp-Server/public/upload/`. Las consultas de fotos necesitan un token de sesión. No guardar fotografías, respaldos SQL, claves ni contraseñas en GitHub.

## Seguridad
No publicar la base con datos personales hasta comprobar los permisos, iniciar sesión con cuentas autorizadas, cambiar contraseñas débiles, y validar la visualización de fotografías y el acceso a la API. Las rutas de afiliados y familiares siguen usando el modelo de operadores autenticados existente; no hay roles más granulares para las operaciones de carnets.
