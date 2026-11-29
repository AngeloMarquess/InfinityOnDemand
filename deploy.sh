#!/bin/bash
set -e

echo "🚀 Iniciando deploy unificado (Site Infinity + CRM)..."

# 1. Atualizar e Buildar o Site Infinity (Next.js)
echo "🌐 [1/3] Atualizando e compilando o Site Infinity..."
cd /var/www/infinityondemand
git fetch origin main
git reset --hard origin/main
git pull origin main
npm install
npm run build

# 2. Atualizar e Buildar o CRM Infinity (Vite React)
echo "📦 [2/3] Atualizando e compilando o CRM Infinity..."
CRM_DIR=""
if [ -d "/var/www/crm-repo" ]; then
  CRM_DIR="/var/www/crm-repo"
elif [ -d "/var/www/crm-infinity" ]; then
  CRM_DIR="/var/www/crm-infinity"
elif [ -d "/var/www/crm" ] && [ -d "/var/www/crm/.git" ]; then
  CRM_DIR="/var/www/crm"
fi

if [ -n "$CRM_DIR" ]; then
  echo "📂 Repositório do CRM encontrado em $CRM_DIR. Compilando..."
  cd "$CRM_DIR"
  # Garante uso do host com a chave correta crm_infinity ou origin padrao
  git config remote.origin.url git@github.com-crm:AngeloMarquess/CRM-InfinityonDemand.git || git config remote.origin.url git@github.com:AngeloMarquess/CRM-InfinityonDemand.git || true
  git fetch origin main
  git reset --hard origin/main
  git pull origin main
  npm install
  
  # Garante .env com as chaves públicas do Supabase para o Vite compilar
  cat << 'ENVEOF' > "$CRM_DIR/.env"
VITE_SUPABASE_PROJECT_ID="qarfhdbtaonjuuczwmwf"
VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_Iu0PXCzF2PQPBKw4YcPF9g_upQAZDWp"
VITE_SUPABASE_URL="https://qarfhdbtaonjuuczwmwf.supabase.co"
VITE_API_BASE_URL="https://infinityondemand.com.br"
ENVEOF

  npm run build
  
  # Sincroniza o dist do CRM para cobrir tanto /var/www/crm quanto /var/www/crm-infinity/dist (qualquer que seja o root do Caddy)
  echo "📂 Sincronizando build do CRM para as pastas web (/var/www/crm e /var/www/crm-infinity/dist)..."
  mkdir -p /var/www/crm
  rsync -av --delete "$CRM_DIR/dist/" /var/www/crm/
  mkdir -p /var/www/crm-infinity/dist
  rsync -av --delete "$CRM_DIR/dist/" /var/www/crm-infinity/dist/
else
  echo "⚠️ Pasta de repositório do CRM não encontrada (/var/www/crm-repo ou /var/www/crm-infinity). Tentando clonar..."
  git clone git@github.com-crm:AngeloMarquess/CRM-InfinityonDemand.git /var/www/crm-repo || git clone git@github.com:AngeloMarquess/CRM-InfinityonDemand.git /var/www/crm-repo
  if [ -d "/var/www/crm-repo" ]; then
    cd /var/www/crm-repo
    npm install
    npm run build
    mkdir -p /var/www/crm
    rsync -av --delete /var/www/crm-repo/dist/ /var/www/crm/
    mkdir -p /var/www/crm-infinity/dist
    rsync -av --delete /var/www/crm-repo/dist/ /var/www/crm-infinity/dist/
  fi
fi

# 3. Reiniciar serviços no PM2
echo "🔄 [3/3] Reiniciando serviços da Infinity no PM2..."
if command -v pm2 &> /dev/null; then
  if pm2 describe infinityondemand &> /dev/null; then
    pm2 reload infinityondemand
  fi

  if pm2 describe infinity-forms &> /dev/null; then
    pm2 reload infinity-forms
  fi
fi

echo "✅ Deploy unificado finalizado com sucesso!"
