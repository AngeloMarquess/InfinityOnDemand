import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qarfhdbtaonjuuczwmwf.supabase.co';
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhcmZoZGJ0YW9uanV1Y3p3bXdmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzkxOTg0NiwiZXhwIjoyMDg5NDk1ODQ2fQ.YPwy-nhcAcvErpQBeGLUuAGG1IGjsxUbIMi3kiipDvk';
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

async function authenticateUser(request: Request) {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;

  const supabase = getServiceSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

function resolveFocusConfig(environment: string, customToken: string | undefined, isMasterAdmin: boolean) {
  const isProd = environment === 'production' || environment === 'producao';
  const baseUrl = isProd
    ? 'https://api.focusnfe.com.br'
    : 'https://homologacao.focusnfe.com.br';

  const envToken = isMasterAdmin
    ? (isProd
        ? process.env.FOCUS_NFE_TOKEN_PRODUCAO || ''
        : process.env.FOCUS_NFE_TOKEN_HOMOLOGACAO || '')
    : '';

  const token = (customToken || '').trim() || envToken;
  return { baseUrl, token, isProd };
}

function focusAuthHeaders(token: string) {
  const encoded = Buffer.from(`${token}:`).toString('base64');
  return {
    Authorization: `Basic ${encoded}`,
    'Content-Type': 'application/json',
  };
}

export async function POST(request: Request) {
  const user = await authenticateUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401, headers: corsHeaders });
  }

  try {
    const body = await request.json();
    const {
      action = 'emit',
      environment = 'homologation',
      token: customToken,
      ref,
      useNational = false,
      payload,
      justificativa,
    } = body;

    const isMasterAdmin = (user.email || '').toLowerCase().trim() === 'angelo.marques@infinityondemand.com.br';
    const { baseUrl, token } = resolveFocusConfig(environment, customToken, isMasterAdmin);
    if (!token) {
      return NextResponse.json(
        {
          error:
            'Token Focus NFe não configurado. Informe o token na aba Configuração Fiscal ou defina FOCUS_NFE_TOKEN_HOMOLOGACAO / FOCUS_NFE_TOKEN_PRODUCAO no servidor.',
        },
        { status: 400, headers: corsHeaders }
      );
    }

    const endpointPrefix = useNational ? '/v2/nfsen' : '/v2/nfse';

    if (action === 'emit') {
      if (!ref || !payload) {
        return NextResponse.json(
          { error: 'Referência (ref) e payload da NFS-e são obrigatórios.' },
          { status: 400, headers: corsHeaders }
        );
      }

      const res = await fetch(`${baseUrl}${endpointPrefix}?ref=${encodeURIComponent(ref)}`, {
        method: 'POST',
        headers: focusAuthHeaders(token),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return NextResponse.json(
          {
            error: data?.mensagem || data?.erros?.[0]?.mensagem || 'Erro ao emitir NFS-e na Focus NFe',
            details: data,
          },
          { status: res.status, headers: corsHeaders }
        );
      }

      return NextResponse.json(
        { success: true, ref, data },
        { headers: corsHeaders }
      );
    }

    if (action === 'status') {
      if (!ref) {
        return NextResponse.json({ error: 'Referência (ref) obrigatória.' }, { status: 400, headers: corsHeaders });
      }

      const res = await fetch(`${baseUrl}${endpointPrefix}/${encodeURIComponent(ref)}?completa=1`, {
        method: 'GET',
        headers: focusAuthHeaders(token),
        cache: 'no-store',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.mensagem || 'Erro ao consultar NFS-e na Focus NFe', details: data },
          { status: res.status, headers: corsHeaders }
        );
      }

      return NextResponse.json({ success: true, ref, data }, { headers: corsHeaders });
    }

    if (action === 'cancel') {
      if (!ref) {
        return NextResponse.json({ error: 'Referência (ref) obrigatória.' }, { status: 400, headers: corsHeaders });
      }

      const res = await fetch(`${baseUrl}${endpointPrefix}/${encodeURIComponent(ref)}`, {
        method: 'DELETE',
        headers: focusAuthHeaders(token),
        body: JSON.stringify({
          justificativa: justificativa || 'Cancelamento solicitado pelo emissor.',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.mensagem || 'Erro ao cancelar NFS-e na Focus NFe', details: data },
          { status: res.status, headers: corsHeaders }
        );
      }

      return NextResponse.json({ success: true, ref, data }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Ação inválida.' }, { status: 400, headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Falha interna ao comunicar com a Focus NFe', details: err?.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
