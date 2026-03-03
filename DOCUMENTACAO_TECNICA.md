# 📚 Documentação Técnica - Site Mucha Breja

## 📁 Estrutura de Arquivos

```
MuchaBreja/
├── index.html                 # Página principal
├── admin.html                 # Painel administrativo
├── assets/
│   ├── css/
│   │   └── style.css         # Estilos principais
│   ├── js/
│   │   ├── main.js           # JavaScript principal
│   │   ├── admin.js          # JavaScript do painel admin
│   │   ├── instagram-integration.js
│   │   └── facebook-integration.js
│   └── img/                  # Imagens do site
├── data/
│   ├── menu.json             # Dados do cardápio
│   ├── events.json           # Dados dos eventos
│   └── cache/                # Cache de APIs
├── api/
│   ├── save-menu.php         # API salvar cardápio
│   ├── save-events.php       # API salvar eventos
│   ├── instagram-proxy.php   # Proxy Instagram
│   ├── facebook-proxy.php    # Proxy Facebook
│   └── .htaccess            # Configurações Apache
├── server.js                 # Servidor Node.js (alternativa)
├── package.json              # Dependências Node.js
└── Documentação/
    ├── PROPOSTA_COMERCIAL.md
    ├── DOCUMENTACAO_TECNICA.md
    ├── INSTALACAO_BACKEND.md
    ├── INSTAGRAM_SETUP_COMPLETO.md
    ├── FACEBOOK_SETUP.md
    └── GUIA_USO_ADMIN.md
```

---

## 🔧 Configurações Necessárias

### **1. Variáveis de Ambiente (Opcional)**

Crie arquivo `.env` ou configure no servidor:

```env
# Instagram
INSTAGRAM_ACCESS_TOKEN=seu_token_aqui
INSTAGRAM_USER_ID=seu_user_id_aqui

# Facebook
FACEBOOK_ACCESS_TOKEN=seu_token_aqui
FACEBOOK_PAGE_ID=seu_page_id_aqui

# WhatsApp
WHATSAPP_NUMBER=551332611291
WHATSAPP_MSG=Olá! Quero fazer um pedido...

# Goomer
GOOMER_URL=https://mucha-breja.goomer.app
```

### **2. Permissões de Arquivos**

```bash
# Pastas
chmod 755 api/
chmod 755 data/
chmod 755 data/cache/
chmod 755 assets/

# Arquivos
chmod 644 api/*.php
chmod 644 data/*.json
chmod 644 assets/css/*.css
chmod 644 assets/js/*.js
```

### **3. Configuração do Servidor**

#### **Apache (.htaccess)**
- Mod_rewrite habilitado
- PHP 7.4+ instalado
- Headers module habilitado

#### **Nginx**
```nginx
location /api/ {
    try_files $uri $uri/ /api/$1.php;
}
```

---

## 🔑 Chaves e Tokens Necessários

### **Instagram:**
1. Access Token (longa duração)
2. User ID da conta

**Como obter:** Ver `INSTAGRAM_SETUP_COMPLETO.md`

### **Facebook:**
1. Access Token (página)
2. Page ID

**Como obter:** Ver `FACEBOOK_SETUP.md`

### **Google Maps:**
- Embed gratuito (não requer chave)
- Para API avançada: chave do Google Cloud

### **WhatsApp:**
- Número do WhatsApp Business
- Link direto (não requer API)

---

## 📊 Banco de Dados

### **Estrutura Atual:**
- **Armazenamento:** Arquivos JSON
- **Localização:** `data/menu.json` e `data/events.json`
- **Backup:** `data/backups/`

### **Migração para Banco (Opcional):**
- MySQL/MariaDB
- PostgreSQL
- MongoDB

**Custo adicional:** R$ 1.500,00

---

## 🚀 Deploy e Hospedagem

### **Requisitos Mínimos:**
- PHP 7.4+ ou Node.js 14+
- 100MB de espaço
- SSL/HTTPS
- Suporte a .htaccess (Apache)

### **Recomendações:**
- Hospedagem compartilhada: R$ 30-50/mês
- VPS: R$ 80-150/mês
- Cloud: R$ 100-200/mês

### **Serviços Recomendados:**
- **Brasil:** Hostinger, Locaweb, KingHost
- **Internacional:** DigitalOcean, AWS, Vercel

---

## 🔄 Atualizações e Manutenção

### **Atualizações Automáticas:**
- ✅ Instagram: A cada 5 minutos
- ✅ Facebook: A cada 5 minutos
- ✅ Cache: Renovação automática

### **Backups:**
- ✅ Automático antes de salvar (API)
- ✅ Manual via painel admin
- ✅ Recomendado: Backup semanal

### **Monitoramento:**
- Logs de erro no console
- Cache de requisições
- Validação de dados

---

## 🐛 Troubleshooting

### **Problemas Comuns:**

#### **1. API não funciona:**
- Verificar token válido
- Verificar permissões
- Verificar CORS

#### **2. Imagens não carregam:**
- Verificar caminhos
- Verificar permissões
- Verificar formato (JPG, PNG)

#### **3. Carrinho não salva:**
- Verificar localStorage
- Verificar JavaScript habilitado
- Verificar console de erros

#### **4. Painel admin não salva:**
- Verificar backend configurado
- Verificar permissões de escrita
- Verificar logs de erro

---

## 📈 Métricas e Analytics

### **Google Analytics (Recomendado):**
```html
<!-- Adicionar antes de </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
```

### **Facebook Pixel (Opcional):**
- Rastreamento de conversões
- Remarketing
- Análise de público

---

## 🔒 Segurança

### **Implementado:**
- ✅ Validação de dados
- ✅ Sanitização de inputs
- ✅ Headers de segurança
- ✅ Proteção XSS
- ✅ CORS configurado

### **Recomendações:**
- ✅ HTTPS obrigatório
- ✅ Tokens em variáveis de ambiente
- ✅ Backup regular
- ✅ Atualizações de segurança

---

## 📱 Compatibilidade

### **Navegadores:**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+

### **Dispositivos:**
- ✅ Desktop (1920px+)
- ✅ Laptop (1366px+)
- ✅ Tablet (768px+)
- ✅ Mobile (320px+)

---

## ⚡ Performance

### **Otimizações:**
- ✅ Lazy loading de imagens
- ✅ Cache de dados
- ✅ Minificação (opcional)
- ✅ CDN para assets (opcional)

### **Métricas Esperadas:**
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: 90+

---

## 📞 Suporte Técnico

### **Documentação:**
- Todos os arquivos .md incluídos
- Comentários no código
- Exemplos de uso

### **Contato:**
- Email: [seu-email]
- WhatsApp: [seu-numero]
- Horário: Seg-Sex, 9h-18h

---

**Documentação completa e atualizada! 📚**
