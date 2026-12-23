import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { BillingCycle, getBillingCycleEmail } from '@/lib/emails/templates';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key, X-Admin-Key',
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

const ADMIN_EMAILS = [
  'angelo.marques@infinityondemand.com.br',
  'contato@infinityondemand.com.br',
];

async function isAuthorized(request: Request): Promise<boolean> {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  const adminKeyHeader = request.headers.get('x-admin-key') || '';
  const { searchParams } = new URL(request.url);
  const queryKey = searchParams.get('key') || '';

  const cronSecret = process.env.CRON_SECRET;
  const serverSecret =
    process.env.ADMIN_API_SECRET ||
    process.env.FLASH_API_SECRET ||
    '8Gcg3Wk1n07jemaf95IvqADuhOHLoty4UlFCdPVQYzixsNT2';

  if (cronSecret && token === cronSecret) return true;
  if (serverSecret && (queryKey === serverSecret || token === serverSecret || adminKeyHeader === serverSecret)) {
    return true;
  }

  if (!token) return false;
  const supabase = getServiceSupabase();
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user?.email) return false;
  const email = user.email.toLowerCase().trim();
  return ADMIN_EMAILS.includes(email) || user.user_metadata?.role === 'master_admin';
}

const EXEMPT_PLANS = new Set([
  'free',
  'parceria',
  'partner',
  'fundador',
  'founder',
  'membro_fundador',
  'admin',
]);

function mapDiffDaysToCycle(diffDays: number): BillingCycle | null {
  if (diffDays === 5) return '5_days_before';
  if (diffDays === 0) return 'due_today';
  if (diffDays === -2) return '2_days_after';
  if (diffDays === -7) return '7_days_after';
  return null;
}

async function runBillingCycles(request: Request) {
  const ok = await isAuthorized(request);
  if (!ok) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401, headers: corsHeaders });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return NextResponse.json(
      { error: 'RESEND_API_KEY não configurada no servidor.' },
      { status: 500, headers: corsHeaders }
    );
  }
  const resendFromEmail = process.env.RESEND_FROM_EMAIL || 'angelo.marques@infinityondemand.com.br';

  const supabase = getServiceSupabase();

  const [{ data: profiles, error: profError }, { data: plans }, { data: sentLogs }] = await Promise.all([
    supabase.from('crm_profiles').select('*'),
    supabase.from('crm_plans').select('*'),
    supabase
      .from('crm_subscription_history')
      .select('user_id, metadata, created_at')
      .eq('event_type', 'billing_email_sent')
      .order('created_at', { ascending: false })
      .limit(500),
  ]);

  if (profError) {
    return NextResponse.json({ error: profError.message }, { status: 500, headers: corsHeaders });
  }

  // Data atual no fuso de Brasília (UTC-3)
  const now = new Date();
  const brtNow = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const todayUtc = Date.UTC(brtNow.getUTCFullYear(), brtNow.getUTCMonth(), brtNow.getUTCDate());

  const sentSet = new Set<string>();
  for (const log of sentLogs || []) {
    const meta = (log as any)?.metadata || {};
    if (log.user_id && meta.cycle && meta.due_date) {
      sentSet.add(`${log.user_id}:${meta.cycle}:${meta.due_date}`);
    }
  }

  const results: Array<{ email: string; cycle: BillingCycle; status: 'sent' | 'skipped' | 'error'; detail?: string }> = [];

  for (const profile of profiles || []) {
    const planId = String(profile.plan_id || 'free').toLowerCase().trim();
    if (EXEMPT_PLANS.has(planId)) continue;
    if (profile.subscription_status === 'archived') continue;
    if (!profile.subscription_expires_at || !profile.email) continue;

    const expDate = new Date(profile.subscription_expires_at);
    if (isNaN(expDate.getTime())) continue;

    const dueUtc = Date.UTC(expDate.getUTCFullYear(), expDate.getUTCMonth(), expDate.getUTCDate());
    const diffDays = Math.round((dueUtc - todayUtc) / 86400000);
    const cycle = mapDiffDaysToCycle(diffDays);
    if (!cycle) continue;

    const dueDateKey = String(profile.subscription_expires_at).slice(0, 10);
    const dedupKey = `${profile.id}:${cycle}:${dueDateKey}`;
    if (sentSet.has(dedupKey)) {
      results.push({ email: profile.email, cycle, status: 'skipped', detail: 'Já enviado para este ciclo' });
      continue;
    }

    const plan = (plans || []).find((p: any) => p.id === profile.plan_id);
    const amount = plan?.price_monthly
      ? Number(plan.price_monthly) / 100
      : (planId === 'starter' ? 39.9 : planId === 'pro' ? 59.9 : planId === 'advanced' ? 99.9 : 0);
    const planName = plan?.name || (planId === 'pro' ? 'Intermediário' : planId === 'starter' ? 'Básico' : planId);
    const checkoutUrl = `https://checkout.pagar.me/c/infinity-crm-${planId}?client_id=${profile.id}&email=${encodeURIComponent(profile.email)}`;

    const rendered = getBillingCycleEmail({
      userName: profile.full_name || profile.email.split('@')[0] || 'Assinante',
      planName,
      amount,
      dueDate: profile.subscription_expires_at,
      checkoutUrl,
      cycle,
    });

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `Infinity On Demand <${resendFromEmail}>`,
          to: [profile.email],
          subject: rendered.subject,
          html: rendered.html,
        }),
      });

      if (resendRes.ok) {
        await supabase.from('crm_subscription_history').insert([{
          user_id: profile.id,
          event_type: 'billing_email_sent',
          amount,
          metadata: {
            cycle,
            due_date: dueDateKey,
            email: profile.email,
            automatic: true,
          },
        }]);
        sentSet.add(dedupKey);
        results.push({ email: profile.email, cycle, status: 'sent' });
      } else {
        const errData = await resendRes.json().catch(() => ({}));
        results.push({ email: profile.email, cycle, status: 'error', detail: errData?.message || 'Erro Resend' });
      }
    } catch (err: any) {
      results.push({ email: profile.email, cycle, status: 'error', detail: err?.message || 'Falha de rede' });
    }
  }

  return NextResponse.json(
    {
      success: true,
      checked: (profiles || []).length,
      sent: results.filter((r) => r.status === 'sent').length,
      skipped: results.filter((r) => r.status === 'skipped').length,
      errors: results.filter((r) => r.status === 'error').length,
      results,
    },
    { headers: corsHeaders }
  );
}

export async function GET(request: Request) {
  return runBillingCycles(request);
}

export async function POST(request: Request) {
  return runBillingCycles(request);
}
