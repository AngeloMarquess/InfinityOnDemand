import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key, X-Admin-Key',
};

export type InfinityServiceType = 'software' | 'site' | 'ecommerce' | 'trafego_pago';

export const INFINITY_SERVICE_PRESETS: Record<
  InfinityServiceType,
  {
    label: string;
    codigo_tributacao_nacional_iss: string;
    codigo_nbs: string;
    ibs_cbs_situacao_tributaria: string;
    ibs_cbs_classificacao_tributaria: string;
    codigo_indicador_operacao: string;
    discriminacao_padrao: string;
  }
> = {
  software: {
    label: 'Desenvolvimento de Software',
    codigo_tributacao_nacional_iss: '010101',
    codigo_nbs: '115022000',
    ibs_cbs_situacao_tributaria: '000',
    ibs_cbs_classificacao_tributaria: '000001',
    codigo_indicador_operacao: '100301',
    discriminacao_padrao: 'Prestação de serviços de análise e desenvolvimento de software sob medida.',
  },
  site: {
    label: 'Criação / Manutenção de Site',
    codigo_tributacao_nacional_iss: '010801',
    codigo_nbs: '115023000',
    ibs_cbs_situacao_tributaria: '000',
    ibs_cbs_classificacao_tributaria: '000001',
    codigo_indicador_operacao: '100301',
    discriminacao_padrao: 'Prestação de serviços de planejamento, criação e manutenção de página eletrônica (site).',
  },
  ecommerce: {
    label: 'Criação / Desenvolvimento de E-commerce',
    codigo_tributacao_nacional_iss: '010801',
    codigo_nbs: '115023000',
    ibs_cbs_situacao_tributaria: '000',
    ibs_cbs_classificacao_tributaria: '000001',
    codigo_indicador_operacao: '100301',
    discriminacao_padrao: 'Prestação de serviços de desenvolvimento, estruturação e implantação de loja virtual (e-commerce).',
  },
  trafego_pago: {
    label: 'Tráfego Pago / Gestão de Anúncios',
    codigo_tributacao_nacional_iss: '170601',
    codigo_nbs: '114061100',
    ibs_cbs_situacao_tributaria: '000',
    ibs_cbs_classificacao_tributaria: '000001',
    codigo_indicador_operacao: '100301',
    discriminacao_padrao: 'Prestação de serviços de gestão de campanhas publicitárias e tráfego pago digital.',
  },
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

async function authenticateRequest(request: Request): Promise<{ authorized: boolean; isMasterAdmin: boolean }> {
  const adminKeyHeader = request.headers.get('x-admin-key') || request.headers.get('X-Admin-Key') || '';
  const { searchParams } = new URL(request.url);
  const queryKey = searchParams.get('key') || '';
  const acceptedKeys = [
    process.env.ADMIN_API_SECRET,
    process.env.FLASH_API_SECRET,
    process.env.CRM_ADMIN_KEY || 'infinity2026',
  ].filter(Boolean);

  if (acceptedKeys.includes(adminKeyHeader) || acceptedKeys.includes(queryKey)) {
    return { authorized: true, isMasterAdmin: true };
  }

  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return { authorized: false, isMasterAdmin: false };

  if (acceptedKeys.includes(token)) {
    return { authorized: true, isMasterAdmin: true };
  }

  const supabase = getServiceSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) return { authorized: false, isMasterAdmin: false };

  const isMasterAdmin = (user.email || '').toLowerCase().trim() === 'angelo.marques@infinityondemand.com.br';
  return { authorized: true, isMasterAdmin };
}

function buildNationalPayload2027(rawPayload: Record<string, any>, serviceType?: InfinityServiceType) {
  const preset = serviceType ? INFINITY_SERVICE_PRESETS[serviceType] : undefined;
  const now = new Date();
  const brOffset = -3 * 60;
  const brDate = new Date(now.getTime() + (brOffset - now.getTimezoneOffset()) * 60000);
  const isoDate = brDate.toISOString().slice(0, 10);
  const isoDateTime = `${brDate.toISOString().slice(0, 19)}-03:00`;

  const prestador: Record<string, any> = {
    codigo_opcao_simples_nacional: 3, // 3 = Optante Simples Nacional (ME/EPP)
    regime_tributario_simples_nacional: 1, // 1 = Apuração unificada pelo Simples Nacional (DAS)
    ...(rawPayload.prestador || {}),
  };

  if (!String(prestador.inscricao_municipal || '').trim()) {
    delete prestador.inscricao_municipal;
  }

  const servicoIn = rawPayload.servico || {};
  const nbsRaw = servicoIn.codigo_nbs || preset?.codigo_nbs || '';
  const nbsDigits = String(nbsRaw).replace(/\D/g, '');

  const servico = {
    ...servicoIn,
    codigo_tributacao_nacional_iss:
      servicoIn.codigo_tributacao_nacional_iss || preset?.codigo_tributacao_nacional_iss,
    ...(nbsDigits ? { codigo_nbs: nbsDigits } : {}),
    codigo_indicador_operacao:
      servicoIn.codigo_indicador_operacao || preset?.codigo_indicador_operacao || '100301',
    ibs_cbs_situacao_tributaria:
      servicoIn.ibs_cbs_situacao_tributaria || preset?.ibs_cbs_situacao_tributaria || '000',
    ibs_cbs_classificacao_tributaria:
      servicoIn.ibs_cbs_classificacao_tributaria || preset?.ibs_cbs_classificacao_tributaria || '000001',
    discriminacao:
      servicoIn.discriminacao || preset?.discriminacao_padrao,
  };

  return {
    data_emissao: rawPayload.data_emissao || isoDateTime,
    data_competencia: rawPayload.data_competencia || isoDate,
    indicador_destinatario: rawPayload.indicador_destinatario ?? 0,
    ...rawPayload,
    prestador,
    servico,
  };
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
  const { authorized, isMasterAdmin } = await authenticateRequest(request);
  if (!authorized) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401, headers: corsHeaders });
  }

  try {
    const body = await request.json();
    const {
      action = 'emit',
      environment = 'homologation',
      token: customToken,
      ref,
      useNational = true,
      serviceType,
      dryRun = false,
      payload,
      justificativa,
    } = body;

    const { baseUrl, token } = resolveFocusConfig(environment, customToken, isMasterAdmin);
    if (!token && !dryRun) {
      return NextResponse.json(
        {
          error:
            'Token Focus NFe não configurado. Informe o token na Configuração Fiscal ou defina FOCUS_NFE_TOKEN_HOMOLOGACAO / FOCUS_NFE_TOKEN_PRODUCAO no servidor.',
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

      const finalPayload = useNational
        ? buildNationalPayload2027(payload, serviceType as InfinityServiceType | undefined)
        : payload;

      if (dryRun) {
        return NextResponse.json(
          { success: true, dryRun: true, endpoint: `${baseUrl}${endpointPrefix}?ref=${encodeURIComponent(ref)}`, payload: finalPayload },
          { headers: corsHeaders }
        );
      }

      const res = await fetch(`${baseUrl}${endpointPrefix}?ref=${encodeURIComponent(ref)}`, {
        method: 'POST',
        headers: focusAuthHeaders(token),
        body: JSON.stringify(finalPayload),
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
