import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendSubscriptionActivatedEmails } from '@/lib/emails/subscription-emails';

function getServiceSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function POST(request: Request) {
  try {
    const event = await request.json();
    const eventType = event?.type;
    const data = event?.data;

    console.log(`[Pagar.me Webhook] Evento recebido: ${eventType}`);

    const supabase = getServiceSupabase();

    // 1. Pedido ou Fatura Paga (PIX, Boleto ou Renovação de Cartão)
    if (eventType === 'order.paid' || eventType === 'invoice.paid' || eventType === 'charge.paid') {
      const metadata = data?.metadata || data?.order?.metadata || data?.subscription?.metadata || {};
      const userId = metadata?.user_id;
      const planId = metadata?.plan_id || 'starter';
      const billingCycle = metadata?.billing_cycle;
      const amount = data?.amount || data?.order?.amount || 3990;

      if (userId) {
        // Se billing_cycle for annual ou se o valor for superior a 200 reais (20000 centavos), é anuidade (365 dias)
        const isAnnual = billingCycle === 'annual' || Number(amount) > 20000;
        const durationDays = isAnnual ? 365 : 30;
        const nextExpirationIso = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();

        // Buscar dados atuais do perfil antes de atualizar (evita e-mail duplicado se o checkout acabou de notificar)
        const { data: existingProfile } = await supabase
          .from('crm_profiles')
          .select('full_name, email, updated_at, subscription_status')
          .eq('id', userId)
          .single();

        const recentlyActivatedByCheckout =
          existingProfile?.subscription_status === 'active' &&
          existingProfile?.updated_at &&
          Date.now() - new Date(existingProfile.updated_at).getTime() < 60 * 1000;

        // Ativa ou renova pelo período correto
        await supabase
          .from('crm_profiles')
          .update({
            plan_id: planId === 'intermediario' ? 'pro' : planId === 'enterprise' ? 'advanced' : planId,
            subscription_status: 'active',
            subscription_expires_at: nextExpirationIso,
          })
          .eq('id', userId);

        // Registra histórico financeiro
        await supabase.from('crm_subscription_history').insert({
          user_id: userId,
          plan_id: planId,
          event_type: isAnnual ? 'annual_payment_received' : (eventType === 'invoice.paid' ? 'renewed' : 'payment_received'),
          amount: amount,
        });

        if (!recentlyActivatedByCheckout) {
          const planNameMap: Record<string, string> = {
            starter: 'Básico',
            basico: 'Básico',
            pro: 'Intermediário',
            intermediario: 'Intermediário',
            advanced: 'Avançado',
            avancado: 'Avançado',
            enterprise: 'Avançado',
          };
          const amountFormatted = (Number(amount) / 100).toFixed(2);
          const clientEmail = existingProfile?.email || data?.customer?.email || '';
          const clientName = existingProfile?.full_name || data?.customer?.name || clientEmail.split('@')[0] || 'Cliente Infinity CRM';
          const methodLabel = data?.payment_method === 'pix' ? 'PIX Instantâneo' : data?.payment_method === 'boleto' ? 'Boleto Bancário' : 'Cartão de Crédito';

          await sendSubscriptionActivatedEmails({
            clientName,
            clientEmail,
            planName: planNameMap[String(planId).toLowerCase()] || planId,
            billingCycle: isAnnual ? 'annual' : 'monthly',
            amountFormatted,
            expiresAtIso: nextExpirationIso,
            paymentMethod: methodLabel,
            transactionId: data?.id,
          }).catch((err) => console.error('[Pagar.me Webhook] Erro ao enviar e-mails:', err));
        }

        console.log(`[Pagar.me Webhook] Assinatura (${isAnnual ? 'ANUAL - 365d' : 'MENSAL - 30d'}) ativada/renovada para user_id: ${userId}`);
      }
    }

    // 2. Assinatura Cancelada
    if (eventType === 'subscription.canceled') {
      const userId = data?.metadata?.user_id;
      if (userId) {
        await supabase
          .from('crm_profiles')
          .update({
            subscription_status: 'canceled',
          })
          .eq('id', userId);

        await supabase.from('crm_subscription_history').insert({
          user_id: userId,
          plan_id: data?.metadata?.plan_id || 'starter',
          event_type: 'canceled',
          amount: 0,
        });
      }
    }

    // 3. Pagamento Falhou / Inadimplência
    if (eventType === 'invoice.payment_failed') {
      const userId = data?.metadata?.user_id;
      if (userId) {
        await supabase
          .from('crm_profiles')
          .update({
            subscription_status: 'past_due',
          })
          .eq('id', userId);
      }
    }

    return NextResponse.json({ received: true }, { headers: corsHeaders });
  } catch (err: any) {
    console.error('[Pagar.me Webhook Error]:', err);
    return NextResponse.json({ error: 'Webhook processing error', details: err?.message }, { status: 500, headers: corsHeaders });
  }
}
