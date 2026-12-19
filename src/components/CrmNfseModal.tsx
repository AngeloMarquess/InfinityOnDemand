'use client';

import { useEffect, useState } from 'react';

export type InfinityServiceType = 'software' | 'site' | 'ecommerce' | 'trafego_pago';

interface ServicePresetInfo {
  label: string;
  lc116: string;
  nbs: string;
  cst: string;
  cClassTrib: string;
  cIndOp: string;
  discriminacao: string;
}

const SERVICE_PRESETS: Record<InfinityServiceType, ServicePresetInfo> = {
  software: {
    label: 'Desenvolvimento de Software',
    lc116: '010101',
    nbs: '115022000',
    cst: '000',
    cClassTrib: '000001',
    cIndOp: '100301',
    discriminacao: 'Prestação de serviços de análise e desenvolvimento de software sob medida.',
  },
  site: {
    label: 'Criação / Manutenção de Site',
    lc116: '010801',
    nbs: '115023000',
    cst: '000',
    cClassTrib: '000001',
    cIndOp: '100301',
    discriminacao: 'Prestação de serviços de planejamento, criação e manutenção de página eletrônica (site).',
  },
  ecommerce: {
    label: 'Criação / Desenvolvimento de E-commerce',
    lc116: '010801',
    nbs: '115023000',
    cst: '000',
    cClassTrib: '000001',
    cIndOp: '100301',
    discriminacao: 'Prestação de serviços de desenvolvimento, estruturação e implantação de loja virtual (e-commerce).',
  },
  trafego_pago: {
    label: 'Tráfego Pago / Gestão de Anúncios',
    lc116: '170601',
    nbs: '114061100',
    cst: '000',
    cClassTrib: '000001',
    cIndOp: '100301',
    discriminacao: 'Prestação de serviços de gestão de campanhas publicitárias e tráfego pago digital.',
  },
};

export interface FiscalConfig {
  environment: 'homologation' | 'production';
  token: string;
  cnpjPrestador: string;
  inscricaoMunicipal: string;
  codigoMunicipioEmissora: string;
  serieDps: number;
  proximoNumeroDps: number;
}

const DEFAULT_FISCAL_CONFIG: FiscalConfig = {
  environment: 'homologation',
  token: '',
  cnpjPrestador: '',
  inscricaoMunicipal: '',
  codigoMunicipioEmissora: '2611606', // Recife-PE padrão (editável)
  serieDps: 1,
  proximoNumeroDps: 1,
};

const STORAGE_KEY = 'infinity_nfse_config_2027';

export function loadFiscalConfig(): FiscalConfig {
  if (typeof window === 'undefined') return DEFAULT_FISCAL_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FISCAL_CONFIG;
    return { ...DEFAULT_FISCAL_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_FISCAL_CONFIG;
  }
}

export function saveFiscalConfig(cfg: FiscalConfig) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

interface CrmClientBasic {
  id: string;
  email: string;
  full_name: string;
  company?: string;
  plan_price: number;
}

