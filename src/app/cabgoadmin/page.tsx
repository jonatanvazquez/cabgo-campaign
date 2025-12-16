'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Mail,
  Send,
  Eye,
  LogIn,
  LogOut,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Clock,
  Flame,
  Rocket,
  Plus,
  X,
  Gift,
  Users,
  Database,
  Play,
  Pause,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Car,
  Heart,
  BookOpen,
  HelpCircle,
  Target,
  MessageCircle,
  Copy,
  Check
} from 'lucide-react'
import { getFirebaseAuth } from '@/lib/firebase'
import {
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  User
} from 'firebase/auth'

// URLs de la campaña
const CABGO_URL = 'https://apphive.io/template/cabgo'
const WHATSAPP_URL = 'https://api.whatsapp.com/send/?phone=14844458210&text=Hola%2C%20me%20interesa%20Cabgo'
const DEMO_APK_USUARIO = 'https://apphive-public.s3.us-east-1.amazonaws.com/com.cabgo.usuario.34.apk'
const DEMO_APK_CONDUCTOR = 'https://apphive-public.s3.us-east-1.amazonaws.com/com.cabgo.appdriver.47.apk'
const CALENDLY_URL = 'https://calendly.com/apphive/cabgo'

// Email templates para la campaña de fin de año
const emailTemplates = [
  {
    id: 'email1',
    name: 'Email 1 - Lunes 15 Dic (Lanzamiento)',
    subject: 'Empieza el 2025 con tu propio negocio de transporte',
    description: 'Lanzamiento de la campaña - Nuevo año, nuevo negocio',
    scheduledFor: 'Lunes 15 Dic • 10:00 AM CST',
    urgencyLevel: 'launch',
  },
  {
    id: 'email2',
    name: 'Email 2 - Miércoles 17 Dic (Beneficios)',
    subject: 'Tu app tipo Uber lista en 10 días - 43% OFF',
    description: 'Destacar beneficios y características de Cabgo',
    scheduledFor: 'Miércoles 17 Dic • 11:00 AM CST',
    urgencyLevel: 'benefits',
  },
  {
    id: 'email3',
    name: 'Email 3 - Viernes 19 Dic (Urgencia)',
    subject: 'Solo quedan 3 días: $399 termina el domingo',
    description: 'Crear urgencia - quedan pocos días',
    scheduledFor: 'Viernes 19 Dic • 2:00 PM CST',
    urgencyLevel: 'urgent',
  },
  {
    id: 'email4',
    name: 'Email 4 - Domingo 21 Dic (Cierre)',
    subject: 'ÚLTIMAS HORAS: El precio sube a medianoche',
    description: 'Cierre de campaña - máxima urgencia',
    scheduledFor: 'Domingo 21 Dic • 10:00 AM CST',
    urgencyLevel: 'final',
  },
]

// Email templates para nurturing de leads (secuencia automatizada)
const nurturingTemplates = [
  {
    id: 'nurture1',
    name: 'Nurture 1 - Bienvenida (Día 0)',
    subject: 'Tu demo de Cabgo está lista para descargar',
    description: 'Email de bienvenida con links de demo',
    scheduledFor: 'Inmediato al registrarse',
    urgencyLevel: 'welcome',
  },
  {
    id: 'nurture2',
    name: 'Nurture 2 - Casos de Uso (Día 2)',
    subject: '5 negocios que puedes lanzar con Cabgo',
    description: 'Mostrar diferentes casos de uso y oportunidades',
    scheduledFor: '2 días después',
    urgencyLevel: 'educate',
  },
  {
    id: 'nurture3',
    name: 'Nurture 3 - Caso de Éxito (Día 4)',
    subject: 'Cómo Juan lanzó su app de taxis en 2 semanas',
    description: 'Historia de éxito de un cliente real',
    scheduledFor: '4 días después',
    urgencyLevel: 'social',
  },
  {
    id: 'nurture4',
    name: 'Nurture 4 - Qué Incluye (Día 6)',
    subject: 'Todo lo que incluye Cabgo (checklist)',
    description: 'Desglose detallado de features y entregables',
    scheduledFor: '6 días después',
    urgencyLevel: 'features',
  },
  {
    id: 'nurture5',
    name: 'Nurture 5 - Objeciones (Día 8)',
    subject: '¿Tienes dudas sobre Cabgo? Te las resolvemos',
    description: 'FAQ y respuestas a objeciones comunes',
    scheduledFor: '8 días después',
    urgencyLevel: 'objections',
  },
  {
    id: 'nurture6',
    name: 'Nurture 6 - Cierre (Día 10)',
    subject: '¿Listo para lanzar tu negocio de transporte?',
    description: 'CTA final - agendar llamada o comprar',
    scheduledFor: '10 días después',
    urgencyLevel: 'close',
  },
]

// WhatsApp templates para campaña
const whatsappCampaignMessages = [
  {
    id: 'wa-camp-1',
    name: 'WA 1 - Lanzamiento',
    timing: 'Lunes 15 Dic',
    message: `🚀 ¡Hola! ¿Ya viste la promo de fin de año?

Lanza tu propia app tipo Uber en 2025 con *Cabgo* a solo *$399 USD* (antes $699).

✅ 3 apps listas: Usuario, Conductor y Admin
✅ Tu marca, tus colores
✅ Lista en 10 días

👉 Más info: ${CABGO_URL}

¿Te interesa? Escríbeme y te cuento más 💬`,
  },
  {
    id: 'wa-camp-2',
    name: 'WA 2 - Beneficios',
    timing: 'Miércoles 17 Dic',
    message: `👋 ¿Sigues pensando en lanzar tu negocio de transporte?

Con *Cabgo* obtienes:

🚗 App para pasajeros (solicitar viajes)
🧑‍✈️ App para conductores (recibir y gestionar)
📊 Panel admin (controla todo)

Todo por *$399 USD* - sin comisiones, sin mensualidades.

La promo termina el domingo 🔥

¿Agendamos una llamada para resolver dudas?`,
  },
  {
    id: 'wa-camp-3',
    name: 'WA 3 - Urgencia',
    timing: 'Viernes 19 Dic',
    message: `⏰ ¡Solo quedan 3 días!

El precio de *Cabgo* vuelve a $699 el lunes.

Hoy todavía puedes obtenerlo a *$399 USD* (43% OFF).

¿Qué incluye?
• 3 apps completas
• Código fuente
• Soporte de implementación

👉 ${CABGO_URL}

¿Tienes dudas? Escríbeme ahora 👇`,
  },
  {
    id: 'wa-camp-4',
    name: 'WA 4 - Última oportunidad',
    timing: 'Domingo 21 Dic',
    message: `🚨 *ÚLTIMAS HORAS*

Hoy a medianoche termina la promo de Cabgo.

De *$699* → *$399 USD*

Mañana ya no estará disponible este precio.

Si quieres lanzar tu app de taxis/transporte en 2025, este es el momento.

👉 ${CABGO_URL}

¿Lo platicamos? Estoy aquí para ayudarte 🙌`,
  },
]

