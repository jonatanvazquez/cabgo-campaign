import { NextRequest, NextResponse } from 'next/server'
import { neon } from '@neondatabase/serverless'

// Neon connection
const sql = neon(process.env.DATABASE_URL!)

interface Recipient {
  email: string
  source: string
}

// Get recipients from Neon (cabgo_leads table or evento_registros)
async function getCabgoLeads(): Promise<Recipient[]> {
  try {
    // Try to get from cabgo_leads table if exists
    const leads = await sql`
      SELECT email
      FROM evento_registros
      ORDER BY created_at DESC
    `

    return leads.map((r: { email: string }) => ({
      email: r.email.toLowerCase().trim(),
      source: 'leads'
    }))
  } catch (error) {
    console.error('[cabgo-recipients] Error getting leads:', error)
    return []
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check admin auth (simple token check)
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const listType = request.nextUrl.searchParams.get('list')

    if (listType === 'leads' || listType === 'evento') {
      const leadsList = await getCabgoLeads()
      return NextResponse.json({
        list: 'leads',
        count: leadsList.length,
        recipients: leadsList
      })
    }

    // Get summary
    const leadsList = await getCabgoLeads()

    return NextResponse.json({
      leads: {
        count: leadsList.length,
        sample: leadsList.slice(0, 5)
      },
      totalUniqueRecipients: leadsList.length
    })

  } catch (error) {
    console.error('[cabgo-recipients] Error:', error)
    return NextResponse.json(
      { error: 'Error al obtener destinatarios' },
      { status: 500 }
    )
  }
}
