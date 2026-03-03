# 📘 Configuração Facebook - Mucha Breja

## 🎯 O que foi implementado:

✅ Busca automática de fotos dos eventos do Facebook  
✅ Atualização automática a cada 5 minutos  
✅ Ordenação por data (mais recentes primeiro)  
✅ Integração na galeria do site  
✅ Sistema de cache para performance  
✅ Fallback para imagens locais se API falhar  

---

## 🔧 Configuração Passo a Passo

### **Passo 1: Criar App no Facebook Developers**

1. Acesse: https://developers.facebook.com/
2. Clique em **Meus Apps** → **Criar App**
3. Escolha **Negócios** como tipo de app
4. Preencha nome e email de contato

### **Passo 2: Adicionar Produto Facebook**

1. No painel do app, clique em **Adicionar Produto**
2. Procure por **Facebook Login** e clique em **Configurar**
3. Adicione **URI de Redirecionamento OAuth Válido**: `https://seusite.com/facebook-callback`

### **Passo 3: Obter Access Token**

#### **Opção A: Token de Longa Duração (Recomendado)**

1. Vá em **Ferramentas** → **Graph API Explorer**
2. Selecione seu app
3. Selecione a página do Facebook (Mucha Breja Beer Store)
4. Gere token com permissões:
   - `pages_read_engagement`
   - `pages_read_user_content`
   - `pages_show_list`
5. Clique em **Gerar Token de Acesso**
6. Para token de longa duração:
   - Acesse: https://developers.facebook.com/tools/accesstoken/
   - Clique em **Renovar Token** e copie o token de longa duração

#### **Opção B: Token de Página**

1. Vá em **Ferramentas** → **Graph API Explorer**
2. Selecione sua página (não o app)
3. Gere token com permissões acima
4. Use este token diretamente

### **Passo 4: Obter Page ID**

1. Acesse sua página: https://www.facebook.com/muchabrejabeerstore
2. Vá em **Sobre** → **Informações da Página**
3. O **ID da Página** está no final da URL ou nas informações
4. Ou use: https://www.facebook.com/muchabrejabeerstore/about
5. O ID aparece na URL ou inspecione a página

**Alternativa:** Use o Graph API Explorer para encontrar o ID:
```
https://graph.facebook.com/v18.0/muchabrejabeerstore?access_token=SEU_TOKEN
```

### **Passo 5: Configurar no Site**

#### **Para PHP (Recomendado):**

Edite `api/facebook-proxy.php`:

```php
$ACCESS_TOKEN = 'SEU_TOKEN_AQUI';
$PAGE_ID = 'SEU_PAGE_ID_AQUI';
```

Ou configure variáveis de ambiente:

```bash
export FACEBOOK_ACCESS_TOKEN="seu_token"
export FACEBOOK_PAGE_ID="seu_page_id"
```

#### **Para JavaScript (Alternativa):**

Edite `assets/js/facebook-integration.js`:

```javascript
const FACEBOOK_CONFIG = {
  enabled: true,
  useProxy: true,
  proxyUrl: '/api/facebook-proxy.php',
  accessToken: 'SEU_TOKEN_AQUI', // Apenas se useProxy = false
  pageId: 'SEU_PAGE_ID_AQUI' // Apenas se useProxy = false
};
```

---

## 🚀 Como Funciona

### **Fluxo de Atualização:**

1. **Primeira carga:** Busca posts/fotos do Facebook via API
2. **Cache:** Salva em `data/cache/facebook-posts.json`
3. **Atualização:** A cada 5 minutos, verifica se há fotos novas
4. **Ordenação:** Sempre mostra as mais recentes primeiro
5. **Fallback:** Se API falhar, usa cache ou imagens locais

### **Onde aparece:**

- ✅ **Galeria:** Últimas 12 fotos dos eventos do Facebook
- ✅ **Clique na foto:** Abre o post no Facebook

---

## 📋 Estrutura dos Dados

### **Formato da Foto:**

```json
{
  "id": "123456789",
  "image_url": "https://...",
  "permalink": "https://facebook.com/...",
  "message": "Texto do post...",
  "created_time": "2025-01-15T10:30:00+0000",
  "timestamp": 1234567890
}
```

