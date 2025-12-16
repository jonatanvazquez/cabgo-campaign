import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/mailgun'

export async function POST(request: NextRequest) {
  try {
    const { to, subject, html, emailId } = await request.json()

    if (!to || !subject || !html) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    // Send email
    console.log(`[cabgoadmin] Sending test email "${emailId}" to ${to}`)

    const result = await sendEmail({
      to,
      subject: `[TEST CABGO] ${subject}`,
      html,
      text: `Este es un email de prueba de la campaña Cabgo. Email: ${emailId}`
    })

    if (result.success) {
      console.log(`[cabgoadmin] Email sent successfully to ${to}`)
      return NextResponse.json({ success: true, message: 'Email enviado correctamente' })
    } else {
      console.error('[cabgoadmin] Error sending email:', result.error)
      return NextResponse.json(
        { error: 'Error al enviar el email' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('[cabgoadmin] Error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
