import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qarfhdbtaonjuuczwmwf.supabase.co';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhcmZoZGJ0YW9uanV1Y3p3bXdmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzkxOTg0NiwiZXhwIjoyMDg5NDk1ODQ2fQ.YPwy-nhcAcvErpQBeGLUuAGG1IGjsxUbIMi3kiipDvk';
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

// GET: Obter briefing público para o cliente responder
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID do briefing não fornecido' }, { status: 400, headers: corsHeaders });
    }

    const supabase = getServiceSupabase();

    // 1. Busca o briefing
    const { data: briefing, error: briefingError } = await supabase
      .from('crm_briefings')
      .select('*')
      .eq('id', id)
      .single();

    if (briefingError || !briefing) {
      return NextResponse.json({ error: 'Briefing não encontrado' }, { status: 404, headers: corsHeaders });
    }

    // 2. Busca informações do cliente (se houver contact_id)
    let contactInfo: { name: string; email?: string | null; phone?: string | null; company?: string | null } | null = null;
    if (briefing.contact_id) {
      const { data: contact } = await supabase
        .from('crm_contacts')
        .select('name, email, phone, company')
        .eq('id', briefing.contact_id)
        .single();
      if (contact) {
        contactInfo = contact;
      }
    }

    // 3. Busca informações da agência / prestador (empresa do user_id)
    let agencyInfo: { name?: string; logo_url?: string } = { name: 'Infinity On Demand' };
    if (briefing.user_id) {
      const { data: profile } = await supabase
        .from('crm_profiles')
        .select('company_name, brand_name, brand_logo_url, full_name')
        .eq('id', briefing.user_id)
        .single();
      if (profile) {
        agencyInfo = {
          name: profile.company_name || profile.brand_name || profile.full_name || 'Infinity On Demand',
          logo_url: profile.brand_logo_url || undefined,
        };
      }
    }

    return NextResponse.json({
      briefing: {
        id: briefing.id,
        title: briefing.title,
        status: briefing.status,
        data: briefing.data,
        created_at: briefing.created_at,
        updated_at: briefing.updated_at,
      },
      client: contactInfo,
      agency: agencyInfo,
    }, { headers: corsHeaders });
  } catch (err: any) {
    console.error('Erro ao buscar briefing público:', err);
    return NextResponse.json({ error: err.message || 'Erro interno' }, { status: 500, headers: corsHeaders });
  }
}

// POST: Cliente envia as respostas do briefing
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, responses } = body;

    if (!id || !responses) {
      return NextResponse.json({ error: 'ID e respostas são obrigatórios' }, { status: 400, headers: corsHeaders });
    }

    const supabase = getServiceSupabase();

    // 1. Busca o briefing atual
    const { data: existing, error: fetchError } = await supabase
      .from('crm_briefings')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return NextResponse.json({ error: 'Briefing não encontrado' }, { status: 404, headers: corsHeaders });
    }

    const existingData = typeof existing.data === 'object' && existing.data !== null ? existing.data : {};
    
    // 2. Atualiza dados com as respostas e status concluído
    const updatedData = {
      ...existingData,
      responses,
      responded_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabase
      .from('crm_briefings')
      .update({
        data: updatedData,
        status: 'concluido',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      console.error('Erro ao salvar respostas do briefing:', updateError);
      return NextResponse.json({ error: 'Erro ao salvar respostas no banco de dados' }, { status: 500, headers: corsHeaders });
    }

    return NextResponse.json({
      success: true,
      message: 'Briefing respondido com sucesso!',
      responded_at: updatedData.responded_at,
    }, { headers: corsHeaders });
  } catch (err: any) {
    console.error('Erro ao processar envio do briefing:', err);
    return NextResponse.json({ error: err.message || 'Erro interno' }, { status: 500, headers: corsHeaders });
  }
}
