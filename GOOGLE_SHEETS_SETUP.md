# 📊 Configuração Google Sheets para Cardápio

## Como configurar o Google Sheets como backend

### Passo 1: Criar a Planilha

1. Acesse [Google Sheets](https://sheets.google.com)
2. Crie uma nova planilha
3. Configure as colunas na primeira linha:

| Nome | Categoria | Preço | Tamanho | Descrição | Imagem |
|------|-----------|-------|---------|-----------|--------|
| IPA da Casa | cervejas | 26.9 | 473ml | Lúpulo cítrico... | assets/img/cerveja-ipa.jpg |

### Passo 2: Publicar a Planilha

1. Clique em **Arquivo** → **Compartilhar** → **Publicar na Web**
2. Selecione **Publicar**
3. Copie a URL gerada

### Passo 3: Converter para JSON

A URL do Google Sheets precisa ser convertida. Use este formato:

```
https://docs.google.com/spreadsheets/d/SEU_ID_AQUI/gviz/tq?tqx=out:json
```

### Passo 4: Usar no Painel Admin

1. Acesse `admin.html`
2. Vá na aba **Exportar/Importar**
3. Cole a URL no campo **URL da Planilha Publicada**
4. Clique em **Carregar do Google Sheets**

---

## 🔧 Alternativa: Google Apps Script

Para uma integração mais robusta, crie um script:

### Código do Script:

```javascript
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  const headers = data[0];
  const items = [];
  
  for (let i = 1; i < data.length; i++) {
    const item = {};
    headers.forEach((header, index) => {
      item[header.toLowerCase()] = data[i][index];
    });
    items.push(item);
  }
  
  return ContentService.createTextOutput(JSON.stringify(items))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Como usar:

1. No Google Sheets, vá em **Extensões** → **Apps Script**
2. Cole o código acima
3. Salve e publique como aplicativo web
4. Use a URL gerada no painel admin

---

## 📝 Formato dos Dados

### Campos obrigatórios:
- **Nome**: Nome do item
- **Categoria**: `cervejas`, `burgers` ou `drinks`
- **Preço**: Número (ex: 26.9)

### Campos opcionais:
- **Tamanho**: Texto (ex: "473ml")
- **Descrição**: Texto descritivo
- **Imagem**: URL ou caminho (ex: "assets/img/cerveja.jpg")

---

## ✅ Vantagens

- ✅ Interface familiar (planilha)
- ✅ Fácil de atualizar
- ✅ Múltiplos usuários podem editar
- ✅ Histórico de alterações
- ✅ Grátis
- ✅ Acesso de qualquer lugar

---

## 🚀 Próximos Passos

Após configurar, você pode:
1. Atualizar o cardápio diretamente na planilha
2. Os dados serão carregados automaticamente no site
3. Compartilhar acesso com sua equipe
