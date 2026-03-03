# 📸 Configuração Completa Instagram - Mucha Breja

## 🎯 O que foi implementado:

✅ Busca automática das últimas postagens do Instagram  
✅ Atualização automática a cada 5 minutos  
✅ Ordenação por data (mais recentes primeiro)  
✅ Integração no feed de eventos  
✅ Integração na galeria  
✅ Sistema de cache para performance  
✅ Fallback para dados do JSON se API falhar  

---

## 🔧 Configuração Passo a Passo

### **Passo 1: Criar App no Facebook Developers**

1. Acesse: https://developers.facebook.com/
2. Clique em **Meus Apps** → **Criar App**
3. Escolha **Negócios** como tipo de app
4. Preencha nome e email de contato

### **Passo 2: Adicionar Produto Instagram**

1. No painel do app, clique em **Adicionar Produto**
2. Procure por **Instagram** e clique em **Configurar**
3. Escolha **Instagram Basic Display** ou **Instagram Graph API**

### **Passo 3: Obter Access Token**

#### **Opção A: Instagram Basic Display (Mais Simples)**

1. Vá em **Instagram Basic Display** → **Criar Novo App**
2. Adicione **URI de Redirecionamento OAuth Válido**: `https://seusite.com/instagram-callback`
3. Adicione seu Instagram como **Usuário de Teste**
4. Gere o token de acesso

#### **Opção B: Instagram Graph API (Recomendado para Negócios)**

1. Vá em **Instagram Graph API** → **Configurações Básicas**
2. Adicione **Instagram Business Account** ou **Instagram Creator Account**
3. Gere **Token de Acesso de Longa Duração**
4. Anote o **User ID** da conta

### **Passo 4: Configurar no Site**

#### **Para PHP (Recomendado):**

Edite `api/instagram-proxy.php`:

```php
$ACCESS_TOKEN = 'SEU_TOKEN_AQUI';
$USER_ID = 'SEU_USER_ID_AQUI';
```

Ou configure variáveis de ambiente:

```bash
export INSTAGRAM_ACCESS_TOKEN="seu_token"
export INSTAGRAM_USER_ID="seu_user_id"
```

#### **Para JavaScript (Alternativa):**

Edite `assets/js/main.js`:

```javascript
const INSTAGRAM_CONFIG = {
  enabled: true,
  accessToken: 'SEU_TOKEN_AQUI',
  userId: 'SEU_USER_ID_AQUI',
  apiUrl: 'https://graph.instagram.com',
  proxyUrl: '/api/instagram-proxy.php' // Usar proxy PHP
};
```

---

## 🚀 Como Funciona

### **Fluxo de Atualização:**

1. **Primeira carga:** Busca posts do Instagram via API
2. **Cache:** Salva em `data/cache/instagram-posts.json`
3. **Atualização:** A cada 5 minutos, verifica se há posts novos
4. **Ordenação:** Sempre mostra os mais recentes primeiro
5. **Fallback:** Se API falhar, usa cache ou dados do JSON

### **Onde aparece:**

- ✅ **Feed de Eventos:** Posts do Instagram aparecem primeiro
- ✅ **Galeria:** Últimas fotos do Instagram
- ✅ **Banner de Promoção:** Posts sobre eventos

---

## 📋 Estrutura dos Dados

### **Formato do Post:**

```json
{
  "id": "123456789",
  "caption": "Texto da legenda...",
  "media_url": "https://...",
  "permalink": "https://instagram.com/p/...",
  "timestamp": "2025-01-15T10:30:00+0000",
  "media_type": "IMAGE"
}
```

---

## 🔒 Segurança

### **Recomendações:**

1. **Nunca exponha o token no frontend**
   - Use sempre o proxy PHP
   - Ou configure variáveis de ambiente

2. **Renove o token periodicamente**
   - Tokens de longa duração expiram em 60 dias
   - Configure alerta para renovação

3. **Limite de requisições**
   - Instagram limita a 200 requisições/hora
   - Cache de 5 minutos reduz drasticamente as requisições

---

## 🐛 Troubleshooting

### **Erro: "Invalid Access Token"**

- Verifique se o token está correto
- Confirme se o token não expirou
- Regenerar token se necessário

### **Erro: "User ID not found"**

- Verifique o User ID no Graph API Explorer
- Confirme que a conta está vinculada ao app

### **Posts não aparecem**

- Verifique permissões do app
- Confirme que a conta tem posts públicos
- Verifique logs de erro no console

### **Cache não atualiza**

- Limpe o cache manualmente: `data/cache/instagram-posts.json`
- Verifique permissões de escrita na pasta

---

## ⚙️ Configurações Avançadas

### **Alterar intervalo de atualização:**

Edite `api/instagram-proxy.php`:

```php
$CACHE_DURATION = 600; // 10 minutos
```

### **Aumentar número de posts:**

Edite a URL da API:

```php
$url = "...&limit=20"; // Buscar 20 posts
```

### **Filtrar apenas imagens:**

No JavaScript, adicione filtro:

```javascript
posts.filter(post => post.media_type === 'IMAGE')
```

---

## ✅ Checklist

- [ ] App criado no Facebook Developers
- [ ] Instagram adicionado como produto
- [ ] Access Token obtido
- [ ] User ID anotado
- [ ] Token configurado no proxy PHP
- [ ] Pasta de cache criada com permissões
- [ ] Testado e funcionando
- [ ] Token configurado para renovação automática

---

## 📞 Suporte

**Documentação Oficial:**
- Instagram Basic Display: https://developers.facebook.com/docs/instagram-basic-display-api
- Instagram Graph API: https://developers.facebook.com/docs/instagram-api

**Ferramentas Úteis:**
- Graph API Explorer: https://developers.facebook.com/tools/explorer/
- Access Token Debugger: https://developers.facebook.com/tools/debug/accesstoken/

---

**Pronto! Seu Instagram está integrado e atualizando automaticamente! 🎉**