interface CrmNfseModalProps {
  mode: 'emit' | 'config' | null;
  client: CrmClientBasic | null;
  adminKey: string;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '10px',
  border: '1px solid var(--bg-tertiary)',
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  fontSize: '13px',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  marginBottom: '4px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

export default function CrmNfseModal({ mode, client, adminKey, onClose }: CrmNfseModalProps) {
  const [config, setConfig] = useState<FiscalConfig>(DEFAULT_FISCAL_CONFIG);

  // Campos da Nota
  const [serviceType, setServiceType] = useState<InfinityServiceType>('software');
  const [valorServico, setValorServico] = useState<string>('0.00');
  const [tomadorDoc, setTomadorDoc] = useState('');
  const [tomadorNome, setTomadorNome] = useState('');
  const [tomadorEmail, setTomadorEmail] = useState('');
  const [lc116, setLc116] = useState(SERVICE_PRESETS.software.lc116);
  const [nbs, setNbs] = useState(SERVICE_PRESETS.software.nbs);
  const [cst, setCst] = useState(SERVICE_PRESETS.software.cst);
  const [cClassTrib, setCClassTrib] = useState(SERVICE_PRESETS.software.cClassTrib);
  const [cIndOp, setCIndOp] = useState(SERVICE_PRESETS.software.cIndOp);
  const [discriminacao, setDiscriminacao] = useState(SERVICE_PRESETS.software.discriminacao);

  const [submitting, setSubmitting] = useState(false);
  const [resultBox, setResultBox] = useState<{ ok: boolean; title: string; json: any; ref?: string } | null>(null);

  useEffect(() => {
    setConfig(loadFiscalConfig());
  }, [mode]);

  useEffect(() => {
    if (client && mode === 'emit') {
      setValorServico((client.plan_price || 0).toFixed(2));
      setTomadorNome(client.company || client.full_name || '');
      setTomadorEmail(client.email || '');
      setResultBox(null);
    }
  }, [client, mode]);

  if (!mode) return null;

  const applyServicePreset = (type: InfinityServiceType) => {
    setServiceType(type);
    const p = SERVICE_PRESETS[type];
    setLc116(p.lc116);
    setNbs(p.nbs);
    setCst(p.cst);
    setCClassTrib(p.cClassTrib);
    setCIndOp(p.cIndOp);
    setDiscriminacao(p.discriminacao);
  };

  const handleSaveConfig = () => {
    saveFiscalConfig(config);
    alert('Configuração fiscal salva no navegador!');
    onClose();
  };

  const handleEmit = async (dryRun: boolean) => {
    if (!config.cnpjPrestador.replace(/\D/g, '') && !dryRun) {
      alert('Configure o CNPJ do prestador em "⚙️ Config Fiscal" antes de emitir.');
      return;
    }

    const docDigits = tomadorDoc.replace(/\D/g, '');
    if (!docDigits && !dryRun) {
      alert('Informe o CPF ou CNPJ do tomador.');
      return;
    }

    const numericValue = parseFloat(valorServico.replace(',', '.')) || 0;
    if (numericValue <= 0) {
      alert('Informe um valor de serviço maior que zero.');
      return;
    }

    setSubmitting(true);
    setResultBox(null);

    const ref = `inf-${Date.now()}-${config.proximoNumeroDps}`;
    const payload = {
      serie_dps: Number(config.serieDps) || 1,
      numero_dps: Number(config.proximoNumeroDps) || 1,
      codigo_municipio_emissora: Number(config.codigoMunicipioEmissora) || 2611606,
      indicador_destinatario: 0,
      prestador: {
        cnpj: config.cnpjPrestador.replace(/\D/g, '') || '00000000000000',
        ...(config.inscricaoMunicipal.trim() ? { inscricao_municipal: config.inscricaoMunicipal.trim() } : {}),
        codigo_opcao_simples_nacional: 3,
        regime_tributario_simples_nacional: 1,
      },
      tomador: {
        cpf_cnpj: docDigits || '00000000000',
        razao_social: tomadorNome.trim() || 'Tomador',
        ...(tomadorEmail.trim() ? { email: tomadorEmail.trim() } : {}),
      },
      servico: {
        valores: {
          valor_servico: numericValue,
        },
        codigo_tributacao_nacional_iss: lc116.trim(),
        codigo_nbs: nbs.replace(/\D/g, ''),
        codigo_indicador_operacao: cIndOp.trim() || '100301',
        ibs_cbs_situacao_tributaria: cst.trim() || '000',
        ibs_cbs_classificacao_tributaria: cClassTrib.trim() || '000001',
        discriminacao: discriminacao.trim(),
      },
    };

    try {
      const res = await fetch('/api/crm/nfse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          action: 'emit',
          environment: config.environment,
          token: config.token || undefined,
          ref,
          useNational: true,
          serviceType,
          dryRun,
          payload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setResultBox({ ok: false, title: data.error || 'Erro ao emitir NFS-e', json: data, ref });
      } else {
        if (!dryRun) {
          const updated = { ...config, proximoNumeroDps: (Number(config.proximoNumeroDps) || 1) + 1 };
          setConfig(updated);
          saveFiscalConfig(updated);
        }
        setResultBox({
          ok: true,
          title: dryRun ? 'Prévia do JSON (DPS Nacional 2027 — Simples Nacional)' : `NFS-e enviada! Ref: ${ref}`,
          json: data,
          ref,
        });
      }
    } catch (err: any) {
      setResultBox({ ok: false, title: 'Falha de rede ao chamar /api/crm/nfse', json: { error: err?.message } });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!resultBox?.ref) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/crm/nfse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          action: 'status',
          environment: config.environment,
          token: config.token || undefined,
          ref: resultBox.ref,
          useNational: true,
        }),
      });
      const data = await res.json();
      setResultBox({
        ok: res.ok,
        title: `Status da NFS-e (${resultBox.ref})`,
        json: data,
        ref: resultBox.ref,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: mode === 'config' ? 560 : 760,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--bg-tertiary)',
          borderRadius: '20px',
          padding: '28px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 900 }}>
              {mode === 'config' ? '⚙️ Configuração Fiscal (Focus NFe 2027)' : '🧾 Emitir NFS-e Nacional (Reforma 2027)'}
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {mode === 'config'
                ? 'Dados do prestador (Simples Nacional) e credenciais da Focus NFe (/v2/nfsen)'
                : `Cliente: ${client?.full_name || ''} • Simples Nacional (DAS + campos IBS/CBS)`}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-tertiary)',
              border: 'none',
              color: 'var(--text-primary)',
              borderRadius: '10px',
              padding: '6px 12px',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        {mode === 'config' ? (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Ambiente</label>
                <select
                  value={config.environment}
                  onChange={e => setConfig({ ...config, environment: e.target.value as 'homologation' | 'production' })}
                  style={inputStyle}
                >
                  <option value="homologation">Homologação (Testes)</option>
                  <option value="production">Produção (Valendo)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Código IBGE Município Emissor</label>
                <input
                  value={config.codigoMunicipioEmissora}
                  onChange={e => setConfig({ ...config, codigoMunicipioEmissora: e.target.value })}
                  placeholder="Ex: 2611606"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>CNPJ da Infinity</label>
                <input
                  value={config.cnpjPrestador}
                  onChange={e => setConfig({ ...config, cnpjPrestador: e.target.value })}
                  placeholder="00.000.000/0001-00"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Inscrição Municipal (deixe vazio em Homologação se der erro de CNC)</label>
                <input
                  value={config.inscricaoMunicipal}
                  onChange={e => setConfig({ ...config, inscricaoMunicipal: e.target.value })}
                  placeholder="Produção: 9257640 | Homologação: deixe vazio"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Série DPS</label>
                <input
                  type="number"
                  value={config.serieDps}
                  onChange={e => setConfig({ ...config, serieDps: Number(e.target.value) })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Próximo Número DPS</label>
                <input
                  type="number"
                  value={config.proximoNumeroDps}
                  onChange={e => setConfig({ ...config, proximoNumeroDps: Number(e.target.value) })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Token Focus NFe (opcional se já configurado no servidor)</label>
              <input
                type="password"
                value={config.token}
                onChange={e => setConfig({ ...config, token: e.target.value })}
                placeholder="Deixe em branco para usar FOCUS_NFE_TOKEN_* do servidor"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button
                onClick={onClose}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: '1px solid var(--bg-tertiary)',
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveConfig}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #00df81, #00b0ff)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 800,
                }}
              >
                💾 Salvar Configuração
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '14px' }}>
            {/* Tipo de Serviço */}
            <div>
              <label style={labelStyle}>Serviço Prestado (Preenche LC 116 + NBS + IBS/CBS automaticamente)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
                {(Object.keys(SERVICE_PRESETS) as InfinityServiceType[]).map(key => {
                  const active = serviceType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyServicePreset(key)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontWeight: 700,
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: active ? '1px solid #00b0ff' : '1px solid var(--bg-tertiary)',
                        background: active ? 'rgba(0,176,255,0.16)' : 'var(--bg-primary)',
                        color: active ? '#00b0ff' : 'var(--text-primary)',
                      }}
                    >
                      {SERVICE_PRESETS[key].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tomador */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>CPF / CNPJ Tomador</label>
                <input
                  value={tomadorDoc}
                  onChange={e => setTomadorDoc(e.target.value)}
                  placeholder="Somente números ou formatado"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Razão Social / Nome Tomador</label>
                <input value={tomadorNome} onChange={e => setTomadorNome(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Valor do Serviço (R$)</label>
                <input value={valorServico} onChange={e => setValorServico(e.target.value)} style={inputStyle} />
              </div>
            </div>

            {/* Códigos Reforma 2027 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '8px',
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(124,58,237,0.08)',
                border: '1px solid rgba(124,58,237,0.25)',
              }}
            >
              <div>
                <label style={labelStyle}>LC 116</label>
                <input value={lc116} onChange={e => setLc116(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>NBS (9 díg.)</label>
                <input value={nbs} onChange={e => setNbs(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>CST IBS/CBS</label>
                <input value={cst} onChange={e => setCst(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>cClassTrib</label>
                <input value={cClassTrib} onChange={e => setCClassTrib(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>cIndOp</label>
                <input value={cIndOp} onChange={e => setCIndOp(e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Discriminação do Serviço na Nota</label>
              <textarea
                rows={3}
                value={discriminacao}
                onChange={e => setDiscriminacao(e.target.value)}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>

            {/* Ações */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Ambiente: <strong>{config.environment === 'production' ? 'PRODUÇÃO' : 'HOMOLOGAÇÃO'}</strong> • DPS{' '}
                {config.serieDps}/{config.proximoNumeroDps}
              </span>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleEmit(true)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid var(--bg-tertiary)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  🔍 Simular JSON
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleEmit(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #00df81, #00b0ff)',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 800,
                  }}
                >
                  {submitting ? 'Enviando...' : '🚀 Emitir NFS-e'}
                </button>
              </div>
            </div>

            {resultBox && (
              <div
                style={{
                  marginTop: '6px',
                  padding: '12px',
                  borderRadius: '12px',
                  background: resultBox.ok ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                  border: resultBox.ok ? '1px solid rgba(34,197,94,0.35)' : '1px solid rgba(239,68,68,0.35)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '12px', color: resultBox.ok ? '#22c55e' : '#ef4444' }}>
                    {resultBox.title}
                  </strong>
                  {resultBox.ref && (
                    <button
                      type="button"
                      onClick={handleCheckStatus}
                      disabled={submitting}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '8px',
                        border: '1px solid rgba(0,176,255,0.4)',
                        background: 'rgba(0,176,255,0.12)',
                        color: '#00b0ff',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      🔄 Consultar Status
                    </button>
                  )}
                </div>
                <pre
                  style={{
                    margin: 0,
                    fontSize: '11px',
                    maxHeight: '180px',
                    overflow: 'auto',
                    color: 'var(--text-primary)',
                  }}
                >
                  {JSON.stringify(resultBox.json, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
