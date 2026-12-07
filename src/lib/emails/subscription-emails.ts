export interface SubscriptionEmailParams {
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  planName: string;
  billingCycle: 'monthly' | 'annual';
  amountFormatted: string;
  expiresAtIso: string;
  paymentMethod: string;
  transactionId?: string;
}

async function sendViaResend(
  resendApiKey: string,
  fromEmail: string,
  to: string[],
  subject: string,
  html: string
): Promise<boolean> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `Infinity OnDemand <${fromEmail}>`,
        to,
        subject,
        html,
      }),
    });

    if (res.ok) return true;

    // Fallback para domínio padrão do Resend caso o domínio customizado não esteja verificado
    const fallback = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Infinity OnDemand <onboarding@resend.dev>',
        to,
        subject,
        html,
      }),
    });

    return fallback.ok;
  } catch (err) {
    console.error('[Subscription Email] Erro ao enviar via Resend:', err);
    return false;
  }
}

function buildClientWelcomeHtml(params: SubscriptionEmailParams): string {
  const cycleLabel = params.billingCycle === 'annual' ? 'Anual (365 dias)' : 'Mensal (30 dias)';
  const expiresFormatted = new Date(params.expiresAtIso).toLocaleDateString('pt-BR');
  const firstName = (params.clientName || 'Cliente').trim().split(' ')[0];

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bem-vindo ao CRM Infinity OnDemand!</title>
</head>
<body style="margin:0;padding:0;background-color:#0B0F19;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#FFFFFF;">
  <div style="max-width:600px;margin:40px auto;background-color:#111622;border:1px solid #1F2A3F;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.5);">
    <div style="padding:36px 40px 24px 40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.06);">
      <p style="font-size:22px;font-weight:800;letter-spacing:2px;text-transform:uppercase;margin:0;color:#00DF81;">INFINITY ONDEMAND</p>
      <p style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#8F9CAE;margin:4px 0 0 0;">CRM &amp; Automação Comercial</p>
    </div>
    <div style="padding:36px 40px;">
      <h1 style="font-size:24px;font-weight:800;margin:0 0 16px 0;color:#FFFFFF;">Bem-vindo(a), ${firstName}! 🚀</h1>
      <p style="font-size:15px;line-height:1.6;color:#C8D3E1;margin:0 0 20px 0;">
        Sua assinatura do <strong style="color:#FFFFFF;">CRM Infinity OnDemand</strong> foi confirmada e ativada com sucesso! Todos os recursos do seu plano já estão liberados para você escalar suas vendas.
      </p>

      <div style="background-color:#0B0F19;border:1px solid #1F2A3F;border-radius:12px;padding:20px;margin:24px 0;">
        <p style="font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:#00DF81;font-weight:700;margin:0 0 12px 0;">Detalhes da sua Assinatura</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#C8D3E1;">
          <tr>
            <td style="padding:6px 0;color:#8F9CAE;">Plano Ativado:</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#FFFFFF;">${params.planName}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#8F9CAE;">Ciclo:</td>
            <td style="padding:6px 0;text-align:right;font-weight:600;color:#FFFFFF;">${cycleLabel}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#8F9CAE;">Valor:</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#00DF81;">R$ ${params.amountFormatted.replace('.', ',')}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#8F9CAE;">Pagamento:</td>
            <td style="padding:6px 0;text-align:right;color:#FFFFFF;">${params.paymentMethod}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#8F9CAE;">Validade Atual:</td>
            <td style="padding:6px 0;text-align:right;color:#FFFFFF;">${expiresFormatted}</td>
          </tr>
        </table>
      </div>

      <div style="text-align:center;margin:32px 0 12px 0;">
        <a href="https://crm.infinityondemand.com.br" style="display:inline-block;background-color:#00DF81;color:#0B0F19;font-weight:800;font-size:15px;text-decoration:none;padding:14px 32px;border-radius:10px;">Acessar Meu CRM Agora</a>
      </div>
    </div>
    <div style="background-color:#0D111A;padding:24px 40px;text-align:center;border-top:1px solid rgba(255,255,255,0.05);font-size:12px;color:#5F6E80;">
      <p style="margin:0;">Precisa de ajuda? Responda este e-mail ou fale com nosso suporte em <a href="mailto:angelo.marques@infinityondemand.com.br" style="color:#00DF81;text-decoration:none;">angelo.marques@infinityondemand.com.br</a></p>
      <p style="margin:8px 0 0 0;">© ${new Date().getFullYear()} Infinity OnDemand. Todos os direitos reservados.</p>
    </div>
  </div>
</body>
</html>`;
}

function buildAdminNotificationHtml(params: SubscriptionEmailParams): string {
  const cycleLabel = params.billingCycle === 'annual' ? 'Anual (365 dias)' : 'Mensal (30 dias)';
  const expiresFormatted = new Date(params.expiresAtIso).toLocaleDateString('pt-BR');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Nova Assinatura Confirmada — CRM Infinity</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <div style="max-width:600px;margin:32px auto;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
    <div style="background-color:#0B0F19;padding:24px 32px;border-bottom:3px solid #00DF81;">
      <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:2px;color:#00DF81;text-transform:uppercase;">NOVA ASSINATURA CONFIRMADA 🎉</p>
      <h1 style="margin:6px 0 0 0;font-size:20px;font-weight:800;color:#ffffff;">R$ ${params.amountFormatted.replace('.', ',')} • Plano ${params.planName}</h1>
    </div>
    <div style="padding:28px 32px;">
      <p style="font-size:14px;color:#374151;margin:0 0 18px 0;">
        Um novo pagamento de assinatura do <strong>CRM Infinity OnDemand</strong> foi aprovado na Pagar.me e o acesso já foi liberado automaticamente:
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;">
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Cliente:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#111827;">${params.clientName}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">E-mail:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#111827;">${params.clientEmail}</td>
        </tr>
        ${params.clientPhone ? `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Telefone:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#111827;">${params.clientPhone}</td>
        </tr>` : ''}
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Plano / Ciclo:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#059669;">${params.planName} (${cycleLabel})</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Valor Pago:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;font-weight:800;color:#111827;">R$ ${params.amountFormatted.replace('.', ',')}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Forma de Pagamento:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#111827;">${params.paymentMethod}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Validade:</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#111827;">${expiresFormatted}</td>
        </tr>
        ${params.transactionId ? `<tr>
          <td style="padding:10px 14px;color:#6b7280;">ID Pagar.me:</td>
          <td style="padding:10px 14px;font-family:monospace;font-size:12px;color:#374151;">${params.transactionId}</td>
        </tr>` : ''}
      </table>
      <div style="margin-top:24px;text-align:center;">
        <a href="https://crm.infinityondemand.com.br/admin-saas" style="display:inline-block;background-color:#0B0F19;color:#00DF81;font-weight:700;font-size:13px;text-decoration:none;padding:12px 24px;border-radius:8px;">Abrir Painel Admin SaaS</a>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export async function sendSubscriptionActivatedEmails(params: SubscriptionEmailParams): Promise<{
  clientSent: boolean;
  adminSent: boolean;
}> {
  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.warn('[Subscription Email] RESEND_API_KEY não configurada no ambiente.');
    return { clientSent: false, adminSent: false };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'notificacoes@infinityondemand.com.br';
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || 'angelo.marques@infinityondemand.com.br';

  const promises: Promise<boolean>[] = [];

  if (params.clientEmail) {
    promises.push(
      sendViaResend(
        resendApiKey,
        fromEmail,
        [params.clientEmail],
        `🚀 Bem-vindo ao CRM Infinity! Seu plano ${params.planName} está ativo`,
        buildClientWelcomeHtml(params)
      )
    );
  } else {
    promises.push(Promise.resolve(false));
  }

  promises.push(
    sendViaResend(
      resendApiKey,
      fromEmail,
      ['angelo.marques@infinityondemand.com.br', ...(adminEmail !== 'angelo.marques@infinityondemand.com.br' ? [adminEmail] : [])],
      `💰 Nova Assinatura CRM Infinity: ${params.clientName} — Plano ${params.planName} (R$ ${params.amountFormatted.replace('.', ',')})`,
      buildAdminNotificationHtml(params)
    )
  );

  const [clientSent, adminSent] = await Promise.all(promises);
  console.log('[Subscription Email] Resultado envio:', { clientSent, adminSent, clientEmail: params.clientEmail });
  return { clientSent, adminSent };
}
