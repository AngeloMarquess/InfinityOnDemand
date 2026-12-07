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
  const priceBr = params.amountFormatted.replace('.', ',');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bem-vindo ao CRM Infinity OnDemand</title>
</head>
<body style="margin:0;padding:0;background-color:#050a12;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#050a12;background-image:radial-gradient(circle at 80% 15%, rgba(0,223,129,0.14) 0%, rgba(6,182,212,0.08) 35%, rgba(5,10,18,1) 70%);padding:40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Glass Card -->
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#09111d;border:1px solid #162638;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
          
          <!-- Top Accent Line -->
          <tr>
            <td style="height:3px;background:linear-gradient(90deg,#00df81 0%,#06b6d4 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header / Brand -->
          <tr>
            <td align="center" style="padding:36px 36px 20px 36px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="width:64px;height:64px;background-color:#0d1826;border:1px solid #1e3547;border-radius:16px;padding:10px;">
                    <img src="https://infinityondemand.com.br/infinity-logo.png" alt="Infinity OnDemand" width="44" height="44" style="display:block;border:0;outline:none;object-fit:contain;" />
                  </td>
                </tr>
              </table>

              <div style="margin-top:16px;">
                <span style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:rgba(0,223,129,0.08);border:1px solid rgba(45,212,191,0.28);color:#2dd4bf;font-size:11px;font-weight:700;letter-spacing:0.6px;">
                  Plataforma de Alta Performance
                </span>
              </div>

              <h1 style="margin:18px 0 6px 0;font-size:26px;font-weight:800;line-height:1.25;color:#ffffff;letter-spacing:-0.4px;">
                CRM Infinity On Demand &amp;<br />
                <span style="color:#2dd4bf;">Gestão Comercial Completa</span>
              </h1>

              <p style="margin:12px 0 0 0;font-size:14px;line-height:1.6;color:#94a3b8;max-width:460px;">
                Olá, <strong style="color:#ffffff;">${firstName}</strong>. Sua assinatura foi confirmada com sucesso. Centralize contatos, acompanhe negócios no funil kanban, emita propostas e controle seu fluxo financeiro com total clareza.
              </p>
            </td>
          </tr>

          <!-- 3 Feature Mini-Cards -->
          <tr>
            <td style="padding:8px 32px 20px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="32%" valign="top" style="background-color:#0d1724;border:1px solid #192a3c;border-radius:12px;padding:14px 12px;">
                    <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#ffffff;">Pipelines &amp; Vendas</p>
                    <p style="margin:0;font-size:11px;color:#64748b;">Kanban &amp; Negócios</p>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" valign="top" style="background-color:#0d1724;border:1px solid #192a3c;border-radius:12px;padding:14px 12px;">
                    <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#ffffff;">Fluxo Financeiro</p>
                    <p style="margin:0;font-size:11px;color:#64748b;">Contas &amp; Extratos</p>
                  </td>
                  <td width="2%">&nbsp;</td>
                  <td width="32%" valign="top" style="background-color:#0d1724;border:1px solid #192a3c;border-radius:12px;padding:14px 12px;">
                    <p style="margin:0 0 4px 0;font-size:12px;font-weight:700;color:#ffffff;">Nuvem Segura</p>
                    <p style="margin:0;font-size:11px;color:#64748b;">Dados Criptografados</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Subscription Receipt Box -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#060c15;border:1px solid #162638;border-radius:14px;">
                <tr>
                  <td style="padding:18px 22px 10px 22px;border-bottom:1px solid #122030;">
                    <span style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#2dd4bf;">
                      Resumo da Assinatura
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 22px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;">
                      <tr>
                        <td style="padding:7px 0;color:#94a3b8;">Plano Contratado</td>
                        <td align="right" style="padding:7px 0;font-weight:700;color:#ffffff;">${params.planName}</td>
                      </tr>
                      <tr>
                        <td style="padding:7px 0;color:#94a3b8;">Ciclo</td>
                        <td align="right" style="padding:7px 0;font-weight:600;color:#e2e8f0;">${cycleLabel}</td>
                      </tr>
                      <tr>
                        <td style="padding:7px 0;color:#94a3b8;">Valor</td>
                        <td align="right" style="padding:7px 0;font-weight:800;color:#00df81;font-size:15px;">R$ ${priceBr}</td>
                      </tr>
                      <tr>
                        <td style="padding:7px 0;color:#94a3b8;">Forma de Pagamento</td>
                        <td align="right" style="padding:7px 0;color:#e2e8f0;">${params.paymentMethod}</td>
                      </tr>
                      <tr>
                        <td style="padding:7px 0;color:#94a3b8;">Válido até</td>
                        <td align="right" style="padding:7px 0;color:#e2e8f0;">${expiresFormatted}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Primary & Secondary CTA Buttons -->
          <tr>
            <td align="center" style="padding:4px 32px 34px 32px;">
              <a href="https://crm.infinityondemand.com.br" style="display:block;width:100%;max-width:340px;background:linear-gradient(90deg,#00df81 0%,#06b6d4 100%);color:#041219;font-weight:800;font-size:13px;letter-spacing:0.8px;text-transform:uppercase;text-decoration:none;padding:15px 24px;border-radius:10px;box-sizing:border-box;">
                ENTRAR NO CRM &rarr;
              </a>

              <div style="margin-top:12px;">
                <a href="https://wa.me/5581997739263" style="display:inline-block;width:100%;max-width:340px;background-color:rgba(0,223,129,0.05);border:1px solid rgba(45,212,191,0.3);color:#2dd4bf;font-weight:700;font-size:11px;letter-spacing:0.8px;text-transform:uppercase;text-decoration:none;padding:12px 24px;border-radius:10px;box-sizing:border-box;">
                  ATENDIMENTO &amp; SUPORTE NO WHATSAPP
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#060b13;padding:22px 32px;border-top:1px solid #122030;font-size:11px;color:#64748b;line-height:1.6;">
              <p style="margin:0;">
                Infinity OnDemand &bull; Plataforma CRM &amp; Gestão Comercial
              </p>
              <p style="margin:4px 0 0 0;">
                Dúvidas? Fale conosco em <a href="mailto:angelo.marques@infinityondemand.com.br" style="color:#2dd4bf;text-decoration:none;">angelo.marques@infinityondemand.com.br</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAdminNotificationHtml(params: SubscriptionEmailParams): string {
  const cycleLabel = params.billingCycle === 'annual' ? 'Anual (365 dias)' : 'Mensal (30 dias)';
  const expiresFormatted = new Date(params.expiresAtIso).toLocaleDateString('pt-BR');
  const priceBr = params.amountFormatted.replace('.', ',');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nova Assinatura Confirmada — CRM Infinity</title>
</head>
<body style="margin:0;padding:0;background-color:#050a12;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#050a12;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#09111d;border:1px solid #162638;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.6);">
          <tr>
            <td style="height:3px;background:linear-gradient(90deg,#00df81 0%,#06b6d4 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #122030;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:rgba(0,223,129,0.12);border:1px solid rgba(0,223,129,0.3);color:#00df81;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;">
                      Venda Confirmada
                    </span>
                    <h1 style="margin:10px 0 4px 0;font-size:22px;font-weight:800;color:#ffffff;">
                      R$ ${priceBr} &bull; Plano ${params.planName}
                    </h1>
                    <p style="margin:0;font-size:13px;color:#94a3b8;">
                      Nova assinatura aprovada na Pagar.me e liberada no CRM Infinity.
                    </p>
                  </td>
                  <td align="right" valign="top">
                    <img src="https://infinityondemand.com.br/infinity-logo.png" alt="Infinity" width="40" height="40" style="display:block;border-radius:10px;" />
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#060c15;border:1px solid #162638;border-radius:12px;font-size:13px;">
                <tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">Cliente</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;font-weight:700;color:#ffffff;">${params.clientName}</td>
                </tr>
                <tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">E-mail</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;color:#2dd4bf;">${params.clientEmail}</td>
                </tr>
                ${params.clientPhone ? `<tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">Telefone</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;color:#e2e8f0;">${params.clientPhone}</td>
                </tr>` : ''}
                <tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">Plano / Ciclo</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;font-weight:700;color:#00df81;">${params.planName} (${cycleLabel})</td>
                </tr>
                <tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">Pagamento</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;color:#e2e8f0;">${params.paymentMethod}</td>
                </tr>
                <tr>
                  <td style="padding:11px 16px;border-bottom:1px solid #122030;color:#94a3b8;">Validade</td>
                  <td align="right" style="padding:11px 16px;border-bottom:1px solid #122030;color:#e2e8f0;">${expiresFormatted}</td>
                </tr>
                ${params.transactionId ? `<tr>
                  <td style="padding:11px 16px;color:#94a3b8;">ID Pagar.me</td>
                  <td align="right" style="padding:11px 16px;font-family:monospace;font-size:12px;color:#64748b;">${params.transactionId}</td>
                </tr>` : ''}
              </table>

              <div align="center" style="margin-top:24px;">
                <a href="https://crm.infinityondemand.com.br/admin-saas" style="display:inline-block;background:linear-gradient(90deg,#00df81 0%,#06b6d4 100%);color:#041219;font-weight:800;font-size:12px;letter-spacing:0.6px;text-transform:uppercase;text-decoration:none;padding:13px 28px;border-radius:10px;">
                  Abrir Painel Admin SaaS &rarr;
                </a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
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
        `Bem-vindo ao CRM Infinity OnDemand — Plano ${params.planName} Ativo`,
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
      `Nova Assinatura CRM Infinity: ${params.clientName} — Plano ${params.planName} (R$ ${params.amountFormatted.replace('.', ',')})`,
      buildAdminNotificationHtml(params)
    )
  );

  const [clientSent, adminSent] = await Promise.all(promises);
  console.log('[Subscription Email] Resultado envio:', { clientSent, adminSent, clientEmail: params.clientEmail });
  return { clientSent, adminSent };
}
