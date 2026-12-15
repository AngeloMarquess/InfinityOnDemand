import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

interface TicketNotificationPayload {
  actionType?: 'opened' | 'replied';
  ticketNumber: string;
  subject: string;
  messageContent: string;
  clientName: string;
  clientEmail: string;
  system?: string;
  category?: string;
  priority?: string;
  portalUrl?: string;
}

function escapeHtml(str: string) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const body: TicketNotificationPayload = await request.json();

    if (!body.ticketNumber || !body.subject) {
      return NextResponse.json(
        { error: 'ticketNumber e subject são obrigatórios.' },
        { status: 400, headers: corsHeaders }
      );
    }

    const isOpened = body.actionType !== 'replied';
    const subject = isOpened
      ? `🎫 Novo Chamado [${body.ticketNumber}] — ${body.clientName || 'Cliente'} (${body.system || 'Help Desk'})`
      : `💬 Nova Resposta no Chamado [${body.ticketNumber}] — ${body.clientName || 'Cliente'}`;

    const adminUrl = body.portalUrl || 'https://crm.infinityondemand.com.br/area-cliente?tab=suporte';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
        <div style="background: linear-gradient(135deg, #10b981, #06b6d4); padding: 20px 24px; color: #020617;">
          <h2 style="margin: 0; font-size: 18px; font-weight: 800;">
            ${isOpened ? '🎫 Novo Chamado Aberto no Help Desk' : '💬 Nova Resposta de Cliente no Chamado'}
          </h2>
          <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600;">
            Protocolo: ${escapeHtml(body.ticketNumber)}
          </p>
        </div>

        <div style="padding: 24px; font-size: 14px; line-height: 1.6;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 130px;">Cliente:</td>
              <td style="padding: 6px 0; font-weight: 700; color: #ffffff;">${escapeHtml(body.clientName || 'Não informado')}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">E-mail:</td>
              <td style="padding: 6px 0; color: #38bdf8;">${escapeHtml(body.clientEmail || 'Não informado')}</td>
            </tr>
            ${
              body.system
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Sistema:</td><td style="padding: 6px 0; color: #e2e8f0;">${escapeHtml(body.system)}</td></tr>`
                : ''
            }
            ${
              body.category
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Categoria:</td><td style="padding: 6px 0; color: #e2e8f0;">${escapeHtml(body.category)}</td></tr>`
                : ''
            }
            ${
              body.priority
                ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Prioridade:</td><td style="padding: 6px 0; font-weight: 700; color: #fbbf24; text-transform: uppercase;">${escapeHtml(body.priority)}</td></tr>`
                : ''
            }
          </table>

          <div style="background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px;">
            <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Assunto</div>
            <div style="font-size: 15px; font-weight: 700; color: #ffffff; margin-bottom: 12px;">${escapeHtml(body.subject)}</div>
            <div style="font-size: 12px; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px;">Mensagem</div>
            <div style="white-space: pre-wrap; color: #e2e8f0; font-size: 13px;">${escapeHtml(body.messageContent || '')}</div>
          </div>

          <a href="${escapeHtml(adminUrl)}" style="display: inline-block; background: #10b981; color: #020617; font-weight: 800; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-size: 13px;">
            Abrir Mesa Help Desk no CRM →
          </a>
        </div>
      </div>
    `;

    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'notificacoes@infinityondemand.com.br';
    const adminRecipients = ['angelo.marques@infinityondemand.com.br'];

    if (process.env.ADMIN_NOTIFY_EMAIL && !adminRecipients.includes(process.env.ADMIN_NOTIFY_EMAIL)) {
      adminRecipients.push(process.env.ADMIN_NOTIFY_EMAIL);
    }

    let emailSent = false;
    let resendError: unknown = null;

    if (resendApiKey) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: `Infinity Help Desk <${fromEmail}>`,
            to: adminRecipients,
            reply_to: body.clientEmail || undefined,
            subject,
            html,
          }),
        });

        const resData = await response.json().catch(() => ({}));
        if (response.ok) {
          emailSent = true;
        } else {
          resendError = resData;
          try {
            const fallbackResponse = await fetch('https://api.resend.com/emails', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${resendApiKey}`,
              },
              body: JSON.stringify({
                from: 'Infinity Help Desk <onboarding@resend.dev>',
                to: adminRecipients,
                subject,
                html,
              }),
            });
            if (fallbackResponse.ok) {
              emailSent = true;
            }
          } catch {
            // ignora erro no fallback
          }
        }
      } catch (err: any) {
        resendError = err?.message || String(err);
      }
    }

    return NextResponse.json(
      { success: true, emailSent, resendError, recipient: adminRecipients },
      { status: 200, headers: corsHeaders }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Erro ao enviar notificação do chamado' },
      { status: 500, headers: corsHeaders }
    );
  }
}
