import formData from 'form-data'
import Mailgun from 'mailgun.js'

const mailgun = new Mailgun(formData)

// Configuración de Mailgun desde variables de ambiente
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY || ''
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || 'mail.apphive.io'
const FROM_EMAIL = process.env.MAILGUN_FROM_EMAIL || 'cabgo@mail.apphive.io'

const mg = mailgun.client({
  username: 'api',
  key: MAILGUN_API_KEY,
})

interface SendEmailParams {
  to: string
  subject: string
  html: string
  text?: string
  scheduledFor?: Date
}

export async function sendEmail({ to, subject, html, text, scheduledFor }: SendEmailParams) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const messageData: any = {
      from: `Cabgo <${FROM_EMAIL}>`,
      to: [to],
      subject,
      html,
      text: text || 'Email de la campaña Cabgo',
    }

    // Add scheduled delivery if provided
    if (scheduledFor) {
      messageData['o:deliverytime'] = scheduledFor.toUTCString()
    }

    const response = await mg.messages.create(MAILGUN_DOMAIN, messageData)

    console.log('[cabgoadmin] Email enviado exitosamente:', response)
    return { success: true, data: response }
  } catch (error) {
    console.error('[cabgoadmin] Error enviando email:', error)
    return { success: false, error }
  }
}

export { mg, MAILGUN_DOMAIN, FROM_EMAIL }
