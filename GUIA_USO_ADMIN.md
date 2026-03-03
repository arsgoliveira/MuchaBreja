# 🎯 Guia de Uso - Sistema de Cadastro Mucha Breja

## ✅ O que foi implementado:

### 1. **Suporte a Imagens no Cardápio** ✅
- O sistema agora suporta imagens nos itens do cardápio
- Adicione o campo `"image"` no JSON ou use o painel admin

### 2. **Painel Administrativo** ✅
- Arquivo: `admin.html`
- Interface visual para cadastrar itens e eventos
- Não requer conhecimento técnico

### 3. **Integração Google Sheets** ✅
- Carregar dados diretamente do Google Sheets
- Atualização fácil via planilha

---

## 🚀 Como Usar:

### **Opção 1: Painel Administrativo (Recomendado)**

1. Abra o arquivo `admin.html` no navegador
2. Use as abas para:
   - **Cardápio**: Adicionar/editar itens
   - **Eventos**: Adicionar/editar eventos
   - **Exportar/Importar**: Backup e integração

3. Preencha o formulário e clique em **Salvar**

**Nota:** O painel admin funciona localmente. Para salvar no servidor, você precisa:
- Fazer upload manual do JSON atualizado, OU
- Configurar um backend (PHP/Node.js)

### **Opção 2: Editar JSON Manualmente**

1. Abra `data/menu.json`
2. Adicione o campo `"image"` em cada item:

```json
{
  "category": "cervejas",
  "name": "IPA da Casa",
  "size": "473ml",
  "price": 26.9,
  "description": "Lúpulo cítrico...",
  "image": "assets/img/cerveja-ipa.jpg"  ← Adicione aqui
}
```

3. Faça upload das imagens na pasta `assets/img/`

### **Opção 3: Google Sheets**

1. Crie uma planilha no Google Sheets
2. Configure as colunas: Nome, Categoria, Preço, Tamanho, Descrição, Imagem
3. Publique a planilha
4. Use no painel admin (aba Exportar/Importar)

---

## 📸 Adicionar Imagens:

### **Método 1: Upload Local**
1. Coloque as imagens em `assets/img/`
2. Use o caminho: `assets/img/nome-da-imagem.jpg`

### **Método 2: URL Externa**
1. Use serviços como Imgur, Cloudinary, etc.
2. Cole a URL completa no campo imagem

### **Método 3: Google Drive**
1. Faça upload no Google Drive
2. Compartilhe como "Qualquer pessoa com o link"
3. Use o link direto da imagem

---

## 🔧 Próximos Passos (Opcional):

Para tornar o painel admin totalmente funcional (salvar automaticamente), você pode:

### **Opção A: Backend PHP Simples**
- Criar `admin-save.php` para salvar JSON
- Atualizar `admin.js` para fazer POST

### **Opção B: Backend Node.js**
- Criar API REST simples
- Usar Express.js ou similar

### **Opção C: Firebase**
- Usar Firestore como banco
- Integração fácil com JavaScript

---

## 📋 Estrutura dos Dados:

### **Cardápio (menu.json):**
```json
{
  "category": "cervejas|burgers|drinks",
  "name": "Nome do Item",
  "price": 26.9,
  "size": "473ml",  // opcional
  "description": "Descrição...",  // opcional
  "image": "assets/img/imagem.jpg"  // opcional
}
```

### **Eventos (events.json):**
```json
{
  "date": "2025-10-24",
  "title": "Título do Evento",
  "time": "21:00",  // opcional
  "type": "Show ao vivo",  // opcional
  "price": "R$ 25,00",  // opcional
  "description": "Descrição...",  // opcional
  "image": "futrock",  // opcional
  "link": "https://..."  // opcional
}
```

---

## ✅ Status das Funcionalidades:

- ✅ Suporte a imagens no cardápio
- ✅ Painel administrativo criado
- ✅ Exportar/Importar JSON
- ✅ Integração Google Sheets (preparada)
- ⚠️ Salvar automático (requer backend)

---

## 💡 Dica:

Por enquanto, use o painel admin para:
1. Visualizar todos os itens
2. Editar facilmente
3. Exportar JSON atualizado
4. Importar de outras fontes

Depois, faça upload manual do JSON exportado para o servidor.

---

**Pronto! Agora você tem 3 formas de gerenciar o cardápio! 🎉**
