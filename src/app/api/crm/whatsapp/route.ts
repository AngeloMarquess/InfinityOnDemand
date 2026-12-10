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

function getEvolutionConfig() {
  const baseUrl = (process.env.EVOLUTION_API_URL || 'http://89.116.74.147:8080').replace(/\/+$/, '');
  const apiKey = process.env.EVOLUTION_API_KEY || '';
  return { baseUrl, apiKey };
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

function sanitizeInstanceName(raw: string | undefined | null, userId: string): string {
  const fallback = `infinity_whatsapp_${userId.slice(0, 8)}`;
  if (!raw) return fallback;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned || fallback;
}

// GET /api/crm/whatsapp?action=status&instance=...
export async function GET(request: Request) {
  const user = await authenticateUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401, headers: corsHeaders });
  }

  const { baseUrl, apiKey } = getEvolutionConfig();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'EVOLUTION_API_KEY não configurada no servidor.', status: 'disconnected' },
      { status: 500, headers: corsHeaders }
    );
  }

  const { searchParams } = new URL(request.url);
  const instanceName = sanitizeInstanceName(searchParams.get('instance'), user.id);

  try {
    const res = await fetch(`${baseUrl}/instance/connectionState/${encodeURIComponent(instanceName)}`, {
      headers: { apikey: apiKey },
      cache: 'no-store',
    });

    if (res.status === 404) {
      return NextResponse.json(
        { status: 'disconnected', state: 'not_found', instanceName },
        { headers: corsHeaders }
      );
    }

    const data = await res.json().catch(() => ({}));
    const rawState = data?.instance?.state || data?.state || 'close';
    const mappedStatus =
      rawState === 'open' ? 'connected' : rawState === 'connecting' ? 'connecting' : 'disconnected';

    return NextResponse.json(
      { status: mappedStatus, state: rawState, instanceName },
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Falha ao consultar Evolution API', details: err?.message, status: 'disconnected' },
      { status: 502, headers: corsHeaders }
    );
  }
}

// POST /api/crm/whatsapp — actions: connect, disconnect, send_text
export async function POST(request: Request) {
  const user = await authenticateUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401, headers: corsHeaders });
  }

  const { baseUrl, apiKey } = getEvolutionConfig();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'EVOLUTION_API_KEY não configurada no servidor (site-infinity).' },
      { status: 500, headers: corsHeaders }
    );
  }

  try {
    const body = await request.json();
    const { action } = body;
    const instanceName = sanitizeInstanceName(body.instanceName, user.id);

    // 1. Conectar / Gerar QR Code real na Evolution
    if (action === 'connect') {
      // Verifica se instância já existe e está conectada
      const stateRes = await fetch(`${baseUrl}/instance/connectionState/${encodeURIComponent(instanceName)}`, {
        headers: { apikey: apiKey },
        cache: 'no-store',
      }).catch(() => null);

      if (stateRes && stateRes.ok) {
        const stateData = await stateRes.json().catch(() => ({}));
        const rawState = stateData?.instance?.state || stateData?.state;
        if (rawState === 'open') {
          return NextResponse.json(
            { success: true, status: 'connected', instanceName },
            { headers: corsHeaders }
          );
        }
      }

      // Se não existe (404), cria a instância na Evolution
      if (!stateRes || stateRes.status === 404) {
        const createRes = await fetch(`${baseUrl}/instance/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: apiKey,
          },
          body: JSON.stringify({
            instanceName,
            qrcode: true,
            integration: 'WHATSAPP-BAILEYS',
          }),
        });

        const createData = await createRes.json().catch(() => ({}));
        if (!createRes.ok) {
          return NextResponse.json(
            {
              error: createData?.message || createData?.response?.message?.[0] || 'Erro ao criar instância na Evolution',
              details: createData,
            },
            { status: createRes.status, headers: corsHeaders }
          );
        }

        const directQr = createData?.qrcode?.base64 || createData?.base64;
        if (directQr) {
          return NextResponse.json(
            {
              success: true,
              status: 'connecting',
              qrCodeBase64: directQr.startsWith('data:') ? directQr : `data:image/png;base64,${directQr}`,
              pairingCode: createData?.qrcode?.pairingCode || createData?.pairingCode || null,
              instanceName,
            },
            { headers: corsHeaders }
          );
        }
      }

      // Busca o QR Code em /instance/connect/{instanceName}
      const connectRes = await fetch(`${baseUrl}/instance/connect/${encodeURIComponent(instanceName)}`, {
        headers: { apikey: apiKey },
        cache: 'no-store',
      });
      const connectData = await connectRes.json().catch(() => ({}));

      if (!connectRes.ok) {
        return NextResponse.json(
          { error: connectData?.message || 'Erro ao obter QR Code da Evolution', details: connectData },
          { status: connectRes.status, headers: corsHeaders }
        );
      }

      const base64 = connectData?.base64 || connectData?.qrcode?.base64;
      if (base64) {
        return NextResponse.json(
          {
            success: true,
            status: 'connecting',
            qrCodeBase64: base64.startsWith('data:') ? base64 : `data:image/png;base64,${base64}`,
            pairingCode: connectData?.pairingCode || null,
            instanceName,
          },
          { headers: corsHeaders }
        );
      }

      if (connectData?.instance?.state === 'open') {
        return NextResponse.json(
          { success: true, status: 'connected', instanceName },
          { headers: corsHeaders }
        );
      }

      return NextResponse.json(
        { error: 'Evolution não retornou QR Code. Tente novamente em alguns segundos.', details: connectData },
        { status: 502, headers: corsHeaders }
      );
    }

    // 2. Desconectar instância
    if (action === 'disconnect') {
      await fetch(`${baseUrl}/instance/logout/${encodeURIComponent(instanceName)}`, {
        method: 'DELETE',
        headers: { apikey: apiKey },
      }).catch(() => null);

      return NextResponse.json(
        { success: true, status: 'disconnected', instanceName },
        { headers: corsHeaders }
      );
    }

    // 3. Enviar mensagem de texto pelo WhatsApp conectado do cliente
    if (action === 'send_text') {
      const { phone, text } = body;
      const digits = String(phone || '').replace(/\D/g, '');
      if (!digits || !text) {
        return NextResponse.json(
          { error: 'Telefone e texto são obrigatórios.' },
          { status: 400, headers: corsHeaders }
        );
      }
      const number = digits.startsWith('55') ? digits : `55${digits}`;

      const sendRes = await fetch(`${baseUrl}/message/sendText/${encodeURIComponent(instanceName)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: apiKey,
        },
        body: JSON.stringify({
          number,
          text,
        }),
      });
      const sendData = await sendRes.json().catch(() => ({}));

      if (!sendRes.ok) {
        return NextResponse.json(
          { error: sendData?.message || 'Erro ao enviar mensagem via Evolution', details: sendData },
          { status: sendRes.status, headers: corsHeaders }
        );
      }

      return NextResponse.json({ success: true, data: sendData }, { headers: corsHeaders });
    }

    return NextResponse.json({ error: 'Ação inválida.' }, { status: 400, headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Erro ao processar requisição Evolution', details: err?.message },
      { status: 500, headers: corsHeaders }
    );
  }
}