// WhatsApp templates para nurturing
const whatsappNurturingMessages = [
  {
    id: 'wa-nurt-1',
    name: 'WA Nurture 1 - Bienvenida',
    timing: 'Inmediato',
    message: `👋 ¡Hola! Vi que descargaste el demo de *Cabgo*.

¿Qué te pareció? ¿Pudiste probarlo?

Estoy aquí para resolver cualquier duda sobre cómo funciona o cómo personalizarlo para tu negocio.

Solo escríbeme 💬`,
  },
  {
    id: 'wa-nurt-2',
    name: 'WA Nurture 2 - Casos de uso',
    timing: 'Día 2',
    message: `💡 ¿Sabías que Cabgo sirve para más que solo taxis?

Algunos usos creativos:
🏥 Transporte médico
📦 Entregas y mensajería
🚐 Shuttles corporativos
🎉 Transporte para eventos
🛵 Mototaxis

¿Para qué tipo de negocio lo estás considerando? Me encantaría saber más 👇`,
  },
  {
    id: 'wa-nurt-3',
    name: 'WA Nurture 3 - Social proof',
    timing: 'Día 4',
    message: `📱 Te comparto algo:

Un cliente en Colombia lanzó su servicio de taxis ejecutivos con Cabgo hace 3 meses.

Hoy tiene 40+ conductores activos y más de 2,000 viajes completados.

Todo empezó con la misma app que descargaste como demo.

¿Te gustaría platicar sobre cómo replicar algo así? 🚀`,
  },
  {
    id: 'wa-nurt-4',
    name: 'WA Nurture 4 - Recordatorio',
    timing: 'Día 6',
    message: `👋 ¡Hola de nuevo!

Solo quería saber si tienes alguna pregunta sobre Cabgo.

Algunos clientes me preguntan:
• ¿Cuánto tarda la implementación? → 7-10 días
• ¿Necesito saber programar? → No
• ¿Puedo cambiar colores y logo? → Sí, todo

¿Hay algo específico que te gustaría saber?`,
  },
  {
    id: 'wa-nurt-5',
    name: 'WA Nurture 5 - Objeciones',
    timing: 'Día 8',
    message: `🤔 Muchos emprendedores me dicen:

"Suena bien, pero no sé si es el momento..."

La realidad: nunca hay momento perfecto. Pero sí hay momentos de oportunidad.

El mercado de apps de transporte sigue creciendo, y tener tu propia plataforma te da control total.

¿Qué te detiene? Cuéntame, tal vez puedo ayudar 💬`,
  },
  {
    id: 'wa-nurt-6',
    name: 'WA Nurture 6 - Cierre',
    timing: 'Día 10',
    message: `🎯 Última pregunta:

¿Sigues interesado en lanzar tu app de transporte?

Si la respuesta es sí, tengo 3 opciones para ti:

1️⃣ *Comprar ahora* → ${CABGO_URL}
2️⃣ *Agendar llamada* → ${CALENDLY_URL}
3️⃣ *Chatear aquí* → Escríbeme y lo resolvemos

¿Cuál prefieres? 👇`,
  },
]

