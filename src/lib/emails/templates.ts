/**
 * Infinity On Demand - Email Templates
 * Brand Colors:
 * - Background: #0B0F19
 * - Card/Container: #111622
 * - Green: #00DF81
 * - Blue: #00AAFF
 * - Text: #FFFFFF
 * - Text Secondary: #8F9CAE
 */

export function getWelcomeEmailHtml(userName: string): string {
  const name = userName || 'cliente';
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bem-vindo à Infinity On Demand! 🚀</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0B0F19;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #FFFFFF;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #111622;
      border: 1px solid #1F2A3F;
      border-radius: 16px;
      overflow: hidden;
      margin-top: 40px;
      margin-bottom: 40px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .header {
      padding: 40px 40px 20px 40px;
      text-align: center;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .content {
      padding: 40px;
    }
    .footer {
      background-color: #0D111A;
      padding: 30px 40px;
      text-align: center;
      border-top: 1px solid rgba(255,255,255,0.05);
      font-size: 12px;
      color: #5F6E80;
    }
    .logo-text-gradient {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin: 0;
      color: #00DF81;
    }
    .logo-sub {
      font-size: 11px;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: #8F9CAE;
      margin-top: 2px;
    }
    h1 {
      font-size: 26px;
      font-weight: 800;
      margin-top: 0;
      margin-bottom: 16px;
      color: #FFFFFF;
      letter-spacing: -0.5px;
    }
    p {
      font-size: 15px;
      line-height: 1.6;
      color: #8F9CAE;
      margin-top: 0;
      margin-bottom: 24px;
    }
    .highlight-box {
      background-color: rgba(0, 223, 129, 0.03);
      border: 1px dashed rgba(0, 223, 129, 0.2);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 30px;
    }
    .feature-item {
      margin-bottom: 16px;
    }
    .feature-item:last-child {
      margin-bottom: 0;
    }
    .feature-title {
      font-weight: 700;
      color: #00DF81;
      font-size: 15px;
      display: inline-block;
      margin-bottom: 4px;
    }
    .feature-desc {
      font-size: 14px;
      color: #8F9CAE;
      margin: 0;
      line-height: 1.5;
    }
    .btn-container {
      text-align: center;
      margin-top: 30px;
      margin-bottom: 30px;
    }
    .btn {
      background-color: #00DF81;
      background-image: linear-gradient(135deg, #00DF81 0%, #00AAFF 100%);
      color: #0B0F19 !important;
      font-weight: 700;
      text-decoration: none;
      padding: 16px 32px;
      border-radius: 12px;
      display: inline-block;
      font-size: 15px;
      box-shadow: 0 4px 15px rgba(0, 223, 129, 0.3);
      transition: all 0.3s ease;
    }
    .social-links {
      margin-top: 15px;
      margin-bottom: 15px;
    }
    .social-links a {
      color: #8F9CAE;
      text-decoration: none;
      margin: 0 10px;
      font-size: 14px;
    }
    .social-links a:hover {
      color: #00DF81;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo-text-gradient">Infinity</div>
      <div class="logo-sub">Ondemand</div>
    </div>
    
    <div class="content">
      <h1>Olá, ${name}! 👋</h1>
      
      <p>Seja muito bem-vindo à <strong>Infinity On Demand</strong>! Estamos extremamente felizes em ter você conosco.</p>
      
      <p>A partir de agora, você tem acesso ao nosso CRM completo, projetado especificamente para ajudar você a gerenciar seus clientes, fechar mais negócios e escalar sua produtividade.</p>
      
      <div class="highlight-box">
        <p style="margin-bottom: 16px; font-weight: 700; color: #FFFFFF;">O que você pode fazer agora no seu CRM:</p>
        
        <div class="feature-item">
          <span class="feature-title">📊 Pipeline Visual (Kanban)</span>
          <p class="feature-desc">Acompanhe suas negociações do primeiro contato ao fechamento de forma visual e intuitiva.</p>
        </div>
        
        <div class="feature-item">
          <span class="feature-title">✍️ Orçamentos e Propostas Rápidas</span>
          <p class="feature-desc">Gere propostas comerciais profissionais em segundos e envie para o WhatsApp do seu cliente.</p>
        </div>
        
        <div class="feature-item">
          <span class="feature-title">🗓️ Agenda & Tarefas Integradas</span>
          <p class="feature-desc">Nunca mais esqueça de fazer um follow-up ou de uma reunião importante.</p>
        </div>
        
        <div class="feature-item">
          <span class="feature-title">💰 Controle Financeiro</span>
          <p class="feature-desc">Saiba exatamente quanto faturou, seu MRR e controle contas a pagar e receber sem planilhas.</p>
        </div>
      </div>
      
      <p>Pronto para começar? Clique no botão abaixo para acessar sua conta agora mesmo:</p>
      
      <div class="btn-container">
        <a href="https://crm.infinityondemand.com.br" class="btn" target="_blank">Acessar Meu Painel CRM</a>
      </div>
      
      <p>Se tiver qualquer dúvida ou precisar de ajuda para configurar sua conta, basta responder a este e-mail. Nossa equipe de suporte está sempre à disposição.</p>
      
      <p>Sucesso nas vendas!<br><strong>Equipe Infinity On Demand</strong></p>
    </div>
    
    <div class="footer">
      <p style="font-size: 11px; margin-bottom: 10px; color: #5F6E80;">Este e-mail foi enviado por Infinity On Demand.<br>&copy; 2026 Infinity On Demand. Todos os direitos reservados.</p>
      <div class="social-links">
        <a href="https://infinityondemand.com.br" target="_blank">Nosso Site</a> | 
        <a href="https://crm.infinityondemand.com.br" target="_blank">Painel CRM</a>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function getConfirmationEmailHtml(): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirme seu Cadastro | Infinity On Demand</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0B0F19;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #FFFFFF;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 500px;
      margin: 0 auto;
      background-color: #111622;
      border: 1px solid #1F2A3F;
      border-radius: 16px;
      overflow: hidden;
      margin-top: 40px;
      margin-bottom: 40px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .header {
      padding: 40px 40px 20px 40px;
      text-align: center;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .content {
      padding: 40px;
      text-align: center;
    }
    .footer {
      background-color: #0D111A;
      padding: 24px 40px;
      text-align: center;
      border-top: 1px solid rgba(255,255,255,0.05);
      font-size: 11px;
      color: #5F6E80;
    }
    .logo-text-gradient {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin: 0;
      color: #00DF81;
    }
    .logo-sub {
      font-size: 11px;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: #8F9CAE;
      margin-top: 2px;
    }
    h1 {
      font-size: 22px;
      font-weight: 800;
      margin-top: 0;
      margin-bottom: 16px;
      color: #FFFFFF;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #8F9CAE;
      margin-top: 0;
      margin-bottom: 24px;
    }
    .btn-container {
      margin-top: 30px;
      margin-bottom: 30px;
    }
    .btn {
      background-color: #00DF81;
      background-image: linear-gradient(135deg, #00DF81 0%, #00AAFF 100%);
      color: #0B0F19 !important;
      font-weight: 700;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 10px;
      display: inline-block;
      font-size: 14px;
      box-shadow: 0 4px 15px rgba(0, 223, 129, 0.3);
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo-text-gradient">Infinity</div>
      <div class="logo-sub">Ondemand</div>
    </div>
    
    <div class="content">
      <h1>Confirme seu cadastro 🔐</h1>
      
      <p>Olá! Obrigado por criar uma conta na Infinity On Demand. Para ter acesso completo ao CRM e ativar sua conta, por favor confirme seu e-mail clicando no botão abaixo:</p>
      
      <div class="btn-container">
        <a href="https://crm.infinityondemand.com.br/confirm?token_hash={{ .TokenHash }}&type=signup" class="btn">Confirmar Meu E-mail</a>
      </div>
      
      <p style="font-size: 12px; margin-bottom: 0;">Se o botão acima não funcionar, você também pode copiar e colar este link no seu navegador:<br>
      <a href="https://crm.infinityondemand.com.br/confirm?token_hash={{ .TokenHash }}&type=signup" style="color: #00AAFF; text-decoration: none; word-break: break-all;">https://crm.infinityondemand.com.br/confirm?token_hash={{ .TokenHash }}&type=signup</a></p>
    </div>
    
    <div class="footer">
      Se você não solicitou este e-mail, pode ignorá-lo com segurança.<br>
      &copy; 2026 Infinity On Demand. Todos os direitos reservados.
    </div>
  </div>
</body>
</html>`;
}

export function getPasswordResetEmailHtml(name: string, email: string, newPassword: string): string {
  const clientName = name || 'Assinante';
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Seus Novos Dados de Acesso ao CRM Infinity On Demand 🔑</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0B0F19;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #FFFFFF;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #111622;
      border: 1px solid #1F2A3F;
      border-radius: 16px;
      overflow: hidden;
      margin-top: 40px;
      margin-bottom: 40px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .header {
      padding: 35px 40px 20px 40px;
      text-align: center;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .content {
      padding: 35px 40px;
    }
    .footer {
      background-color: #0D111A;
      padding: 25px 40px;
      text-align: center;
      border-top: 1px solid rgba(255,255,255,0.05);
      font-size: 12px;
      color: #5F6E80;
    }
    .logo-text-gradient {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      background: linear-gradient(135deg, #00DF81 0%, #00AAFF 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline-block;
    }
    .logo-sub {
      font-size: 11px;
      font-weight: 700;
      color: #8F9CAE;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin-top: -4px;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      margin-top: 0;
      margin-bottom: 16px;
      color: #FFFFFF;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #8F9CAE;
      margin-top: 0;
      margin-bottom: 20px;
    }
    .creds-box {
      background-color: #0B0F19;
      border: 1px solid rgba(0, 170, 255, 0.3);
      border-radius: 12px;
      padding: 20px;
      margin: 24px 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .cred-row {
      margin-bottom: 12px;
    }
    .cred-row:last-child {
      margin-bottom: 0;
    }
    .cred-label {
      color: #8F9CAE;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 2px;
    }
    .cred-value {
      color: #00DF81;
      font-weight: 700;
      font-size: 15px;
    }
    .btn-container {
      margin-top: 25px;
      margin-bottom: 25px;
      text-align: center;
    }
    .btn {
      background-color: #00DF81;
      background-image: linear-gradient(135deg, #00DF81 0%, #00AAFF 100%);
      color: #0B0F19 !important;
      font-weight: 800;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 10px;
      display: inline-block;
      font-size: 14px;
      box-shadow: 0 4px 15px rgba(0, 223, 129, 0.3);
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo-text-gradient">Infinity</div>
      <div class="logo-sub">OnDemand CRM</div>
    </div>
    
    <div class="content">
      <h1>Seus Novos Dados de Acesso 🔑</h1>
      
      <p>Olá <strong>${clientName}</strong>,</p>
      <p>Sua senha de acesso ao <strong>CRM Infinity OnDemand</strong> foi redefinida com sucesso pela administração da plataforma. Abaixo estão suas credenciais atualizadas:</p>
      
      <div class="creds-box">
        <div class="cred-row">
          <div class="cred-label">🌐 Endereço do Portal</div>
          <div style="color: #FFFFFF; font-weight: 600;">https://crm.infinityondemand.com.br</div>
        </div>
        <div class="cred-row">
          <div class="cred-label">📧 E-mail de Login</div>
          <div style="color: #FFFFFF; font-weight: 600;">${email}</div>
        </div>
        <div class="cred-row">
          <div class="cred-label">🔑 Nova Senha</div>
          <div class="cred-value">${newPassword}</div>
        </div>
      </div>
      
      <div class="btn-container">
        <a href="https://crm.infinityondemand.com.br" class="btn" target="_blank">Acessar Meu CRM Agora &rarr;</a>
      </div>
      
      <p style="font-size: 12px; margin-bottom: 0;">Recomendamos alterar sua senha após o login no menu Configurações &gt; Minha Conta.</p>
    </div>
    
    <div class="footer">
      Equipe Infinity On Demand &bull; Suporte: contato@infinityondemand.com.br<br>
      &copy; 2026 Infinity On Demand. Todos os direitos reservados.
    </div>
  </div>
</body>
</html>`;
}

export type BillingCycle =
  | '5_days_before'
  | 'due_today'
  | '2_days_after'
  | '7_days_after';

export interface BillingEmailParams {
  userName: string;
  planName: string;
  amount: number;
  dueDate?: string | null;
  checkoutUrl: string;
  cycle?: BillingCycle;
  customMessage?: string;
}

export function resolveBillingCycleFromDueDate(dueDate?: string | null): BillingCycle {
  if (!dueDate) return 'due_today';
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const d = new Date(dueDate);
  if (isNaN(d.getTime())) return 'due_today';
  const dueUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const diffDays = Math.round((dueUtc - todayUtc) / 86400000);

  if (diffDays >= 3) return '5_days_before';
  if (diffDays >= 0) return 'due_today';
  if (diffDays >= -4) return '2_days_after';
  return '7_days_after';
}

export function getBillingCycleEmail(params: BillingEmailParams): {
  cycle: BillingCycle;
  subject: string;
  html: string;
} {
  const cycle = params.cycle || resolveBillingCycleFromDueDate(params.dueDate);
  const name = params.userName || 'Assinante';
  const plan = params.planName || 'Infinity CRM';
  const rawAmount = Number(params.amount || 0);
  const normalizedAmount = rawAmount > 500 ? rawAmount / 100 : rawAmount;
  const formattedAmount = normalizedAmount.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedDue = params.dueDate
    ? new Date(params.dueDate).toLocaleDateString('pt-BR')
    : 'Em aberto';
  const payLink = params.checkoutUrl || 'https://crm.infinityondemand.com.br/configuracoes?tab=company&section=subscription';
  const logoUrl = 'https://infinityondemand.com.br/infinity-logo.png';

  const cycleContent: Record<
    BillingCycle,
    {
      badgeText: string;
      badgeBg: string;
      badgeColor: string;
      badgeBorder: string;
      accentColor: string;
      subject: string;
      headline: string;
      intro: string;
      urgencyNote: string;
      ctaLabel: string;
      ctaBg: string;
      ctaText: string;
      statusLabel: string;
    }
  > = {
    '5_days_before': {
      badgeText: 'LEMBRETE PREVENTIVO • VENCE EM 5 DIAS',
      badgeBg: 'rgba(0, 170, 255, 0.12)',
      badgeColor: '#38BDF8',
      badgeBorder: 'rgba(56, 189, 248, 0.35)',
      accentColor: '#00AAFF',
      subject: `Lembrete: sua assinatura ${plan} vence em 5 dias (${formattedDue})`,
      headline: 'Sua renovação está chegando 📅',
      intro: `Faltam <strong>5 dias</strong> para o vencimento da sua assinatura do <strong>Infinity CRM</strong>. Para garantir que seus funis, leads, propostas, automações e atendimentos continuem rodando sem nenhuma interrupção, você já pode antecipar sua renovação com 1 clique.`,
      urgencyNote:
        'A liberação via PIX ou Cartão de Crédito é instantânea e mantém todo o seu workspace ativo automaticamente.',
      ctaLabel: 'Renovar Assinatura Agora →',
      ctaBg: 'linear-gradient(135deg, #00DF81 0%, #00AAFF 100%)',
      ctaText: '#0B0F19',
      statusLabel: 'Vence em 5 dias',
    },
    due_today: {
      badgeText: 'VENCIMENTO HOJE • RENOVAÇÃO',
      badgeBg: 'rgba(245, 158, 11, 0.14)',
      badgeColor: '#FBBF24',
      badgeBorder: 'rgba(245, 158, 11, 0.4)',
      accentColor: '#F59E0B',
      subject: `Vence hoje: renove sua assinatura Infinity CRM (${plan})`,
      headline: 'Sua assinatura vence hoje ⏰',
      intro: `Hoje (<strong>${formattedDue}</strong>) é a data de vencimento da mensalidade do seu workspace no <strong>Infinity CRM</strong>. Regularize agora em menos de 1 minuto para manter sua operação comercial e seus acessos funcionando normalmente.`,
      urgencyNote:
        'Evite bloqueios temporários na sua equipe e mantenha seus links de propostas, formulários e portais de clientes 100% no ar.',
      ctaLabel: 'Sanar Pendência Hoje →',
      ctaBg: 'linear-gradient(135deg, #00DF81 0%, #10B981 100%)',
      ctaText: '#0B0F19',
      statusLabel: 'Vence hoje',
    },
    '2_days_after': {
      badgeText: 'AVISO DE PENDÊNCIA • 2 DIAS EM ATRASO',
      badgeBg: 'rgba(249, 115, 22, 0.15)',
      badgeColor: '#FB923C',
      badgeBorder: 'rgba(249, 115, 22, 0.45)',
      accentColor: '#F97316',
      subject: `Pendência em aberto (2 dias): regularize seu Infinity CRM`,
      headline: 'Identificamos uma pendência na sua assinatura ⚠️',
      intro: `Notamos que a renovação do seu plano <strong>${plan}</strong> venceu há <strong>2 dias</strong> (${formattedDue}) e ainda não foi compensada. Sabemos que a rotina é corrida, por isso preparamos o link direto abaixo para você regularizar rapidamente.`,
      urgencyNote:
        'Para evitar a restrição automática de acesso ao painel, aos disparos e aos portais dos seus clientes, regularize sua fatura o quanto antes.',
      ctaLabel: 'Sanar Pendência Agora →',
      ctaBg: 'linear-gradient(135deg, #F97316 0%, #EF4444 100%)',
      ctaText: '#FFFFFF',
      statusLabel: '2 dias em atraso',
    },
    '7_days_after': {
      badgeText: 'AVISO URGENTE • 7 DIAS EM ATRASO',
      badgeBg: 'rgba(239, 68, 68, 0.16)',
      badgeColor: '#F87171',
      badgeBorder: 'rgba(239, 68, 68, 0.5)',
      accentColor: '#EF4444',
      subject: `Aviso urgente (7 dias em atraso): regularize sua assinatura Infinity CRM`,
      headline: 'Último aviso antes da suspensão do acesso 🚨',
      intro: `Sua assinatura do <strong>Infinity CRM (${plan})</strong> encontra-se com <strong>7 dias de atraso</strong> desde ${formattedDue}. Seu workspace está sujeito à suspensão total de acesso, automações e integrações caso a pendência não seja regularizada hoje.`,
      urgencyNote:
        'Seus dados e histórico de clientes continuam preservados com segurança. Ao concluir o pagamento no botão abaixo, o acesso é reativado imediatamente.',
      ctaLabel: 'Regularizar e Reativar Agora →',
      ctaBg: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      ctaText: '#FFFFFF',
      statusLabel: '7 dias em atraso',
    },
  };

  const c = cycleContent[cycle];
  const bodyText = params.customMessage?.trim()
    ? `${c.intro}<br><br><span style="color:#E2E8F0;">${params.customMessage.trim()}</span>`
    : c.intro;

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#0B0F19;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0B0F19;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111622;border:1px solid #1F2A3F;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.45);">
          <!-- Header com Logo Oficial Infinity -->
          <tr>
            <td align="center" style="padding:32px 28px 22px;border-bottom:1px solid rgba(255,255,255,0.06);background:linear-gradient(180deg, rgba(0,223,129,0.06) 0%, rgba(17,22,34,0) 100%);">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 12px;">
                <tr>
                  <td align="center" style="width:64px;height:64px;background-color:#0d1826;border:1px solid #1e3547;border-radius:16px;padding:10px;">
                    <img src="${logoUrl}" alt="Infinity On Demand" width="44" height="44" style="display:block;border:0;outline:none;object-fit:contain;" />
                  </td>
                </tr>
              </table>
              <div style="font-size:15px;letter-spacing:2.5px;text-transform:uppercase;color:#00DF81;font-weight:800;margin-bottom:2px;">
                INFINITY
              </div>
              <div style="font-size:10px;letter-spacing:3.5px;text-transform:uppercase;color:#8F9CAE;font-weight:700;">
                ONDEMAND &bull; CRM
              </div>
            </td>
          </tr>

          <!-- Conteúdo -->
          <tr>
            <td style="padding:32px 28px;">
              <div style="margin-bottom:18px;">
                <span style="display:inline-block;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:0.6px;background:${c.badgeBg};color:${c.badgeColor};border:1px solid ${c.badgeBorder};">
                  ${c.badgeText}
                </span>
              </div>

              <h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">
                ${c.headline}
              </h1>

              <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#CBD5E1;">
                Olá, <strong style="color:#FFFFFF;">${name}</strong>!
              </p>

              <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:#94A3B8;">
                ${bodyText}
              </p>

              <!-- Resumo da Cobrança -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0D1320;border:1px solid #1E293B;border-left:4px solid ${c.accentColor};border-radius:12px;margin-bottom:24px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:13px;color:#94A3B8;padding-bottom:8px;">Plano contratado</td>
                        <td align="right" style="font-size:13px;color:#FFFFFF;font-weight:700;padding-bottom:8px;">${plan}</td>
                      </tr>
                      <tr>
                        <td style="font-size:13px;color:#94A3B8;padding-bottom:8px;">Data de vencimento</td>
                        <td align="right" style="font-size:13px;color:#FFFFFF;font-weight:700;padding-bottom:8px;">${formattedDue}</td>
                      </tr>
                      <tr>
                        <td style="font-size:13px;color:#94A3B8;padding-bottom:10px;">Situação</td>
                        <td align="right" style="font-size:12px;color:${c.badgeColor};font-weight:800;padding-bottom:10px;">${c.statusLabel}</td>
                      </tr>
                      <tr>
                        <td style="border-top:1px solid #1E293B;padding-top:12px;font-size:14px;color:#CBD5E1;font-weight:600;">Valor da mensalidade</td>
                        <td align="right" style="border-top:1px solid #1E293B;padding-top:12px;font-size:22px;color:#00DF81;font-weight:800;">R$ ${formattedAmount}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Botão CTA Principal -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:26px 0;">
                <tr>
                  <td align="center">
                    <a href="${payLink}" target="_blank" style="display:inline-block;background:${c.ctaBg};color:${c.ctaText};text-decoration:none;font-weight:800;font-size:15px;padding:15px 32px;border-radius:10px;box-shadow:0 6px 20px rgba(0,223,129,0.25);">
                      ${c.ctaLabel}
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 14px;font-size:13px;line-height:1.6;color:#94A3B8;">
                ${c.urgencyNote}
              </p>

              <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
                Caso já tenha efetuado o pagamento via PIX ou cartão, por favor desconsidere este aviso ou responda com o comprovante para nossa equipe atualizar na hora.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#0D111A;padding:22px 28px;border-top:1px solid rgba(255,255,255,0.05);font-size:12px;color:#5F6E80;line-height:1.5;">
              Equipe Infinity On Demand &bull; Suporte: contato@infinityondemand.com.br<br>
              &copy; 2026 Infinity On Demand LTDA. Todos os direitos reservados.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { cycle, subject: c.subject, html };
}
