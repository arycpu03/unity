from flask import Flask, request, jsonify
from flask_cors import CORS
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)  # Permitir CORS para requests desde el frontend

# Configuración del email
EMAIL_EMPRESA = 'unityaccess56@gmail.com'
SMTP_SERVER = 'smtp.gmail.com'
SMTP_PORT = 587

# Nota: En producción, estas credenciales deben estar en variables de entorno
# Para este ejemplo, necesitarás configurar una contraseña de aplicación en Gmail
EMAIL_SENDER = 'unityaccess56@gmail.com'  # Email de Unity Access
EMAIL_PASSWORD = 'fzpi aofd zztb lixh'  # Contraseña de aplicación de Gmail

@app.route('/api/enviar-lead', methods=['POST'])
def enviar_lead():
    try:
        data = request.json
        datos_cliente = data.get('datosCliente', {})
        
        # Validar que tenemos los datos necesarios
        if not all([datos_cliente.get('nombre'), datos_cliente.get('email'), datos_cliente.get('telefono')]):
            return jsonify({'error': 'Datos incompletos'}), 400
        
        # Crear el mensaje de email
        msg = MIMEMultipart()
        msg['From'] = EMAIL_SENDER
        msg['To'] = EMAIL_EMPRESA
        msg['Subject'] = f"Nuevo Lead - {datos_cliente['nombre']} - Unity Access"
        
        # Contenido del email
        fecha_actual = datetime.now().strftime('%d/%m/%Y %H:%M:%S')
        cuerpo_email = f"""
        Nuevo cliente potencial registrado desde el chatbot:
        
        📝 Nombre: {datos_cliente['nombre']}
        📧 Email: {datos_cliente['email']}
        📱 Teléfono: {datos_cliente['telefono']}
        🕒 Fecha de registro: {fecha_actual}
        
        Por favor, contactar al cliente en las próximas 24 horas.
        
        ---
        Este mensaje fue enviado automáticamente desde el chatbot de Unity Access.
        """
        
        msg.attach(MIMEText(cuerpo_email, 'plain', 'utf-8'))
        
        # Enviar el email
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_SENDER, EMAIL_PASSWORD)
        text = msg.as_string().encode('utf-8')
        server.sendmail(EMAIL_SENDER, EMAIL_EMPRESA, text)
        server.quit()
        
        print(f"✅ Email enviado exitosamente a {EMAIL_EMPRESA}")
        print(f"📋 Lead: {datos_cliente['nombre']} - {datos_cliente['email']}")
        
        return jsonify({'success': True, 'message': 'Email enviado correctamente'})
        
    except Exception as e:
        print(f"❌ Error al enviar email: {str(e)}")
        return jsonify({'error': f'Error al enviar email: {str(e)}'}), 500

@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({'message': 'Servidor de email funcionando correctamente'})

if __name__ == '__main__':
    print("🚀 Iniciando servidor de email...")
    print(f"📧 Email de destino: {EMAIL_EMPRESA}")
    print("⚠️  IMPORTANTE: Configura EMAIL_SENDER y EMAIL_PASSWORD antes de usar")
    app.run(debug=True, port=5000)