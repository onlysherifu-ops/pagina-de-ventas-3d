# Panel de administración (/admin)

1. En Neon, abre SQL Editor, pega `db/schema.sql` y ejecútalo.
2. En Vercel > Storage, conecta Neon y un Blob **público** a este proyecto.
3. En Vercel > Settings > Environment Variables agrega:
   - ADMIN_EMAIL: tu correo
   - ADMIN_PASSWORD: 14 caracteres o más, que no uses en otro sitio
   - SESSION_SECRET: 32 caracteres o más, al azar
4. Vuelve a desplegar (Redeploy) y entra a `tu-sitio/admin`.