// Email 1 - Lanzamiento "Nuevo Año, Nuevo Negocio"
function getEmail1Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lanza tu app tipo Uber en días</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Hero -->
          <tr>
            <td style="padding: 48px 40px 32px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 32px; font-weight: 700; color: #1e293b; line-height: 1.2;">
                Lanza tu propia app tipo Uber<br>en días, no meses
              </h1>
              <p style="margin: 0; font-size: 18px; color: #64748b; line-height: 1.5;">
                Plantilla CabGo: app lista para choferes, pedidos y pagos
              </p>
            </td>
          </tr>

          <!-- Visual -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: linear-gradient(135deg, #fef2f2 0%, #fdf4ff 100%); border-radius: 12px; padding: 24px; text-align: center;">
                <img src="https://apphive.io/images/cabgo/preview-apps.png" alt="CabGo App Preview" style="max-width: 100%; height: auto; border-radius: 8px;" onerror="this.style.display='none'">
                <p style="margin: 16px 0 0 0; font-size: 14px; color: #94a3b8;">
                  📱 App Usuario + 🚗 App Conductor + 💻 Panel Admin
                </p>
              </div>
            </td>
          </tr>

          <!-- Bullets de valor -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-size: 18px; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 16px; margin-left: 12px;">Empieza a cobrar viajes esta semana</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-size: 18px; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 16px; margin-left: 12px;">Pagos integrados (Stripe listo)</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-size: 18px; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 16px; margin-left: 12px;">Control total de choferes y viajes</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-size: 18px; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 16px; margin-left: 12px;">Android + iOS incluidos</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0;">
                    <span style="color: #10b981; font-size: 18px; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 16px; margin-left: 12px;">Tu marca, tu negocio (white-label)</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Precio -->
          <tr>
            <td style="padding: 0 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 16px; color: #94a3b8; text-decoration: line-through;">$699 USD</p>
              <p style="margin: 0 0 8px 0; font-size: 42px; font-weight: 700; color: #1e293b;">$399 <span style="font-size: 18px; font-weight: 400;">USD</span></p>
              <p style="margin: 0; font-size: 14px; color: #10b981; font-weight: 600;">Pago único · Sin suscripción · Código tuyo</p>
            </td>
          </tr>

          <!-- CTA único -->
          <tr>
            <td style="padding: 0 40px 32px 40px;" align="center">
              <a href="${CABGO_URL}" style="display: inline-block; padding: 18px 48px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 18px; box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);">
                Ver la plantilla CabGo →
              </a>
            </td>
          </tr>

          <!-- Social proof mini -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #94a3b8;">
                ⭐ 4.9/5 · 300+ negocios activos · 1,500+ descargas
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Email 2 - Beneficios y características
function getEmail2Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>No dependas de un desarrollador</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Hero -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #ec4899; font-weight: 600;">¿Sabías que...</p>
              <h1 style="margin: 0 0 16px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                Desarrollar una app de taxis desde cero cuesta $15,000+ y tarda 6 meses
              </h1>
              <p style="margin: 0; font-size: 18px; color: #64748b;">
                Con CabGo la tienes lista en <strong style="color: #10b981;">10 días por $399</strong>
              </p>
            </td>
          </tr>

          <!-- Comparativa visual simple -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="48%" style="vertical-align: top;">
                    <div style="background: #fef2f2; border-radius: 12px; padding: 20px; text-align: center;">
                      <p style="margin: 0 0 8px 0; font-size: 14px; color: #dc2626; font-weight: 600;">❌ Desde cero</p>
                      <p style="margin: 0 0 4px 0; font-size: 24px; font-weight: 700; color: #dc2626;">$15,000+</p>
                      <p style="margin: 0; font-size: 13px; color: #94a3b8;">6+ meses de desarrollo</p>
                    </div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="vertical-align: top;">
                    <div style="background: #f0fdf4; border-radius: 12px; padding: 20px; text-align: center;">
                      <p style="margin: 0 0 8px 0; font-size: 14px; color: #16a34a; font-weight: 600;">✓ Con CabGo</p>
                      <p style="margin: 0 0 4px 0; font-size: 24px; font-weight: 700; color: #16a34a;">$399</p>
                      <p style="margin: 0; font-size: 13px; color: #94a3b8;">10 días y listo</p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Lo que realmente importa -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <h3 style="margin: 0 0 16px 0; font-size: 16px; color: #1e293b; text-align: center;">Lo que obtienes:</h3>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 15px; margin-left: 10px;">No dependas de un desarrollador para cada cambio</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 15px; margin-left: 10px;">Empieza a generar ingresos esta semana</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #10b981; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 15px; margin-left: 10px;">Código tuyo, sin ataduras ni rentas mensuales</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px 0;">
                    <span style="color: #10b981; font-weight: bold;">✓</span>
                    <span style="color: #334155; font-size: 15px; margin-left: 10px;">Personaliza todo: marca, colores, tarifas</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Testimonio -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: #f8fafc; border-left: 4px solid #ec4899; border-radius: 0 8px 8px 0; padding: 20px;">
                <p style="margin: 0 0 8px 0; font-size: 15px; color: #334155; font-style: italic; line-height: 1.5;">
                  "Ahorré meses de desarrollo. Mi negocio de taxis ya está operando y generando ingresos."
                </p>
                <p style="margin: 0; font-size: 13px; color: #94a3b8;">
                  ⭐⭐⭐⭐⭐ — Cliente verificado
                </p>
              </div>
            </td>
          </tr>

          <!-- Precio y CTA -->
          <tr>
            <td style="padding: 0 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 16px; color: #94a3b8; text-decoration: line-through;">$699 USD</p>
              <p style="margin: 0 0 8px 0; font-size: 42px; font-weight: 700; color: #1e293b;">$399 <span style="font-size: 18px; font-weight: 400;">USD</span></p>
              <p style="margin: 0; font-size: 14px; color: #10b981; font-weight: 600;">Acceso inmediato · Sin suscripción · Código tuyo</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 32px 40px;" align="center">
              <a href="${CABGO_URL}" style="display: inline-block; padding: 18px 48px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 18px; box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);">
                Quiero mi app de transporte →
              </a>
            </td>
          </tr>

          <!-- Urgencia sutil -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #f59e0b; font-weight: 500;">
                ⏰ Oferta termina el domingo — después vuelve a $699
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Email 3 - Urgencia (Solo quedan 3 días)
function getEmail3Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>3 días para $399</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Urgency header -->
          <tr>
            <td style="padding: 16px 40px; background: #fef2f2; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #dc2626; font-weight: 600;">
                ⏰ Solo quedan 3 días para el precio de $399
              </p>
            </td>
          </tr>

          <!-- Hero -->
          <tr>
            <td style="padding: 40px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 32px; font-weight: 700; color: #1e293b; line-height: 1.2;">
                El domingo sube a $699
              </h1>
              <p style="margin: 0; font-size: 18px; color: #64748b;">
                Tu última oportunidad de obtener CabGo por <strong style="color: #10b981;">$399</strong>
              </p>
            </td>
          </tr>

          <!-- Resumen rápido de qué incluye -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: #f8fafc; border-radius: 12px; padding: 24px;">
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b; text-align: center;">Todo esto por $399:</p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #10b981; font-weight: bold;">✓</span>
                      <span style="color: #334155; font-size: 15px; margin-left: 8px;">App de Usuario (iOS + Android)</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #10b981; font-weight: bold;">✓</span>
                      <span style="color: #334155; font-size: 15px; margin-left: 8px;">App de Conductor (iOS + Android)</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #10b981; font-weight: bold;">✓</span>
                      <span style="color: #334155; font-size: 15px; margin-left: 8px;">Panel Admin completo</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #10b981; font-weight: bold;">✓</span>
                      <span style="color: #334155; font-size: 15px; margin-left: 8px;">Personalización total (tu marca)</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #10b981; font-weight: bold;">✓</span>
                      <span style="color: #334155; font-size: 15px; margin-left: 8px;">Código tuyo para siempre</span>
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- Comparativa de precio -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="48%" style="vertical-align: top;">
                    <div style="background: #f8fafc; border-radius: 12px; padding: 20px; text-align: center; border: 2px solid #e2e8f0;">
                      <p style="margin: 0 0 4px 0; font-size: 13px; color: #94a3b8;">Después del domingo</p>
                      <p style="margin: 0; font-size: 28px; font-weight: 700; color: #94a3b8; text-decoration: line-through;">$699</p>
                    </div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="vertical-align: top;">
                    <div style="background: #f0fdf4; border-radius: 12px; padding: 20px; text-align: center; border: 2px solid #10b981;">
                      <p style="margin: 0 0 4px 0; font-size: 13px; color: #16a34a; font-weight: 600;">Hasta el domingo</p>
                      <p style="margin: 0; font-size: 28px; font-weight: 700; color: #16a34a;">$399</p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 16px 0; font-size: 14px; color: #10b981; font-weight: 600;">Acceso inmediato · Sin suscripción · Código tuyo</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 32px 40px;" align="center">
              <a href="${CABGO_URL}" style="display: inline-block; padding: 18px 48px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 18px; box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);">
                Asegurar precio de $399 →
              </a>
            </td>
          </tr>

          <!-- Nota -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0; font-size: 14px; color: #f59e0b; font-weight: 500;">
                ⚠️ No habrá extensión. El lunes vuelve a $699.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Email 4 - Últimas Horas (Cierre)
function getEmail4Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Últimas horas: $399</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border: 2px solid #fecaca;">

          <!-- Urgency header -->
          <tr>
            <td style="padding: 20px 40px; background: linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%); text-align: center;">
              <p style="margin: 0; font-size: 16px; color: #dc2626; font-weight: 700;">
                ⏰ CIERRA HOY A MEDIANOCHE
              </p>
            </td>
          </tr>

          <!-- Hero -->
          <tr>
            <td style="padding: 40px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 36px; font-weight: 700; color: #1e293b; line-height: 1.2;">
                Último aviso
              </h1>
              <p style="margin: 0; font-size: 18px; color: #64748b; line-height: 1.5;">
                A medianoche el precio de CabGo sube a <strong style="color: #dc2626;">$699</strong>
              </p>
            </td>
          </tr>

          <!-- Precio destacado -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border: 2px solid #10b981; border-radius: 16px; padding: 32px; text-align: center;">
                <p style="margin: 0 0 4px 0; font-size: 16px; color: #94a3b8; text-decoration: line-through;">$699 USD</p>
                <p style="margin: 0 0 8px 0; font-size: 56px; font-weight: 700; color: #1e293b;">$399</p>
                <p style="margin: 0; font-size: 16px; color: #10b981; font-weight: 600;">Solo hoy · Pago único · Código tuyo</p>
              </div>
            </td>
          </tr>

          <!-- Qué incluye - ultra compacto -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 15px; color: #334155;">
                <tr>
                  <td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> App Usuario + Conductor (iOS/Android)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Panel Admin completo</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Tu marca, tu negocio (white-label)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Listo en 10 días</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA grande -->
          <tr>
            <td style="padding: 0 40px 24px 40px;" align="center">
              <a href="${CABGO_URL}" style="display: block; padding: 20px 32px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 20px; text-align: center; box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);">
                OBTENER CABGO POR $399 →
              </a>
            </td>
          </tr>

          <!-- Aviso final -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <div style="background: #fef2f2; border-radius: 8px; padding: 16px;">
                <p style="margin: 0; font-size: 15px; color: #dc2626; font-weight: 600;">
                  ⚠️ Mañana será $699 — No hay extensión
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// =====================================================
// NURTURING EMAILS - Secuencia de seguimiento para leads
// =====================================================

// Nurture 1 - Bienvenida (Día 0)
function getNurture1Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tu demo de Cabgo está lista</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #10b981; font-weight: 600;">¡Gracias por tu interés!</p>
              <h1 style="margin: 0 0 12px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                Tu demo de Cabgo está lista
              </h1>
              <p style="margin: 0; font-size: 16px; color: #64748b;">
                Descarga las apps y prueba cómo funcionará tu negocio
              </p>
            </td>
          </tr>

          <!-- Botones de descarga -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="48%" style="vertical-align: top;">
                    <a href="${DEMO_APK_USUARIO}" style="display: block; background: #f0fdf4; border: 2px solid #10b981; border-radius: 12px; padding: 20px; text-decoration: none; text-align: center;">
                      <p style="margin: 0 0 4px 0; font-size: 24px;">📱</p>
                      <p style="margin: 0 0 4px 0; font-size: 16px; font-weight: 600; color: #1e293b;">App Usuario</p>
                      <p style="margin: 0; font-size: 13px; color: #10b981;">Descargar APK →</p>
                    </a>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="vertical-align: top;">
                    <a href="${DEMO_APK_CONDUCTOR}" style="display: block; background: #eff6ff; border: 2px solid #3b82f6; border-radius: 12px; padding: 20px; text-decoration: none; text-align: center;">
                      <p style="margin: 0 0 4px 0; font-size: 24px;">🚗</p>
                      <p style="margin: 0 0 4px 0; font-size: 16px; font-weight: 600; color: #1e293b;">App Conductor</p>
                      <p style="margin: 0; font-size: 13px; color: #3b82f6;">Descargar APK →</p>
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Qué puedes hacer -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: #f8fafc; border-radius: 12px; padding: 24px;">
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #1e293b; font-weight: 600;">Prueba estas funciones:</p>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px; color: #334155;">
                  <tr><td style="padding: 6px 0;">✓ Solicitar un viaje como pasajero</td></tr>
                  <tr><td style="padding: 6px 0;">✓ Aceptar viajes como conductor</td></tr>
                  <tr><td style="padding: 6px 0;">✓ Ver el tracking en tiempo real</td></tr>
                  <tr><td style="padding: 6px 0;">✓ Explorar el flujo completo de pago</td></tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- CTA WhatsApp -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b;">¿Te gustó lo que viste? Platiquemos:</p>
              <a href="${WHATSAPP_URL}" style="display: inline-block; padding: 16px 32px; background: #22c55e; color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px;">
                💬 Escribir por WhatsApp
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Nurture 2 - Casos de Uso (Día 2)
function getNurture2Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>5 negocios que puedes lanzar</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                5 negocios que puedes lanzar con Cabgo
              </h1>
              <p style="margin: 0; font-size: 16px; color: #64748b;">
                No solo es para taxis tradicionales
              </p>
            </td>
          </tr>

          <!-- Lista de negocios -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">

                <tr>
                  <td style="padding: 16px; background: #fefce8; border-radius: 12px; margin-bottom: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 600; color: #1e293b;">🚕 1. Servicio de taxis local</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">Compite con Uber en tu ciudad con tu propia marca</p>
                  </td>
                </tr>

                <tr><td style="height: 12px;"></td></tr>

                <tr>
                  <td style="padding: 16px; background: #f0fdf4; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 600; color: #1e293b;">🏨 2. Transporte turístico</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">Traslados aeropuerto-hotel, tours, excursiones</p>
                  </td>
                </tr>

                <tr><td style="height: 12px;"></td></tr>

                <tr>
                  <td style="padding: 16px; background: #eff6ff; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 600; color: #1e293b;">🏢 3. Transporte corporativo</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">Servicio exclusivo para empresas y ejecutivos</p>
                  </td>
                </tr>

                <tr><td style="height: 12px;"></td></tr>

                <tr>
                  <td style="padding: 16px; background: #fdf4ff; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 600; color: #1e293b;">🏥 4. Transporte médico</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">Traslados a hospitales, clínicas, citas médicas</p>
                  </td>
                </tr>

                <tr><td style="height: 12px;"></td></tr>

                <tr>
                  <td style="padding: 16px; background: #fff7ed; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 18px; font-weight: 600; color: #1e293b;">🎓 5. Transporte escolar</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b;">Servicio de transporte para colegios y universidades</p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b;">¿Cuál de estos te interesa más?</p>
              <a href="${WHATSAPP_URL}" style="display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px;">
                Cuéntanos tu idea →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Nurture 3 - Caso de Éxito (Día 4)
function getNurture3Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Caso de éxito: Juan lanzó su app</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #ec4899; font-weight: 600;">CASO DE ÉXITO</p>
              <h1 style="margin: 0 0 12px 0; font-size: 26px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                "Lancé mi app de taxis en 2 semanas y ya tengo 15 conductores activos"
              </h1>
            </td>
          </tr>

          <!-- Historia -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <div style="background: #f8fafc; border-left: 4px solid #ec4899; border-radius: 0 12px 12px 0; padding: 24px;">
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #334155; line-height: 1.6;">
                  <strong>Juan Carlos</strong> tenía una flotilla de 5 taxis en Guadalajara. Quería competir con Uber pero cotizó el desarrollo de una app y le pidieron <strong>$180,000 MXN</strong> y 4 meses de desarrollo.
                </p>
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #334155; line-height: 1.6;">
                  Con Cabgo, invirtió <strong>$8,000 MXN</strong> y en <strong>2 semanas</strong> ya tenía su app funcionando. Hoy tiene 15 conductores y está expandiéndose a ciudades cercanas.
                </p>
                <p style="margin: 0; font-size: 14px; color: #64748b; font-style: italic;">
                  "Lo mejor es que el código es mío. Si quiero agregar algo, puedo hacerlo sin depender de nadie."
                </p>
              </div>
            </td>
          </tr>

          <!-- Resultados -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">
              <p style="margin: 0 0 16px 0; font-size: 15px; color: #1e293b; font-weight: 600; text-align: center;">Sus resultados en 3 meses:</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="32%" style="text-align: center; padding: 16px; background: #f0fdf4; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 28px; font-weight: 700; color: #10b981;">15</p>
                    <p style="margin: 0; font-size: 13px; color: #64748b;">Conductores</p>
                  </td>
                  <td width="2%"></td>
                  <td width="32%" style="text-align: center; padding: 16px; background: #eff6ff; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 28px; font-weight: 700; color: #3b82f6;">500+</p>
                    <p style="margin: 0; font-size: 13px; color: #64748b;">Viajes/mes</p>
                  </td>
                  <td width="2%"></td>
                  <td width="32%" style="text-align: center; padding: 16px; background: #fdf4ff; border-radius: 12px;">
                    <p style="margin: 0 0 4px 0; font-size: 28px; font-weight: 700; color: #a855f7;">2</p>
                    <p style="margin: 0; font-size: 13px; color: #64748b;">Ciudades</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b;">¿Quieres resultados similares?</p>
              <a href="${CALENDLY_URL}" style="display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px;">
                Agendar llamada gratuita →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Nurture 4 - Qué Incluye (Día 6)
function getNurture4Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Todo lo que incluye Cabgo</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                Todo lo que incluye Cabgo
              </h1>
              <p style="margin: 0; font-size: 16px; color: #64748b;">
                Checklist completo de lo que recibes
              </p>
            </td>
          </tr>

          <!-- Apps incluidas -->
          <tr>
            <td style="padding: 0 40px 24px 40px;">
              <p style="margin: 0 0 12px 0; font-size: 16px; color: #1e293b; font-weight: 600;">📱 3 Aplicaciones completas:</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px; color: #334155;">
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> App de Usuario (iOS + Android)</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> App de Conductor (iOS + Android)</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Panel de Administración Web</td></tr>
              </table>
            </td>
          </tr>

          <!-- Funcionalidades -->
          <tr>
            <td style="padding: 0 40px 24px 40px;">
              <p style="margin: 0 0 12px 0; font-size: 16px; color: #1e293b; font-weight: 600;">⚙️ Funcionalidades incluidas:</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px; color: #334155;">
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> GPS y tracking en tiempo real</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Sistema de tarifas (por km, tiempo, zona)</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Pagos con tarjeta (Stripe)</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Notificaciones push</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Chat conductor-pasajero</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Historial de viajes</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Calificaciones y reseñas</td></tr>
              </table>
            </td>
          </tr>

          <!-- Personalización -->
          <tr>
            <td style="padding: 0 40px 24px 40px;">
              <p style="margin: 0 0 12px 0; font-size: 16px; color: #1e293b; font-weight: 600;">🎨 Personalización:</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px; color: #334155;">
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Tu logo y nombre de marca</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Colores personalizados</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Moneda y país configurables</td></tr>
                <tr><td style="padding: 8px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Código fuente completo (tuyo para siempre)</td></tr>
              </table>
            </td>
          </tr>

          <!-- Precio -->
          <tr>
            <td style="padding: 0 40px 24px 40px; text-align: center;">
              <div style="background: #f0fdf4; border: 2px solid #10b981; border-radius: 12px; padding: 24px;">
                <p style="margin: 0 0 4px 0; font-size: 14px; color: #64748b;">Todo esto por solo</p>
                <p style="margin: 0 0 8px 0; font-size: 42px; font-weight: 700; color: #1e293b;">$399 <span style="font-size: 16px; font-weight: 400;">USD</span></p>
                <p style="margin: 0; font-size: 14px; color: #10b981; font-weight: 600;">Pago único · Sin mensualidades</p>
              </div>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <a href="${CABGO_URL}" style="display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px;">
                Ver más detalles →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Nurture 5 - Objeciones (Día 8)
function getNurture5Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Resolvemos tus dudas sobre Cabgo</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                ¿Tienes dudas sobre Cabgo?
              </h1>
              <p style="margin: 0; font-size: 16px; color: #64748b;">
                Te respondemos las preguntas más comunes
              </p>
            </td>
          </tr>

          <!-- FAQ -->
          <tr>
            <td style="padding: 0 40px 32px 40px;">

              <div style="border-bottom: 1px solid #e2e8f0; padding: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1e293b;">🤔 "¿Necesito saber programar?"</p>
                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">No. Nosotros configuramos todo por ti. Solo necesitas decirnos tu logo, colores y datos del negocio. En 10 días tienes tu app lista.</p>
              </div>

              <div style="border-bottom: 1px solid #e2e8f0; padding: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1e293b;">🤔 "¿El código es realmente mío?"</p>
                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Sí. Recibes el código fuente completo. Puedes modificarlo, contratar a otro desarrollador, o hacer lo que quieras con él. Es tuyo para siempre.</p>
              </div>

              <div style="border-bottom: 1px solid #e2e8f0; padding: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1e293b;">🤔 "¿Hay costos mensuales?"</p>
                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">No cobramos mensualidades. Solo pagas una vez. Tus únicos costos recurrentes serán los de hosting (~$25/mes) y las comisiones de pago (Stripe).</p>
              </div>

              <div style="border-bottom: 1px solid #e2e8f0; padding: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1e293b;">🤔 "¿Qué pasa si necesito ayuda después?"</p>
                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Incluimos 3 meses de soporte técnico. Después puedes contratar soporte adicional o usar el código con cualquier desarrollador.</p>
              </div>

              <div style="padding: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1e293b;">🤔 "¿Funciona en mi país?"</p>
                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Sí. Cabgo es configurable para cualquier país, moneda y zona horaria. Ya tenemos clientes en México, Colombia, Perú, España y más.</p>
              </div>

            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 40px 32px 40px; text-align: center;">
              <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b;">¿Tienes otra pregunta?</p>
              <a href="${WHATSAPP_URL}" style="display: inline-block; padding: 16px 32px; background: #22c55e; color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px;">
                💬 Pregúntanos por WhatsApp
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Nurture 6 - Cierre (Día 10)
function getNurture6Html(): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>¿Listo para lanzar tu negocio?</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">

          <!-- Header -->
          <tr>
            <td style="padding: 48px 40px 24px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px 0; font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.3;">
                ¿Listo para lanzar tu negocio de transporte?
              </h1>
              <p style="margin: 0; font-size: 16px; color: #64748b;">
                Ya tienes toda la información. Es momento de decidir.
              </p>
            </td>
          </tr>

          <!-- Resumen rápido -->
          <tr>
            <td style="padding: 0 40px 24px 40px;">
              <div style="background: #f8fafc; border-radius: 12px; padding: 24px;">
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #1e293b; font-weight: 600; text-align: center;">Con Cabgo obtienes:</p>
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 14px; color: #334155;">
                  <tr><td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> 3 apps completas (usuario, conductor, admin)</td></tr>
                  <tr><td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Personalizado con tu marca</td></tr>
                  <tr><td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Código fuente tuyo para siempre</td></tr>
                  <tr><td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Listo en 10 días</td></tr>
                  <tr><td style="padding: 6px 0;"><span style="color: #10b981; font-weight: bold;">✓</span> Sin mensualidades</td></tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- Precio -->
          <tr>
            <td style="padding: 0 40px 24px 40px; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 14px; color: #64748b;">Inversión única:</p>
              <p style="margin: 0; font-size: 48px; font-weight: 700; color: #1e293b;">$399 <span style="font-size: 18px; font-weight: 400;">USD</span></p>
            </td>
          </tr>

          <!-- Opciones de acción -->
          <tr>
            <td style="padding: 0 40px 16px 40px;" align="center">
              <a href="${CABGO_URL}" style="display: block; padding: 18px 32px; background: linear-gradient(135deg, #ec4899 0%, #ef4444 100%); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 18px; text-align: center; margin-bottom: 12px;">
                Comprar Cabgo ahora →
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 16px 40px;" align="center">
              <a href="${CALENDLY_URL}" style="display: block; padding: 16px 32px; background: #ffffff; border: 2px solid #e2e8f0; color: #1e293b; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px; text-align: center;">
                📅 Agendar llamada primero
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 32px 40px;" align="center">
              <a href="${WHATSAPP_URL}" style="display: block; padding: 16px 32px; background: #22c55e; color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 16px; text-align: center;">
                💬 Tengo una pregunta
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background: #f8fafc; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 13px; color: #64748b;">
                ¿No estás listo todavía? No hay problema.<br>
                Guarda este email y escríbenos cuando lo estés.
              </p>
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                © 2025 Apphive · <a href="#" style="color: #94a3b8;">Cancelar suscripción</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
}

