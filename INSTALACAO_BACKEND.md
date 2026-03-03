# 🚀 Instalação do Backend - Mucha Breja

## 📋 Opções Disponíveis

### **Opção 1: PHP (Recomendado para hospedagens compartilhadas)**

A maioria das hospedagens suporta PHP. É a opção mais simples.

#### Requisitos:
- PHP 7.4 ou superior
- Permissão de escrita na pasta `data/`

#### Instalação:

1. **Upload dos arquivos:**
   ```
   api/
   ├── save-menu.php
   ├── save-events.php
   └── .htaccess
   ```

2. **Configurar permissões:**
   ```bash
   chmod 755 api/
   chmod 644 api/*.php
   chmod 755 data/
   chmod 644 data/*.json
   ```

3. **Criar pasta de backups:**
   ```bash
   mkdir -p data/backups
   chmod 755 data/backups
   ```

4. **Testar:**
   - Acesse: `https://seusite.com/api/save-menu.php`
   - Deve retornar erro 405 (método não permitido) - isso é normal
   - Se retornar 500, verifique as permissões

#### Segurança (Opcional):

Edite `api/save-menu.php` e `api/save-events.php` para adicionar autenticação:

```php
// Descomente estas linhas:
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if ($auth !== 'Bearer SEU_TOKEN_AQUI') {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}
```

No `admin.js`, adicione o token:
```javascript
headers: {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer SEU_TOKEN_AQUI'
}
```

---

### **Opção 2: Node.js (Para servidores dedicados/VPS)**

#### Requisitos:
- Node.js 14 ou superior
- npm

#### Instalação:

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente (opcional):**
   ```bash
   export PORT=3000
   export API_TOKEN=seu_token_secreto_aqui
   ```

3. **Iniciar servidor:**
   ```bash
   npm start
   ```

   Ou em modo desenvolvimento:
   ```bash
   npm run dev
   ```

4. **Usar PM2 para produção:**
   ```bash
   npm install -g pm2
   pm2 start server.js --name muchabreja-api
   pm2 save
   pm2 startup
   ```

#### Configurar Nginx (opcional):

```nginx
server {
    listen 80;
    server_name api.seusite.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🔧 Configuração do Admin.js

### Para PHP:
```javascript
const API_ENDPOINTS = {
  menu: '/api/save-menu.php',
  events: '/api/save-events.php'
};
```

### Para Node.js:
```javascript
const API_ENDPOINTS = {
  menu: '/api/save-menu',
  events: '/api/save-events'
};
```

### Desabilitar API (modo local):
```javascript
const USE_API = false;
```

---

## ✅ Testar a Instalação

### Teste Manual (PHP):

```bash
curl -X POST https://seusite.com/api/save-menu.php \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Teste","category":"cervejas","price":10}]}'
```

### Teste Manual (Node.js):

```bash
curl -X POST http://localhost:3000/api/save-menu \
  -H "Content-Type: application/json" \
  -d '{"items":[{"name":"Teste","category":"cervejas","price":10}]}'
```

### Resposta esperada:
```json
{
  "success": true,
  "message": "Cardápio salvo com sucesso",
  "items_count": 1
}
```

---

## 🔒 Segurança

### Recomendações:

1. **HTTPS:** Sempre use HTTPS em produção
2. **Autenticação:** Ative o token de autenticação
3. **Validação:** Os scripts já validam e sanitizam os dados
4. **Backups:** Backups automáticos são criados em `data/backups/`
5. **Permissões:** Configure permissões corretas nos arquivos

### Firewall (opcional):

Permitir apenas IPs específicos no `.htaccess`:

```apache
<RequireAll>
    Require ip 192.168.1.0/24
    Require ip 200.200.200.200
</RequireAll>
```

---

## 🐛 Troubleshooting

### Erro 500 (PHP):
- Verifique permissões da pasta `data/`
- Verifique logs de erro do PHP
- Confirme que PHP está habilitado

### Erro CORS:
- Verifique se os headers estão corretos
- Confirme que `Access-Control-Allow-Origin` está configurado

### Erro 405:
- Verifique se está usando POST
- Confirme que o `.htaccess` está correto

### Arquivo não salva:
- Verifique permissões de escrita
- Confirme que o caminho está correto
- Verifique logs de erro

---

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs de erro
2. Teste com curl/Postman
3. Confirme permissões de arquivos
4. Verifique configuração do servidor

---

## ✅ Checklist de Instalação

- [ ] Arquivos PHP/Node.js instalados
- [ ] Permissões configuradas
- [ ] Pasta de backups criada
- [ ] API testada e funcionando
- [ ] Autenticação configurada (opcional)
- [ ] HTTPS configurado
- [ ] Admin.js atualizado com endpoints corretos

---

**Pronto! Seu backend está configurado! 🎉**
