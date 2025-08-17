# Servidor Proxy API

Servidor proxy otimizado para múltiplas aplicações, construído com Node.js e Express.

## Características

- Logging avançado com Winston
- Cache inteligente para otimização de desempenho
- Rate limiting para proteção contra abusos
- Compressão de resposta
- Métricas de performance
- Estrutura modular e organizada
- Tratamento robusto de erros
- Timeout configurado para chamadas externas

## Estrutura do Projeto

```
server/
├── logs/              # Logs da aplicação (criados automaticamente)
├── src/
│   ├── config/        # Configurações do sistema
│   ├── middleware/    # Middlewares personalizados
│   ├── routes/        # Rotas da API
│   ├── services/      # Serviços e lógica de negócios
│   └── utils/         # Utilitários
├── index.js           # Ponto de entrada da aplicação
├── package.json       # Dependências e scripts
└── .env               # Variáveis de ambiente
```

## Instalação

```bash
# Instalar dependências
npm install

# Criar arquivo .env (se não existir)
echo "PORT=3000\nNODE_ENV=development" > .env
```

## Execução

```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Iniciar servidor em produção
npm start
```

## Endpoints Principais

- **GET /health** - Verificação de saúde do servidor
- **GET /api/test** - Teste dos endpoints disponíveis
- **POST /api/login** - Autenticação de usuários
- **POST /api/register** - Registro de novos usuários
- **GET /api/user/profile** - Perfil do usuário autenticado
- **GET /api/metrics** - Métricas de performance do servidor

## Monitoramento e Logs

Os logs são armazenados em:

- `logs/application-YYYY-MM-DD.log` - Logs gerais da aplicação
- `logs/error-YYYY-MM-DD.log` - Logs específicos de erro

## Otimizações Implementadas

1. **Cache Inteligente**
   - Cache por rota com TTL configurável
   - Cache dinâmico por usuário para perfis
   
2. **Segurança**
   - Rate limiting para prevenir abusos
   - Headers de segurança com Helmet
   
3. **Performance**
   - Compressão de respostas
   - Timeouts configurados para APIs externas
   - Monitoramento de performance por rota

4. **Resiliência**
   - Tratamento detalhado de erros
   - Logs estruturados
   - Gerenciamento de falhas de APIs externas