// Get email HTML by template ID
function getEmailHtml(id: string): string {
  switch (id) {
    case 'email1':
      return getEmail1Html()
    case 'email2':
      return getEmail2Html()
    case 'email3':
      return getEmail3Html()
    case 'email4':
      return getEmail4Html()
    case 'nurture1':
      return getNurture1Html()
    case 'nurture2':
      return getNurture2Html()
    case 'nurture3':
      return getNurture3Html()
    case 'nurture4':
      return getNurture4Html()
    case 'nurture5':
      return getNurture5Html()
    case 'nurture6':
      return getNurture6Html()
    default:
      return ''
  }
}

// Get urgency badge style
function getUrgencyBadge(level: string) {
  switch (level) {
    // Campaign badges
    case 'launch':
      return { bg: 'bg-gradient-to-r from-pink-500 to-rose-500', icon: Rocket, text: 'Lanzamiento' }
    case 'benefits':
      return { bg: 'bg-gradient-to-r from-purple-500 to-pink-500', icon: Gift, text: 'Beneficios' }
    case 'urgent':
      return { bg: 'bg-gradient-to-r from-orange-500 to-red-500', icon: Flame, text: 'Urgencia' }
    case 'final':
      return { bg: 'bg-gradient-to-r from-red-600 to-red-800', icon: Clock, text: 'Cierre' }
    // Nurturing badges
    case 'welcome':
      return { bg: 'bg-gradient-to-r from-green-500 to-emerald-500', icon: Heart, text: 'Bienvenida' }
    case 'educate':
      return { bg: 'bg-gradient-to-r from-blue-500 to-cyan-500', icon: BookOpen, text: 'Educación' }
    case 'social':
      return { bg: 'bg-gradient-to-r from-violet-500 to-purple-500', icon: Users, text: 'Social Proof' }
    case 'features':
      return { bg: 'bg-gradient-to-r from-amber-500 to-orange-500', icon: CheckCircle2, text: 'Features' }
    case 'objections':
      return { bg: 'bg-gradient-to-r from-teal-500 to-cyan-500', icon: HelpCircle, text: 'FAQ' }
    case 'close':
      return { bg: 'bg-gradient-to-r from-rose-500 to-red-600', icon: Target, text: 'Cierre' }
    default:
      return { bg: 'bg-gray-600', icon: Mail, text: 'Email' }
  }
}

