from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import base64
from email.message import EmailMessage as SMTPEmailMessage
import smtplib
from dotenv import load_dotenv
import qrcode
from io import BytesIO
import requests

load_dotenv()
try:
    from pathlib import Path
    base = Path(__file__).resolve().parent.parent
    load_dotenv(base / 'unity' / '.env')
except Exception:
    pass
app = Flask(__name__)
CORS(app)

@app.get('/health')
def health():
    return jsonify({'ok': True})

@app.post('/send-qr')
def send_qr():
    data = request.get_json(force=True) or {}
    email = data.get('email')
    name = data.get('name')
    documento = data.get('documento')
    subject = data.get('subject') or 'Código QR de acceso'
    text = data.get('text') or ''
    html = data.get('html') or ''
    qr_b64 = data.get('qr_png_base64')
    if not qr_b64:
        img = qrcode.make(documento or '')
        buf = BytesIO()
        img.save(buf, format='PNG')
        buf.seek(0)
        qr_b64 = base64.b64encode(buf.getvalue()).decode('ascii')
    sg_key = os.getenv('SENDGRID_API_KEY')
    sg_from = os.getenv('SENDGRID_FROM_EMAIL')
    if sg_key and sg_from:
        try:
            payload = {
                'personalizations': [{'to': [{'email': email}], 'subject': subject}],
                'from': {'email': sg_from},
                'content': [{'type': 'text/plain', 'value': text}, {'type': 'text/html', 'value': html}],
                'attachments': [{'content': qr_b64, 'filename': f'qr_{documento}.png', 'type': 'image/png'}]
            }
            headers = {'Authorization': f'Bearer {sg_key}', 'Content-Type': 'application/json'}
            resp = requests.post('https://api.sendgrid.com/v3/mail/send', headers=headers, json=payload, timeout=15)
            return jsonify({'ok': 200 <= resp.status_code < 300, 'status': resp.status_code, 'body': resp.text[:200], 'provider': 'sendgrid'})
        except Exception as e:
            return jsonify({'ok': False, 'message': str(e), 'provider': 'sendgrid'}), 500
    host = os.getenv('SMTP_HOST')
    port = int(os.getenv('SMTP_PORT', '587'))
    user = os.getenv('SMTP_USER')
    password = os.getenv('SMTP_PASSWORD')
    use_tls = os.getenv('SMTP_USE_TLS', '1').lower() in ['1', 'true', 'yes']
    if not all([email, host, user, password]):
        return jsonify({'ok': False, 'message': 'SMTP incompleto'}), 400
    try:
        msg = SMTPEmailMessage()
        msg['Subject'] = subject
        msg['From'] = user
        msg['To'] = email
        msg.set_content(text or '')
        if html:
            msg.add_alternative(html, subtype='html')
        msg.add_attachment(base64.b64decode(qr_b64), maintype='image', subtype='png', filename=f'qr_{documento}.png')
        with smtplib.SMTP(host, port, timeout=20) as smtp:
            if use_tls:
                smtp.starttls()
            smtp.login(user, password)
            smtp.send_message(msg)
        return jsonify({'ok': True, 'provider': 'smtp'})
    except Exception as e:
        return jsonify({'ok': False, 'message': str(e), 'provider': 'smtp'}), 500

if __name__ == '__main__':
    host = os.getenv('MAIL_SERVICE_HOST', '127.0.0.1')
    try:
        port = int(os.getenv('MAIL_SERVICE_PORT', '5000'))
    except Exception:
        port = 5000
    app.run(host=host, port=port)