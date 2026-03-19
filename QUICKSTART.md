# QUICK START GUIDE - GitHub Sync Mirror

## ⚡ Início Rápido (5 minutos)

### Passo 1: Preparar Tokens Do GitHub

1. Abra https://github.com/settings/tokens
2. Clique "Generate new token (classic)"
3. Marque as permissões: `repo` e `delete_repo`
4. Copie o token (não será mostrado novamente!)
5. **Repita para a segunda conta**

### Passo 2: Configurar Backend

```powershell
cd backend
npm install
```

Crie `.env`:
```
SOURCE_TOKEN=ghp_seu_token_origem_aqui
DEST_TOKEN=ghp_seu_token_destino_aqui
SOURCE_USERNAME=thiago-control
DEST_USERNAME=Thiagohalmeida
PORT=5000
SYNC_INTERVAL=360
```

### Passo 3: Iniciar Backend

```powershell
npm start
```

Você deve ver:
```
╔════════════════════════════════════════════════════════════╗
║      GitHub Sync Mirror - Backend Iniciado                 ║
╠════════════════════════════════════════════════════════════╣
║  🚀 Servidor rodando em: http://localhost:5000
```

### Passo 4: Configurar Frontend

Em outro terminal:
```powershell
cd frontend
npm install
npm run dev
```

Abra http://localhost:3000 no seu navegador

## 🎯 Usar a Aplicação

### Dashboard
- Veja o status de sincronização
- Progresso em tempo real
- Estatísticas por perfil

### Repositórios
- Filtre sincronizados vs pendentes
- Procure por nome
- Veja detalhes de cada repo

### Sincronizar
- Botão "Sincronizar Tudo" para fazer tudo de uma vez
- Ou insira nome específico para um repo

## ✅ Verificar se funciona

1. No Dashboard, verifique se mostra os repositórios
2. Na aba Repositórios, procure pela lista
3. Na aba Sincronizar, clique "Sincronizar Tudo"
4. Acompanhe o progresso

## 🆘 Problemas?

**Erro no backend:**
- Verifique se Git está instalado
- Confira os tokens no `.env`
- Confirme que as permissões estão corretas

**Erro no frontend:**
- Aguarde alguns segundos a página carregar
- Abra o console (F12) para ver erros
- Verifique se o backend está rodando

**Sincronização lenta:**
- Repos grandes levam mais tempo
- Não interrompa o processo
- Aguarde a conclusão

## 📚 Próximos Passos

1. Configure a sincronização automática (já vem ativa)
2. Deixe rodando em background
3. Seus repositórios ficarão sempre atualizados!

## 💡 Dicas

- A sincronização automática roda a cada 6 horas
- Você pode sincronizar manualmente a qualquer momento
- Repositórios privados permanecem privados
- A origem não é afetada

---

**Pronto! Agora seus projetos estão seguros! 🎉**