---

## 🔒 Segurança e Permissões

### **Permissões Necessárias:**

- `pages_read_engagement` - Ler engajamento da página
- `pages_read_user_content` - Ler conteúdo da página
- `pages_show_list` - Listar páginas

### **Recomendações:**

1. **Nunca exponha o token no frontend**
   - Use sempre o proxy PHP
   - Ou configure variáveis de ambiente

2. **Renove o token periodicamente**
   - Tokens de longa duração expiram em 60 dias
   - Configure alerta para renovação

3. **Limite de requisições**
   - Facebook limita a 200 requisições/hora
   - Cache de 5 minutos reduz drasticamente as requisições

---

## 🐛 Troubleshooting

### **Erro: "Invalid Access Token"**

- Verifique se o token está correto
- Confirme se o token não expirou
- Regenerar token se necessário
- Verifique se tem as permissões corretas

### **Erro: "Page ID not found"**

- Verifique o Page ID no Graph API Explorer
- Confirme que a página está vinculada ao app
- Use o nome da página ou ID numérico

### **Fotos não aparecem**

- Verifique permissões do app
- Confirme que a página tem posts com fotos
- Verifique logs de erro no console
- Teste a API diretamente no Graph API Explorer

### **Cache não atualiza**

- Limpe o cache manualmente: `data/cache/facebook-posts.json`
- Verifique permissões de escrita na pasta
- Verifique se o cache está sendo criado

---

## ⚙️ Configurações Avançadas

### **Alterar intervalo de atualização:**

Edite `api/facebook-proxy.php`:

```php
$CACHE_DURATION = 600; // 10 minutos
```

Ou em `assets/js/facebook-integration.js`:

```javascript
updateInterval: 600000 // 10 minutos em milissegundos
```

### **Aumentar número de fotos:**

Edite a URL da API em `api/facebook-proxy.php`:

```php
$url = "...&limit=30"; // Buscar 30 posts
```

### **Filtrar apenas posts de eventos:**

No JavaScript, adicione filtro por palavras-chave:

```javascript
photos.filter(photo => 
  photo.message && (
    photo.message.toLowerCase().includes('evento') ||
    photo.message.toLowerCase().includes('show') ||
    photo.message.toLowerCase().includes('live')
  )
)
```

---

## 🧪 Testar a API

### **Teste Manual:**

```bash
curl "https://graph.facebook.com/v18.0/SEU_PAGE_ID/posts?fields=id,message,attachments&access_token=SEU_TOKEN&limit=5"
```

### **Teste do Proxy:**

```bash
curl http://seusite.com/api/facebook-proxy.php
```

### **Graph API Explorer:**

1. Acesse: https://developers.facebook.com/tools/explorer/
2. Selecione seu app
3. Teste a query:
   ```
   /SEU_PAGE_ID/posts?fields=id,message,attachments{media{image{src}}}
   ```

---

## ✅ Checklist

- [ ] App criado no Facebook Developers
- [ ] Facebook Login adicionado como produto
- [ ] Permissões configuradas
- [ ] Access Token obtido (longa duração)
- [ ] Page ID anotado
- [ ] Token configurado no proxy PHP
- [ ] Pasta de cache criada com permissões
- [ ] Testado e funcionando
- [ ] Token configurado para renovação automática

---

## 📞 Suporte

**Documentação Oficial:**
- Facebook Graph API: https://developers.facebook.com/docs/graph-api
- Pages API: https://developers.facebook.com/docs/pages

**Ferramentas Úteis:**
- Graph API Explorer: https://developers.facebook.com/tools/explorer/
- Access Token Debugger: https://developers.facebook.com/tools/debug/accesstoken/
- Page Insights: https://www.facebook.com/insights/

---

## 💡 Dicas

1. **Posts com múltiplas fotos:** O sistema busca todas as fotos de posts com álbuns
2. **Performance:** Cache reduz requisições e melhora velocidade
3. **Fallback:** Se Facebook falhar, mostra imagens locais
4. **Atualização:** Fotos são atualizadas automaticamente a cada 5 minutos

---

**Pronto! Sua galeria está integrada com o Facebook! 🎉**
