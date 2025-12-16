import { NextRequest, NextResponse } from 'next/server'
import formData from 'form-data'
import Mailgun from 'mailgun.js'
import { neon } from '@neondatabase/serverless'

const mailgun = new Mailgun(formData)

// Mailgun configuration
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY || ''
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || 'mail.apphive.io'
const FROM_EMAIL = process.env.MAILGUN_FROM_EMAIL || 'cabgo@mail.apphive.io'

const mg = mailgun.client({
  username: 'api',
  key: MAILGUN_API_KEY,
})

// Neon connection for tracking sent emails
const sql = neon(process.env.DATABASE_URL!)

// Create tracking table if not exists
async function initTrackingTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS cabgo_email_tracking (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      email_id VARCHAR(50) NOT NULL,
      list_type VARCHAR(50) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      scheduled_for TIMESTAMP WITH TIME ZONE,
      sent_at TIMESTAMP WITH TIME ZONE,
      mailgun_id VARCHAR(255),
      error_message TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(email, email_id)
    )
  `
}

interface SendEmailParams {
  to: string
  subject: string
  html: string
  scheduledFor?: Date
}

async function sendSingleEmail({ to, subject, html, scheduledFor }: SendEmailParams): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const messageData = {
      from: `Cabgo <${FROM_EMAIL}>`,
      to: [to],
      subject,
      html,
      ...(scheduledFor && { 'o:deliverytime': scheduledFor.toUTCString() })
    }

    const response = await mg.messages.create(MAILGUN_DOMAIN, messageData)

    return { success: true, id: response.id }
  } catch (error) {
    console.error(`[cabgo-bulk-send] Error sending to ${to}:`, error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// POST: Send a batch of emails
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      emails,
      subject,
      html,
      emailId,
      listType,
      scheduledFor,
      batchIndex = 0,
      totalBatches = 1
    } = body

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: 'No emails provided' }, { status: 400 })
    }

    if (!subject || !html || !emailId || !listType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Limit batch size to avoid timeout
    const BATCH_SIZE = 50
    if (emails.length > BATCH_SIZE) {
      return NextResponse.json({
        error: `Batch too large. Max ${BATCH_SIZE} emails per request.`
      }, { status: 400 })
    }

    await initTrackingTable()

    const scheduledDate = scheduledFor ? new Date(scheduledFor) : undefined
    const results: { email: string; success: boolean; scheduled: boolean; error?: string }[] = []
    let successCount = 0
    let errorCount = 0

    console.log(`[cabgo-bulk-send] Starting batch ${batchIndex + 1}/${totalBatches} - ${emails.length} emails, emailId: ${emailId}`)

    for (const email of emails) {
      const emailLower = email.toLowerCase().trim()

      // Check if already sent for this emailId
      const existing = await sql`
        SELECT id FROM cabgo_email_tracking
        WHERE email = ${emailLower} AND email_id = ${emailId} AND status IN ('sent', 'scheduled')
      `

      if (existing.length > 0) {
        results.push({ email: emailLower, success: true, scheduled: false, error: 'Already sent' })
        continue
      }

      // Send or schedule the email
      const result = await sendSingleEmail({
        to: emailLower,
        subject,
        html,
        scheduledFor: scheduledDate
      })

      if (result.success) {
        successCount++

        // Track in database
        await sql`
          INSERT INTO cabgo_email_tracking (email, email_id, list_type, status, scheduled_for, sent_at, mailgun_id)
          VALUES (
            ${emailLower},
            ${emailId},
            ${listType},
            ${scheduledDate ? 'scheduled' : 'sent'},
            ${scheduledDate?.toISOString() || null},
            ${scheduledDate ? null : new Date().toISOString()},
            ${result.id || null}
          )
          ON CONFLICT (email, email_id) DO UPDATE SET
            status = ${scheduledDate ? 'scheduled' : 'sent'},
            scheduled_for = ${scheduledDate?.toISOString() || null},
            sent_at = ${scheduledDate ? null : new Date().toISOString()},
            mailgun_id = ${result.id || null}
        `

        results.push({ email: emailLower, success: true, scheduled: !!scheduledDate })
      } else {
        errorCount++

        // Track error
        await sql`
          INSERT INTO cabgo_email_tracking (email, email_id, list_type, status, error_message)
          VALUES (${emailLower}, ${emailId}, ${listType}, 'error', ${result.error || 'Unknown error'})
          ON CONFLICT (email, email_id) DO UPDATE SET
            status = 'error',
            error_message = ${result.error || 'Unknown error'}
        `

        results.push({ email: emailLower, success: false, scheduled: false, error: result.error })
      }

      // Small delay between emails to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    console.log(`[cabgo-bulk-send] Batch ${batchIndex + 1}/${totalBatches} completed: ${successCount} success, ${errorCount} errors`)

    return NextResponse.json({
      success: true,
      batchIndex,
      totalBatches,
      processed: emails.length,
      successCount,
      errorCount,
      scheduled: !!scheduledDate,
      scheduledFor: scheduledDate?.toISOString(),
      results
    })

  } catch (error) {
    console.error('[cabgo-bulk-send] Error:', error)
    return NextResponse.json(
      { error: 'Error processing batch' },
      { status: 500 }
    )
  }
}

// GET: Get send progress/stats
export async function GET(request: NextRequest) {
  try {
    await initTrackingTable()

    const emailId = request.nextUrl.searchParams.get('emailId')
    const listType = request.nextUrl.searchParams.get('listType')

    // Get stats by email and list type
    let statsQuery
    if (emailId && listType) {
      statsQuery = await sql`
        SELECT
          email_id,
          list_type,
          status,
          COUNT(*) as count
        FROM cabgo_email_tracking
        WHERE email_id = ${emailId} AND list_type = ${listType}
        GROUP BY email_id, list_type, status
      `
    } else if (emailId) {
      statsQuery = await sql`
        SELECT
          email_id,
          list_type,
          status,
          COUNT(*) as count
        FROM cabgo_email_tracking
        WHERE email_id = ${emailId}
        GROUP BY email_id, list_type, status
      `
    } else {
      statsQuery = await sql`
        SELECT
          email_id,
          list_type,
          status,
          COUNT(*) as count
        FROM cabgo_email_tracking
        GROUP BY email_id, list_type, status
        ORDER BY email_id, list_type
      `
    }

    // Get recent activity
    const recentActivity = await sql`
      SELECT email, email_id, list_type, status, scheduled_for, sent_at, error_message
      FROM cabgo_email_tracking
      ORDER BY created_at DESC
      LIMIT 20
    `

    return NextResponse.json({
      stats: statsQuery,
      recentActivity
    })

  } catch (error) {
    console.error('[cabgo-bulk-send] Error getting stats:', error)
    return NextResponse.json(
      { error: 'Error getting stats' },
      { status: 500 }
    )
  }
}
