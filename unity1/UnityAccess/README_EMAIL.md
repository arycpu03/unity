# Sistema de Envío de Emails - Unity Access Chatbot

Este sistema permite que el chatbot envíe automáticamente los datos recopilados de los clientes al correo de la empresa.

## Configuración Inicial

### 1. Instalar Dependencias
```bash
pip install -r requirements.txt
```

### 2. Configurar Gmail para Envío de Emails

#### Opción A: Usar Gmail con Contraseña de Aplicación (Recomendado)
1. Ve a tu cuenta de Google: https://myaccount.google.com/
2. Activa la verificación en 2 pasos
3. Ve a "Contraseñas de aplicaciones"
4. Genera una nueva contraseña para "Correo"
5. Edita `email_server.py` y cambia:
   ```python
   EMAIL_SENDER = 'tu_email@gmail.com'  # Tu email de Gmail
   EMAIL_PASSWORD = 'tu_contraseña_de_aplicacion'  # La contraseña generada
   ```

#### Opción B: Usar Variables de Entorno (Más Seguro)
1. Crea un archivo `.env` en la misma carpeta:
   ```
   EMAIL_SENDER=tu_email@gmail.com
   EMAIL_PASSWORD=tu_contraseña_de_aplicacion
   ```
2. Instala python-dotenv: `pip install python-dotenv`
3. Modifica `email_server.py` para usar variables de entorno

### 3. Iniciar el Servidor de Email
```bash
python email_server.py
```

El servidor se ejecutará en `http://localhost:5000`

### 4. Iniciar el Servidor Web
En otra terminal:
```bash
python -m http.server 8000
```

## Cómo Funciona

1. **Cliente completa datos en el chatbot**
   - Nombre, email y teléfono

2. **JavaScript envía datos al servidor**
   - Hace una petición POST a `http://localhost:5000/api/enviar-lead`

3. **Servidor procesa y envía email**
   - Formatea los datos del cliente
   - Envía email a `unityaccess56@gmail.com`
   - Retorna confirmación al frontend

4. **Usuario recibe confirmación**
   - El chatbot muestra que los datos fueron enviados

## Estructura del Email Enviado

**Asunto:** Nuevo Lead - [Nombre del Cliente] - Unity Access

**Contenido:**
```
Nuevo cliente potencial registrado desde el chatbot:

📝 Nombre: [Nombre]
📧 Email: [Email]
📱 Teléfono: [Teléfono]
🕒 Fecha de registro: [Fecha y Hora]

Por favor, contactar al cliente en las próximas 24 horas.
```

## Solución de Problemas

### Error: "Error de conexión con el servidor de email"
- Verifica que el servidor de email esté ejecutándose en puerto 5000
- Ejecuta: `python email_server.py`

### Error: "Authentication failed"
- Verifica que hayas configurado correctamente EMAIL_SENDER y EMAIL_PASSWORD
- Asegúrate de usar una contraseña de aplicación, no tu contraseña normal de Gmail

### Error: "CORS"
- El servidor ya incluye Flask-CORS para manejar requests desde el frontend

## Logs y Monitoreo

- Los emails enviados se registran en la consola del servidor
- Los errores también se muestran en la consola del navegador (F12)
- Cada lead se registra con timestamp para seguimiento

## Seguridad

⚠️ **IMPORTANTE:**
- Nunca subas las credenciales de email a repositorios públicos
- Usa variables de entorno en producción
- Considera usar servicios como SendGrid o AWS SES para producción

## Para Producción

Para un entorno de producción, considera:
1. Usar un servicio de email profesional (SendGrid, AWS SES)
2. Implementar rate limiting
3. Agregar validación adicional de datos
4. Usar HTTPS
5. Implementar logging más robusto