interface Recipient {
  email: string
  source: string
}

interface SendProgress {
  listType: string
  emailId: string
  total: number
  sent: number
  errors: number
  isRunning: boolean
  currentBatch: number
  totalBatches: number
  results: { email: string; success: boolean; error?: string }[]
}

export default function CabgoAdminPage() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [sequenceType, setSequenceType] = useState<'campaign' | 'nurturing'>('campaign')
  const [selectedTemplate, setSelectedTemplate] = useState(emailTemplates[0])
  const [testEmails, setTestEmails] = useState<string[]>([''])
  const [sendingTest, setSendingTest] = useState(false)
  const [testResults, setTestResults] = useState<{ email: string; success: boolean; error?: string }[]>([])
  const [activeTab, setActiveTab] = useState<'test' | 'bulk'>('test')

  // Get current templates based on sequence type
  const currentTemplates = sequenceType === 'campaign' ? emailTemplates : nurturingTemplates

  // Bulk send state
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [loadingRecipients, setLoadingRecipients] = useState(false)
  const [sendProgress, setSendProgress] = useState<SendProgress | null>(null)
  const [showRecipients, setShowRecipients] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  // WhatsApp state
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)

  // Get current WhatsApp messages based on sequence type
  const currentWhatsAppMessages = sequenceType === 'campaign' ? whatsappCampaignMessages : whatsappNurturingMessages

  // Copy message to clipboard
  const copyToClipboard = async (message: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(message)
      setCopiedMessageId(messageId)
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (error) {
      console.error('Error copying to clipboard:', error)
    }
  }

  // Check if user is authorized
  const isAuthorized = user?.email?.endsWith('@apphive.io') || false

  // Firebase auth listener
  useEffect(() => {
    const auth = getFirebaseAuth()
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  // Update selected template when sequence type changes
  useEffect(() => {
    setSelectedTemplate(currentTemplates[0])
  }, [sequenceType, currentTemplates])

  // Sign in with Google
  const handleSignIn = async () => {
    const auth = getFirebaseAuth()
    const provider = new GoogleAuthProvider()
    try {
      await signInWithPopup(auth, provider)
    } catch (error) {
      console.error('Error signing in:', error)
    }
  }

  // Sign out
  const handleSignOut = async () => {
    const auth = getFirebaseAuth()
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  // Add test email input
  const addTestEmail = () => {
    setTestEmails([...testEmails, ''])
  }

  // Remove test email input
  const removeTestEmail = (index: number) => {
    setTestEmails(testEmails.filter((_, i) => i !== index))
  }

  // Update test email
  const updateTestEmail = (index: number, value: string) => {
    const newEmails = [...testEmails]
    newEmails[index] = value
    setTestEmails(newEmails)
  }

  // Send test emails
  const sendTestEmails = async () => {
    const validEmails = testEmails.filter((e) => e.trim() && e.includes('@'))
    if (validEmails.length === 0) return

    setSendingTest(true)
    setTestResults([])

    const html = getEmailHtml(selectedTemplate.id)
    const results: { email: string; success: boolean; error?: string }[] = []

    for (const email of validEmails) {
      try {
        const response = await fetch('/api/cabgoadmin/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: email,
            subject: selectedTemplate.subject,
            html,
            emailId: selectedTemplate.id,
          }),
        })

        const data = await response.json()
        results.push({ email, success: data.success, error: data.error })
      } catch {
        results.push({ email, success: false, error: 'Error de conexión' })
      }
    }

    setTestResults(results)
    setSendingTest(false)
  }

  // Load recipients
  const loadRecipients = useCallback(async () => {
    if (!user) return

    setLoadingRecipients(true)
    try {
      const token = await user.getIdToken()
      const response = await fetch('/api/cabgoadmin/recipients?list=leads', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setRecipients(data.recipients || [])
      }
    } catch (error) {
      console.error('Error loading recipients:', error)
    }
    setLoadingRecipients(false)
  }, [user])

  // Start bulk send
  const startBulkSend = async () => {
    if (!user || recipients.length === 0) return

    const BATCH_SIZE = 50
    const totalBatches = Math.ceil(recipients.length / BATCH_SIZE)

    abortControllerRef.current = new AbortController()

    setSendProgress({
      listType: 'leads',
      emailId: selectedTemplate.id,
      total: recipients.length,
      sent: 0,
      errors: 0,
      isRunning: true,
      currentBatch: 0,
      totalBatches,
      results: [],
    })

    const html = getEmailHtml(selectedTemplate.id)

    for (let i = 0; i < totalBatches; i++) {
      if (abortControllerRef.current?.signal.aborted) break

      const batch = recipients.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE)
      const emails = batch.map((r) => r.email)

      try {
        const response = await fetch('/api/cabgoadmin/bulk-send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emails,
            subject: selectedTemplate.subject,
            html,
            emailId: selectedTemplate.id,
            listType: 'leads',
            batchIndex: i,
            totalBatches,
          }),
          signal: abortControllerRef.current?.signal,
        })

        const data = await response.json()

        setSendProgress((prev) => {
          if (!prev) return null
          return {
            ...prev,
            sent: prev.sent + (data.successCount || 0),
            errors: prev.errors + (data.errorCount || 0),
            currentBatch: i + 1,
            results: [...prev.results, ...(data.results || [])],
          }
        })
      } catch (error) {
        if ((error as Error).name === 'AbortError') break
        console.error('Batch error:', error)
      }

      // Delay between batches
      if (i < totalBatches - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
    }

    setSendProgress((prev) => (prev ? { ...prev, isRunning: false } : null))
  }

  // Stop bulk send
  const stopBulkSend = () => {
    abortControllerRef.current?.abort()
    setSendProgress((prev) => (prev ? { ...prev, isRunning: false } : null))
  }

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    )
  }

  // Not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <div className="glass-effect rounded-2xl p-8 max-w-md w-full text-center">
          <Car className="w-16 h-16 text-pink-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Cabgo Campaign Admin</h1>
          <p className="text-gray-400 mb-6">Inicia sesión con tu cuenta de Apphive</p>
          <button
            onClick={handleSignIn}
            className="w-full py-3 px-6 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <LogIn className="w-5 h-5" />
            Iniciar con Google
          </button>
        </div>
      </div>
    )
  }

  // Not authorized
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <div className="glass-effect rounded-2xl p-8 max-w-md w-full text-center">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Acceso Denegado</h1>
          <p className="text-gray-400 mb-4">Solo usuarios con correo @apphive.io pueden acceder</p>
          <p className="text-sm text-gray-500 mb-6">{user.email}</p>
          <button
            onClick={handleSignOut}
            className="py-2 px-4 bg-gray-700 text-white rounded-lg flex items-center justify-center gap-2 mx-auto hover:bg-gray-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </div>
    )
  }

  // Authorized - Main admin panel
  return (
    <div className="min-h-screen bg-dark-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Car className="w-10 h-10 text-pink-500" />
            <div>
              <h1 className="text-2xl font-bold text-white">Cabgo Campaign</h1>
              <p className="text-gray-400 text-sm">Campaña de Fin de Año 2025</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden md:block">{user.email}</span>
            <button
              onClick={handleSignOut}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sequence Type Toggle */}
        <div className="flex items-center gap-4 mb-6">
          <span className="text-gray-400 text-sm">Secuencia:</span>
          <div className="flex gap-2 bg-dark-900 rounded-xl p-1">
            <button
              onClick={() => setSequenceType('campaign')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                sequenceType === 'campaign'
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Rocket className="w-4 h-4" />
              Campaña ({emailTemplates.length})
            </button>
            <button
              onClick={() => setSequenceType('nurturing')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                sequenceType === 'nurturing'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" />
              Nurturing ({nurturingTemplates.length})
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'test'
                ? 'bg-pink-500 text-white'
                : 'bg-dark-900 text-gray-400 hover:text-white'
            }`}
          >
            Pruebas
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'bulk'
                ? 'bg-pink-500 text-white'
                : 'bg-dark-900 text-gray-400 hover:text-white'
            }`}
          >
            Envío Masivo
          </button>
        </div>

        {/* Test Tab */}
        {activeTab === 'test' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Email List */}
            <div className="lg:col-span-1">
              <div className="glass-effect rounded-2xl p-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-pink-500" />
                  Templates
                </h2>
                <div className="space-y-2">
                  {currentTemplates.map((template) => {
                    const badge = getUrgencyBadge(template.urgencyLevel)
                    const BadgeIcon = badge.icon
                    return (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template)}
                        className={`w-full text-left p-4 rounded-xl transition-all ${
                          selectedTemplate.id === template.id
                            ? sequenceType === 'campaign'
                              ? 'bg-pink-500/20 border border-pink-500/50'
                              : 'bg-green-500/20 border border-green-500/50'
                            : 'bg-dark-900/50 border border-transparent hover:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded-full text-xs text-white ${badge.bg} flex items-center gap-1`}>
                            <BadgeIcon className="w-3 h-3" />
                            {badge.text}
                          </span>
                        </div>
                        <p className="text-white font-medium text-sm mb-1">{template.name}</p>
                        <p className="text-gray-400 text-xs">{template.scheduledFor}</p>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Preview & Send */}
            <div className="lg:col-span-2 space-y-6">
              {/* Preview */}
              <div className="glass-effect rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Eye className="w-5 h-5 text-pink-500" />
                    Preview
                  </h2>
                  <span className="text-sm text-gray-400">{selectedTemplate.subject}</span>
                </div>
                <div className="bg-white rounded-xl overflow-hidden" style={{ height: '500px' }}>
                  <iframe
                    srcDoc={getEmailHtml(selectedTemplate.id)}
                    className="w-full h-full border-0"
                    title="Email Preview"
                  />
                </div>
              </div>

              {/* Send Test */}
              <div className="glass-effect rounded-2xl p-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5 text-pink-500" />
                  Enviar Prueba
                </h2>

                <div className="space-y-3 mb-4">
                  {testEmails.map((email, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => updateTestEmail(index, e.target.value)}
                        placeholder="email@ejemplo.com"
                        className="flex-1 px-4 py-2 bg-dark-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-pink-500"
                      />
                      {testEmails.length > 1 && (
                        <button
                          onClick={() => removeTestEmail(index)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={addTestEmail}
                    className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg flex items-center gap-2 hover:border-gray-500 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar
                  </button>
                  <button
                    onClick={sendTestEmails}
                    disabled={sendingTest}
                    className="flex-1 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    {sendingTest ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Enviar Prueba
                      </>
                    )}
                  </button>
                </div>

                {/* Test Results */}
                {testResults.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {testResults.map((result, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg flex items-center gap-2 ${
                          result.success ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {result.success ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <AlertCircle className="w-5 h-5" />
                        )}
                        <span className="text-sm">{result.email}</span>
                        {result.error && <span className="text-xs ml-auto">{result.error}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bulk Send Tab */}
        {activeTab === 'bulk' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Template Selection */}
            <div className="lg:col-span-1">
              <div className="glass-effect rounded-2xl p-4 mb-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-pink-500" />
                  Seleccionar Email
                </h2>
                <select
                  value={selectedTemplate.id}
                  onChange={(e) => {
                    const template = emailTemplates.find((t) => t.id === e.target.value)
                    if (template) setSelectedTemplate(template)
                  }}
                  className="w-full px-4 py-3 bg-dark-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-pink-500"
                >
                  {emailTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Load Recipients */}
              <div className="glass-effect rounded-2xl p-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-pink-500" />
                  Destinatarios
                </h2>

                <button
                  onClick={loadRecipients}
                  disabled={loadingRecipients}
                  className="w-full py-3 bg-dark-900 border border-gray-700 text-white rounded-lg flex items-center justify-center gap-2 hover:border-pink-500 transition-colors disabled:opacity-50"
                >
                  {loadingRecipients ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Database className="w-5 h-5" />
                  )}
                  Cargar Destinatarios
                </button>

                {recipients.length > 0 && (
                  <div className="mt-4">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setShowRecipients(!showRecipients)}
                    >
                      <span className="text-green-400 font-medium">{recipients.length} destinatarios</span>
                      {showRecipients ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>

                    {showRecipients && (
                      <div className="mt-3 max-h-60 overflow-y-auto space-y-1">
                        {recipients.slice(0, 50).map((r, i) => (
                          <div key={i} className="text-xs text-gray-400 truncate">
                            {r.email}
                          </div>
                        ))}
                        {recipients.length > 50 && (
                          <div className="text-xs text-gray-500">
                            ... y {recipients.length - 50} más
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Send Controls & Progress */}
            <div className="lg:col-span-2 space-y-6">
              {/* Preview */}
              <div className="glass-effect rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Eye className="w-5 h-5 text-pink-500" />
                    Preview
                  </h2>
                </div>
                <div className="bg-white rounded-xl overflow-hidden" style={{ height: '400px' }}>
                  <iframe
                    srcDoc={getEmailHtml(selectedTemplate.id)}
                    className="w-full h-full border-0"
                    title="Email Preview"
                  />
                </div>
              </div>

              {/* Send Controls */}
              <div className="glass-effect rounded-2xl p-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5 text-pink-500" />
                  Envío Masivo
                </h2>

                {!sendProgress ? (
                  <button
                    onClick={startBulkSend}
                    disabled={recipients.length === 0}
                    className="w-full py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <Play className="w-5 h-5" />
                    Iniciar Envío ({recipients.length} destinatarios)
                  </button>
                ) : (
                  <div className="space-y-4">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">
                          Batch {sendProgress.currentBatch}/{sendProgress.totalBatches}
                        </span>
                        <span className="text-white">
                          {sendProgress.sent + sendProgress.errors}/{sendProgress.total}
                        </span>
                      </div>
                      <div className="h-3 bg-dark-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-300"
                          style={{
                            width: `${((sendProgress.sent + sendProgress.errors) / sendProgress.total) * 100}%`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-green-400">{sendProgress.sent} enviados</span>
                        <span className="text-red-400">{sendProgress.errors} errores</span>
                      </div>
                    </div>

                    {/* Control Buttons */}
                    <div className="flex gap-3">
                      {sendProgress.isRunning ? (
                        <button
                          onClick={stopBulkSend}
                          className="flex-1 py-3 bg-red-500/20 border border-red-500 text-red-400 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-red-500/30 transition-colors"
                        >
                          <Pause className="w-5 h-5" />
                          Detener
                        </button>
                      ) : (
                        <button
                          onClick={() => setSendProgress(null)}
                          className="flex-1 py-3 bg-dark-900 border border-gray-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 hover:border-gray-600 transition-colors"
                        >
                          <RefreshCw className="w-5 h-5" />
                          Reiniciar
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* WhatsApp Messages Section */}
        <div className="mt-8">
          <div className="glass-effect rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
              <div className={`p-2 rounded-xl ${sequenceType === 'campaign' ? 'bg-green-500/20' : 'bg-green-500/20'}`}>
                <MessageCircle className="w-6 h-6 text-green-500" />
              </div>
              Mensajes de WhatsApp - {sequenceType === 'campaign' ? 'Campaña' : 'Nurturing'}
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentWhatsAppMessages.map((wa) => (
                <div
                  key={wa.id}
                  className="bg-dark-900/50 rounded-xl p-4 border border-gray-800 hover:border-green-500/50 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-medium text-sm">{wa.name}</p>
                      <p className="text-gray-500 text-xs">{wa.timing}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(wa.message, wa.id)}
                      className={`p-2 rounded-lg transition-all ${
                        copiedMessageId === wa.id
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-green-500/20 hover:text-green-500'
                      }`}
                      title="Copiar mensaje"
                    >
                      {copiedMessageId === wa.id ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="bg-dark-800 rounded-lg p-3 max-h-48 overflow-y-auto">
                    <pre className="text-gray-300 text-xs whitespace-pre-wrap font-sans leading-relaxed">
                      {wa.message}
                    </pre>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-green-500/10 rounded-xl border border-green-500/20">
              <p className="text-green-400 text-sm flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <span>
                  <strong>Tip:</strong> Copia el mensaje y pégalo en WhatsApp. Los asteriscos (*texto*) se convertirán en negritas automáticamente.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
