<template>
  <div class="copy-trading-dashboard">
    <div class="dashboard-header">
      <div class="header-content">
        <div class="brand-section">
          <img src="@/assets/logo.png" alt="Logo" class="brand-logo" />
          <div class="brand-info">
            <h1 class="brand-title">Copy Trading Pro</h1>
            <p class="brand-subtitle">Copie os melhores traders automaticamente</p>
          </div>
        </div>

        <div class="header-actions">
          <div class="balance-card">
            <div class="balance-content" @click="toggleBalanceMenu">
              <div class="balance-info">
                <span class="balance-label">Saldo Disponível</span>
                <span class="balance-value">{{ formatCurrency(balance) }}</span>
              </div>
              <i class="fas fa-chevron-down" :class="{ rotated: showBalanceMenu }"></i>
            </div>
            <transition name="dropdown">
              <div v-if="showBalanceMenu" class="balance-dropdown">
                <button @click="openDepositModal" class="dropdown-item">
                  <i class="fas fa-plus-circle"></i>
                  Depositar
                </button>
                <button @click="warningConfigModal()" 
                  class="dropdown-item">
                  <i class="fas fa-cog"></i>
                  Configurações
                </button>
                <button @click="logout" class="dropdown-item logout">
                  <i class="fas fa-sign-out-alt"></i>
                  Sair
                </button>
              </div>
            </transition>
          </div>

        </div>
      </div>
    </div>

    <div class="status-bar" v-if="isActive">
      <div class="status-container">
        <div class="status-info">
          <div class="status-indicator active">
            <span class="pulse"></span>
            <i class="fas fa-sync-alt rotating"></i>
          </div>
          <div class="status-text">
            <span class="status-label">Copy Trading Ativo</span>
            <span class="status-detail">Copiando: Eagle Strategy Pro</span>
          </div>
        </div>
        <div class="status-stats">
          <div class="stat-item">
            <span class="stat-label">Operações Hoje</span>
            <span class="stat-value">{{ transactionStats.total }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Lucro/Prejuízo</span>
            <span class="stat-value"
              :class="{ positive: transactionStats.totalProfit >= 0, negative: transactionStats.totalProfit < 0 }">
              {{ transactionStats.totalProfit >= 0 ? '+' : '' }}{{ formatCurrency(transactionStats.totalProfit) }}
            </span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Taxa de Acerto</span>
            <span class="stat-value">{{ transactionStats.winPercent }}%</span>
          </div>
        </div>
        <button @click="stopBot" class="stop-button">
          <i class="fas fa-stop"></i>
          Parar Copy Trade
        </button>
      </div>
    </div>

    <div class="main-content">
      <div class="strategy-section">
        <div class="strategy-hero">
          <div class="strategy-header">
            <div class="strategy-avatar">
              <img src="https://i.pravatar.cc/150?img=1" alt="Eagle Strategy">
              <div class="strategy-badge">
                <i class="fas fa-eagle"></i>
              </div>
            </div>
            <div class="strategy-info">
              <h1 class="strategy-name">Eagle Strategy Pro</h1>
              <p class="strategy-description">Estratégia avançada de copy trading com IA integrada</p>
              <div class="strategy-tags">
                <span class="tag verified"><i class="fas fa-shield-alt"></i> Verificado</span>
                <span class="tag performance"><i class="fas fa-chart-line"></i> Alto Desempenho</span>
                <span class="tag automated"><i class="fas fa-robot"></i> 100% Automático</span>
              </div>
            </div>
            <div class="strategy-status">
              <div class="status-indicator online">
                <span class="status-dot" :style="{ background: isActive ? '#31bdbb' : '#ff4444' }"></span>
                <span class="status-text">{{ isActive ? 'Operando' : 'Parado' }}</span>
              </div>
            </div>
          </div>

          <div class="strategy-cta">
            <button v-if="!isActive" @click="handleCopyStrategyClick" class="copy-strategy-btn"
              style="z-index: 10; position: relative;">
              <i class="fas fa-play"></i>
              <span>Copiar Estratégia</span>
              <small>Iniciar Copy Trading</small>
            </button>
            <button v-else @click="stopBot" class="stop-strategy-btn">
              <i class="fas fa-stop"></i>
              <span>Parar Estratégia</span>
              <small>Interromper Copy Trading</small>
            </button>
            <!-- Botão/ícone secundário de configurações ao lado do CTA -->
            <button class="settings-icon-btn" 
              @click="warningConfigModal()" 
              aria-label="Abrir Configurações"
              style="z-index: 10; position: relative;">
              <i class="fas fa-cog"></i>
            </button>
          </div>
        </div>

        <div class="strategy-stats">
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-percentage"></i></div>
            <div class="stat-content">
              <span class="stat-value success">{{ transactionStats.winPercent }}%</span>
              <span class="stat-label">Taxa de Acerto</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            <div class="stat-content">
              <span class="stat-value profit">{{ transactionStats.totalProfit >= 0 ? '+' : '-' }}{{
                formatCurrency(Math.abs(transactionStats.totalProfit)) }}</span>
              <span class="stat-label">Lucro Total</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div class="stat-content"><span class="stat-value">3.2K</span><span class="stat-label">Seguidores</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-shield-alt"></i></div>
            <div class="stat-content"><span class="stat-value low-risk">Baixo</span><span class="stat-label">Nível de
                Risco</span></div>
          </div>
        </div>

      </div>

      <div class="operations-section">
        <div class="section-header">
          <div class="section-title-container">
            <h2 class="section-title"><i class="fas fa-chart-line"></i>Operações em Tempo Real</h2>
            <p class="section-subtitle">Acompanhe todas as operações da estratégia em tempo real</p>
          </div>
          <div class="live-controls">
            <div class="live-indicator"><span class="live-dot"></span><span class="live-text">AO VIVO</span></div>
            <div class="operations-stats">
              <div class="stat-mini">
                <span class="stat-mini-value">{{ transactionStats.total }}</span>
                <span class="stat-mini-label">Hoje</span>
              </div>
              <div class="stat-mini">
                <span class="stat-mini-value"
                  :class="{ positive: transactionStats.totalProfit >= 0, negative: transactionStats.totalProfit < 0 }">
                  {{ transactionStats.totalProfit >= 0 ? '+' : '' }}{{ formatCurrency(transactionStats.totalProfit) }}
                </span>
                <span class="stat-mini-label">P&L</span>
              </div>
            </div>
          </div>
        </div>

        <div class="operations-container">
          <div class="operations-list">
            <transition-group name="operation-list" tag="div">
              <div v-for="item in sortedHistory" :key="item.id" class="operation-item"
                :class="{ win: item.data.value >= 0, loss: item.data.value < 0 }">
                <div class="operation-left">
                  <div class="operation-time">
                    <i class="fas fa-clock"></i>
                    {{ formatDateTime(item.data.timestamp) }}
                  </div>
                  <div class="operation-trader">
                    <div class="trader-avatar"><img src="https://i.pravatar.cc/150?img=1" alt="Eagle">
                      <div class="trader-status online"></div>
                    </div>
                    <div class="trader-info"><span class="trader-name">Eagle Strategy</span><span
                        class="trader-label">Estratégia</span></div>
                  </div>
                </div>

                <div class="operation-center">
                  <div class="operation-asset">
                    <i class="fas fa-chart-candlestick"></i>
                    {{ item.data.asset || 'N/A' }}
                  </div>
                  <div class="operation-type" :class="item.data.orderType === 'CALL' ? 'buy' : 'sell'">
                    <i :class="item.data.orderType === 'CALL' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                    {{ item.data.orderType === 'CALL' ? 'COMPRA' : 'VENDA' }}
                  </div>
                  <div class="operation-amount">
                    <i class="fas fa-dollar-sign"></i>
                    {{ formatCurrency(item.data.amount) }}
                  </div>
                </div>

                <div class="operation-right">
                  <div class="operation-result">
                    <span v-if="item.data.value >= 0" class="result win">
                      <i class="fas fa-check-circle"></i>
                      <span class="result-text">
                        <strong>+{{ formatCurrency(item.data.value) }}</strong>
                        <small>Lucro</small>
                      </span>
                    </span>
                    <span v-else class="result loss">
                      <i class="fas fa-times-circle"></i>
                      <span class="result-text">
                        <strong>-{{ formatCurrency(Math.abs(item.data.value)) }}</strong>
                        <small>Perda</small>
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </transition-group>
          </div>
          <div v-if="history.length === 0" class="no-operations">
            <div class="no-operations-content">
              <div class="no-operations-icon"><i class="fas fa-chart-line"></i>
                <div class="icon-pulse"></div>
              </div>
              <h3 class="no-operations-title">Nenhuma Operação Registrada</h3>
              <p class="no-operations-text">Inicie o copy trading para ver as operações em tempo real</p>
              <button @click="handleCopyStrategyClick" class="start-operations-btn"
                style="z-index: 10; position: relative;">
                <i class="fas fa-play"></i><span>Iniciar Copy Trading</span>
                <div class="btn-glow"></div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <transition name="modal-fade">
      <div v-if="showConfigModal" class="modal-overlay" @click="closeConfigModal">
        <div class="config-modal" @click.stop>
          <div class="modal-header">
            <h2 class="modal-title"><i class="fas fa-cog"></i>Configurações de Copy Trading</h2>
            <button @click="closeConfigModal" class="close-btn"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            <div class="config-section">
              <h3 class="config-title">Gestão de Risco</h3>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-dollar-sign"></i>Valor da Primeira Entrada</label>
                <div class="input-group"><span class="currency">R$</span><input type="number"
                    v-model="config.entryValue" min="10" max="10000" step="10" class="config-input"></div>
                <span class="config-hint">Valor que será usado em cada operação</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-random"></i>Tipo de Entrada</label>
                <div class="input-group select-wrapper">
                  <select v-model="config.entryType" class="config-select">
                    <option value="martingale">Martingale</option>
                    <option value="ciclos">Ciclos</option>
                  </select>
                </div>
                <span class="config-hint">Como calcular valores para gales</span>
              </div>
              <div class="config-item" v-if="config.entryType === 'ciclos'">
                <label class="config-label"><i class="fas fa-calculator"></i>Multiplicador</label>
                <div class="input-group"><input type="number" v-model="config.multiplier" min="1" max="10" step="0.1"
                    class="config-input" style="padding-left:15px"></div>
                <span class="config-hint">Fator de multiplicação entre gales</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-redo-alt"></i>Níveis de Gale</label>
                <div class="input-group"><input type="number" v-model="config.gales" min="0" max="3" step="1"
                    class="config-input" style="padding-left:15px"></div>
                <span class="config-hint">Número de tentativas após uma perda (0 para desativar)</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-layer-group"></i>Valor do Gale 1</label>
                <div class="input-group"><span class="currency">R$</span><input type="number"
                    v-model="config.gale1Value" min="0" max="10000" step="10" class="config-input"></div>
                <span class="config-hint">Valor específico para Gale 1</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-layer-group"></i>Valor do Gale 2</label>
                <div class="input-group"><span class="currency">R$</span><input type="number"
                    v-model="config.gale2Value" min="0" max="10000" step="10" class="config-input"></div>
                <span class="config-hint">Valor específico para Gale 2</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-layer-group"></i>Valor do Gale 3</label>
                <div class="input-group"><span class="currency">R$</span><input type="number"
                    v-model="config.gale3Value" min="0" max="10000" step="10" class="config-input"></div>
                <span class="config-hint">Valor específico para Gale 3</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-trophy"></i>Stop Win (Meta Diária)</label>
                <div class="input-group"><span class="currency">R$</span><input type="number" v-model="config.stopWin"
                    min="0" max="100000" step="50" class="config-input"></div>
                <span class="config-hint">Para automaticamente ao atingir este lucro</span>
              </div>
              <div class="config-item">
                <label class="config-label"><i class="fas fa-exclamation-triangle"></i>Stop Loss (Limite de
                  Perda)</label>
                <div class="input-group"><span class="currency">R$</span><input type="number" v-model="config.stopLoss"
                    min="0" max="100000" step="50" class="config-input"></div>
                <span class="config-hint">Para automaticamente ao atingir esta perda</span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button @click="saveConfigAndStart" class="save-btn"><i class="fas fa-save"></i>Salvar</button>
            <button @click="closeConfigModal" class="cancel-btn">Cancelar</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import axios from 'axios';
import { io } from 'socket.io-client';
import Swal from 'sweetalert2'; // ADICIONADO: Para notificações

// --- INÍCIO DA SEÇÃO DE LÓGICA PORTADA E ADAPTADA ---

const COLLECTION_NAME = 'eaglecopy'; // Coleção específica para este bot

export default {
  name: 'Home',
  data() {
    return {
      // Estado da UI
      showBalanceMenu: false,
      showDepositModal: false,
      showConfigModal: false,
      isDepositLoading: false,

      // Estado do Bot e Dados do Usuário
      userName: 'Trader',
      balance: 0,
      initialBalance: null, // Saldo inicial ao ligar o bot
      isActive: false, // Controla se o bot está operando
      accountType: 'demo', // Hardcoded para REAL conforme API de saldo
      history: [], // Histórico de operações reais
      hora_agora: '',
      operationInProgress: false, // Indica se há uma operação em andamento
      lastOperationLost: false, // Rastreia se a última operação completa foi perdida
      lastOperationValue: 0, // Armazena o valor da última operação
      // Configuração do Bot
      config: {
        entryValue: 50,
        stopWin: 200,
        stopLoss: 100,
        gales: 2, // Níveis de Martingale
        entryType: 'martingale', // Tipo de entrada: 'martingale' ou 'ciclos'
        multiplier: 2, // Multiplicador para Ciclos
        gale1Value: 0, // Valor específico para Gale 1 (0 = usar cálculo valor da primeira entrada)
        gale2Value: 0, // Valor específico para Gale 2 (0 = usar cálculo valor da primeira entrada)
        gale3Value: 0, // Valor específico para Gale 3 (0 = usar cálculo valor da primeira entrada)
      },
    }
  },
  computed: {
    // Propriedades computadas para estatísticas, portadas do código original
    transactionStats() {
      const wins = this.history.filter(tx => tx.data.value > 0).length;
      const losses = this.history.filter(tx => tx.data.value < 0).length;
      const total = wins + losses;
      const winPercent = total ? Math.round((wins / total) * 100) : 0;
      const totalProfit = this.history.reduce((sum, tx) => sum + (tx.data.value || 0), 0);
      return {
        wins,
        losses,
        total,
        winPercent,
        lossPercent: total ? 100 - winPercent : 0,
        totalProfit
      };
    },
    // Ordena o histórico para exibição, do mais recente ao mais antigo
    sortedHistory() {
      return [...this.history].sort((a, b) => {
        const dateA = new Date(a.data.timestamp);
        const dateB = new Date(b.data.timestamp);
        return dateB - dateA;
      });
    }
  },
  mounted() {
    this.loadConfig(); // Carrega configurações do localStorage
    this.initializeConnection(); // Inicia conexão com API e WebSocket
    document.addEventListener('click', this.handleOutsideClick);

  },
  beforeUnmount() {
    // Desconectar socket para evitar memory leaks
    if (this.socket) {
      this.socket.disconnect();
    }
    document.removeEventListener('click', this.handleOutsideClick);
  },
  methods: {
    // Ação do botão "Copiar Estratégia" como iniciar o bot
    handleCopyStrategyClick() {
      try {
        // Garante que há credenciais e configurações mínimas
        this.getCredentials();
        if (this.config.entryValue < 10) {
          this.showSwal({ text: 'Defina um valor de entrada válido (mín. R$ 10).', icon: 'warning' });
          this.openConfigModal();
          return;
        }
        if (this.balance < this.config.entryValue) {
          this.showSwal({ text: 'Saldo insuficiente para iniciar com o valor de entrada.', icon: 'error' });
          return;
        }
        this.startBot();
      } catch (e) {
        // Se getCredentials falhar, abre o modal de config/login
        this.openConfigModal();
      }
    },
    // --- Funções de Controle do Bot ---
    async startBot() {
      try {
        await this.updateBalance();

        // Já checamos o saldo em handleCopyStrategyClick, mas vamos garantir novamente
        if (this.balance < this.config.entryValue) {
          this.showSwal({ text: 'Saldo insuficiente para iniciar com o valor de entrada configurado.', icon: 'error' });
          return;
        }

        // Inicia o bot
        this.initialBalance = this.balance;
        // Reseta os estados do ciclo ao iniciar o bot
        this.lastOperationLost = false;
        this.lastOperationValue = 0;
        this.isActive = true;
        localStorage.setItem('botIsActive', 'true');

        // Configura novamente o WebSocket para garantir
        this.setupWebSocket();

        this.showSwal({ text: 'Bot iniciado com sucesso!', icon: 'success' });
      } catch (error) {
        this.showApiError(error, 'Erro ao iniciar o bot');
        console.error('Erro ao iniciar o bot:', error);
      }
    },
    stopBot() {
      // Verifica se há operação em andamento
      if (this.operationInProgress) {
        this.showSwal({ 
          text: 'Não é possível parar o bot enquanto há uma operação em andamento. Aguarde a conclusão.', 
          icon: 'warning' 
        });
        return;
      }
      
      this.isActive = false;
      this.initialBalance = null;
      // Resetar também os estados do ciclo quando o bot é parado manualmente
      this.lastOperationLost = false;
      this.lastOperationValue = 0;
      localStorage.setItem('botIsActive', 'false');
      //this.showSwal({ text: 'Bot parado manualmente.', icon: 'info' });
    },
    async getDate() {
      try {
        const response = await axios.get('https://router-atriun.eaglecopy.com.br/api/server-time', {
          baseURL: '/'
        });

        // Parse the server time directly without timezone adjustment
        const serverDate = new Date(response.data.time);

        // Log the timezone offset for debugging
        console.log('Server timezone offset (minutes):', serverDate.getTimezoneOffset());

        // No need to manually adjust for timezone as Date() handles it
        // serverDate.setHours(serverDate.getHours() - 3); // Remove this line

        return serverDate;
      } catch (error) {
        console.error("Erro ao buscar a hora do servidor, usando hora local como fallback:", error);

        // Use local time as fallback
        const localTime = new Date();

        // No need to manually adjust for timezone
        // localTime.setHours(localTime.getHours() - 3); // Remove this line

        return localTime;
      }
    },

    // --- Lógica de Conexão e API (Portado e Adaptado) ---
    async initializeConnection() {
      try {
        await this.startSdk(); // Conecta à API da corretora
        await this.updateBalance(); // Pega o saldo inicial
        await this.updateHistory(); // Pega o histórico inicial
        const date = await this.getDate();
        console.log('Data atual:', date);

        this.setupWebSocket(); // Configura o listener de sinais

        // Se o bot estava ativo antes, reinicia
        if (localStorage.getItem('botIsActive') === 'true') {
          this.startBot();
        }
      } catch (error) {
        this.showApiError(error, 'Falha na inicialização');
      }
    },
    setupWebSocket() {
      // Sempre desconecta o socket antigo antes de criar um novo
      if (this.socket) {
        this.socket.off('trade');
        this.socket.disconnect();
      }
      this.socket = io('https://quadcode.eaglecopy.com.br', {
        path: '/socket.io',
        transports: ['polling'],
        secure: true
      });
      this.socket.on('connect', () => console.log('Socket.IO conectado para receber sinais!'));
      this.socket.on('disconnect', () => console.log('Socket.IO desconectado.'));
      this.socket.on('trade', (data) => this.handleTradeSignal(data));
    },

    // --- Lógica de Trade (Coração do Bot) ---
    async handleTradeSignal(data) {
        if (!this.isActive) {
            console.log('Bot inativo, operação ignorada.');
            return;
        }
        
        // Marca que uma operação está em andamento
        this.operationInProgress = true;      // NOVO: Aguarda até a hora de entrada se existir
      if (data.hour) {
        const nowUtc = await this.getDate();
        console.log('Hora atual (UTC):', nowUtc);
        const [targetHourBR, targetMinuteBR] = data.hour.split(':').map(Number);
        const entryTimeUtc = new Date(nowUtc);
        entryTimeUtc.setUTCHours(targetHourBR, targetMinuteBR, 0, 0);
        console.log('Hora de entrada (UTC):', entryTimeUtc);
        
        if (entryTimeUtc.getTime() <= nowUtc.getTime()) {
          entryTimeUtc.setUTCDate(entryTimeUtc.getUTCDate() + 1);
        }

        await new Promise((resolve) => {
          let swalInstance = null;
          const startTime = Date.now();
          const targetTime = entryTimeUtc.getTime();
          const initialDiff = targetTime - nowUtc.getTime();
          
          const updateSwal = (seconds) => {
            const min = Math.floor(seconds / 60);
            const sec = seconds % 60;
            const minStr = min > 0 ? `${min}m ` : '';
            const secStr = `${sec}s`;
            const timeStr = `${minStr}${secStr}`;
            if (!swalInstance) {
              swalInstance = Swal.fire({
                text: `Aguardando hora de entrada: ${data.hour} (faltam ${timeStr})`,
                icon: 'info',
                position: 'top-end',
                toast: true,
                showConfirmButton: false,
                timer: 999999,
                background: 'linear-gradient(135deg, #181f23 60%, #1e9c9a 100%)',
                color: '#e0f7fa',
                customClass: {
                  popup: 'swal2-eagle-popup',
                  title: 'swal2-eagle-title',
                  icon: 'swal2-eagle-icon',
                  timerProgressBar: 'swal2-eagle-timerbar',
                  htmlContainer: 'swal2-eagle-html',
                },
                showClass: { popup: 'swal2-animate-eagle-in' },
                hideClass: { popup: 'swal2-animate-eagle-out' },
                iconColor: '#1e9c9a',
                didOpen: () => { },
              });
            } else {
              Swal.update({
                text: `Aguardando hora de entrada: ${data.hour} (faltam ${timeStr})`,
              });
            }
          };

          const intervalId = setInterval(() => {
            const elapsedMs = Date.now() - startTime;
            const remainingMs = initialDiff - elapsedMs;
            const s = Math.max(0, Math.floor(remainingMs / 1000));
            
            updateSwal(s);

            if (remainingMs <= 0) {
              clearInterval(intervalId);
              Swal.close();
              this.showSwal({ text: 'Hora de entrada atingida! Executando operação...', icon: 'success' });
              resolve();
            }
          }, 1000);

          // Mostra imediatamente
          updateSwal(Math.max(0, Math.floor(initialDiff / 1000)));
        });

        // ... continue aqui com a execução da operação ...
      }

      // 1. Checagem de Stop Win/Loss
      if (this.initialBalance !== null) {
        const currentProfit = this.balance - this.initialBalance;
        if (this.config.stopWin > 0 && currentProfit >= this.config.stopWin) {
          this.showSwal({ text: 'Stop Win atingido! Bot pausado.', icon: 'success' });
          this.stopBot();
          return;
        }
        if (this.config.stopLoss > 0 && currentProfit <= -this.config.stopLoss) {
          this.showSwal({ text: 'Stop Loss atingido! Bot pausado.', icon: 'warning' });
          this.stopBot();
          return;
        }
      }

      // 2. Validação do sinal
      if (!data || !data.pair || !data.direction || !data.period) {
        this.showApiError({ message: 'Sinal de trade inválido recebido.' });
        return;
      }

      console.log('Novo sinal recebido:', data);

      // 3. Lógica de Martingale (Gale)
      const maxAttempts = (this.config.gales || 0) + 1;
      let operationValue = 0;
      
      // Determina o valor da operação baseado no tipo de entrada
      if (this.config.entryType === 'ciclos' && this.lastOperationLost) {
        // Para ciclos, se a última operação foi perdida (em todos os gales), 
        // multiplicamos o valor da última operação pelo multiplicador configurado
        operationValue = this.lastOperationValue * parseFloat(this.config.multiplier);
        console.log(`Modo ciclos: Última operação perdida. Valor do último gale: ${this.lastOperationValue}, Novo valor: ${operationValue}`);
      } else {
        // Caso contrário, usamos o valor de entrada padrão
        operationValue = parseFloat(this.config.entryValue);
        console.log(`Usando valor de entrada padrão: ${operationValue}`);
      }
      
      // Guarda o valor inicial para esta operação (para usar nos gales ou na próxima operação)
      const initialOperationValue = operationValue;
      let previousOperationValue = operationValue;

      // Variável para rastrear se esta operação resultou em perda em todos os gales
      let currentOperationLostAll = true; // Começa como true e só fica false se houver vitória

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (!this.isActive) break; // Para se o bot for desativado no meio do gale

        // Se não for a primeira tentativa, calcula o valor do gale
        if (attempt > 1) {
          const galeIndex = attempt - 2; // 0=gale1, 1=gale2, 2=gale3

          // Verifica o tipo de entrada
          if (this.config.entryType === 'ciclos') {
            // Sistema de Ciclos - dentro da mesma operação, o comportamento é como o martingale
            const galeValue = [this.config.gale1Value, this.config.gale2Value, this.config.gale3Value][galeIndex];

            if (galeValue > 0) {
              // Usa o valor configurado específico para este gale
              operationValue = galeValue;
            } else {
              // Para gales dentro da mesma operação, o comportamento é o mesmo que o martingale
              operationValue = previousOperationValue * 2;
            }
          } else {
            // Sistema Martingale (dobra o valor)
            const galeValue = [this.config.gale1Value, this.config.gale2Value, this.config.gale3Value][galeIndex];

            if (galeValue > 0) {
              // Usa o valor configurado específico para este gale
              operationValue = galeValue;
            } else {
              // Dobra o valor anterior
              operationValue = previousOperationValue * 2;
            }
          }
        }

        // Verifica saldo antes de cada tentativa
        await this.updateBalance();
        if (this.balance < operationValue) {
          this.showSwal({ text: `Saldo insuficiente para ${attempt > 1 ? `Gale ${attempt - 1}` : 'a entrada'}. Bot parado.`, icon: 'error' });
          this.stopBot();
          break;
        }

        try {
          // Notifica o usuário
          const notificationText = attempt === 1
            ? `Entrando em ordem: ${data.pair} (${data.direction}) - Valor: ${this.formatCurrency(operationValue)}`
            : `Iniciando Gale #${attempt - 1}: Novo valor: ${this.formatCurrency(operationValue)}`;
          this.showSwal({ text: notificationText, icon: 'info' });

          // Guarda o valor atual para o próximo cálculo
          previousOperationValue = operationValue;

          // Executa a ordem
          const orderResult = await this.buyDigital({
            moeda: data.pair,
            valorOperacao: operationValue,
            direcao: data.direction,
            tipoConta: this.accountType,
            periodo: data.period,
          });

          if (!orderResult.data || !orderResult.data.order || !orderResult.data.order.id) {
            throw new Error(orderResult.message || 'Falha ao criar a ordem.');
          }

          // Aguarda e verifica o resultado
          const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          // Add delay based on order period
          let periodDelay = 0;
          if (data.period === 300) {
            
            periodDelay = 240000; // 4 minutes in milliseconds
          }

          // Wait for the delay period if needed
          if (periodDelay > 0) {
            await new Promise(resolve => setTimeout(resolve, periodDelay));
          }
          const finalStatus = await this.checkOrderStatus(orderResult.data.order.id, uniqueId);

          // Atualiza o histórico imediatamente
          await this.updateHistory();

          // Atualiza saldo após a operação
          await this.updateBalance();
          const currentProfit = this.balance - this.initialBalance;

          if (finalStatus.data.pnl >= 0) {
            this.showSwal({ text: 'Operação vitoriosa!', icon: 'success' });
            // Reseta os estados de ciclo em caso de vitória
            this.lastOperationLost = false;
            this.lastOperationValue = 0; // Zera o valor para usar o valor padrão na próxima operação
            // Verifica stop win/stop loss após vitória
            if (this.config.stopWin > 0 && currentProfit >= this.config.stopWin) {
              this.showSwal({ text: 'Stop Win atingido! Bot pausado.', icon: 'success' });
              this.stopBot();
              break;
            }
            if (this.config.stopLoss > 0 && currentProfit <= -this.config.stopLoss) {
              this.showSwal({ text: 'Stop Loss atingido! Bot pausado.', icon: 'warning' });
              this.stopBot();
              break;
            }
            break; // Sai do loop de gales em caso de vitória
          } else {
            // Verifica stop loss após perda
            if (this.config.stopLoss > 0 && currentProfit <= -this.config.stopLoss) {
              this.showSwal({ text: 'Stop Loss atingido! Bot pausado.', icon: 'warning' });
              this.stopBot();
              break;
            }
            if (attempt < maxAttempts) {
              // Próximo cálculo de valor será feito no início do loop
            } else {
              this.showSwal({ text: 'Operação finalizada com perda após todos os gales.', icon: 'error' });
              // Atualiza estados para o sistema de ciclos
              this.lastOperationLost = true;
              // Armazena o valor do último gale (não o valor inicial)
              this.lastOperationValue = operationValue;
              console.log(`Ciclo: Perda total após todos os gales. Próxima operação usará multiplicador em: ${operationValue}`);
            }
          }
        } catch (err) {
          this.showApiError(err, `Erro na tentativa ${attempt}`);
          break; // Sai do loop em caso de erro na API
        }
      }
      
      // Marca que a operação foi concluída, independente do resultado
      this.operationInProgress = false;
    },

    // --- Funções de API (Portadas) ---
    async startSdk() {
      const { email, password } = this.getCredentials();
      return await this.apiPost('/api/game', { email, password });
    },
    async buyDigital(payload) {
      const { email, password } = this.getCredentials();
      return await this.apiPost('/api/order/op', { ...payload, email, password });
    },
    async checkOrderStatus(orderId, id) {
      const { email, password } = this.getCredentials();
      const numericOrderId = Number(orderId);
      if (isNaN(numericOrderId)) throw new Error('orderId inválido.');

      const params = { email, password, id_order: numericOrderId, id: id };
      try {
        const { data } = await axios.get('/api/order/check-order', { params });
        return data;
      } catch (error) {
        this.showApiError(error, 'Falha ao verificar status da ordem.');
        throw error;
      }
    },
    async updateBalance() {
      const { email, password } = this.getCredentials();
      const data = await this.apiPost('/api/user/balance', { email, password });
      // Assume que a conta DEMO será usada, conforme API do código-fonte
      const demoAccount = data.find(b => b.type == 'real');
      if (demoAccount) {
        this.balance = demoAccount.amount;
        console.log('Saldo:', this.balance);
      } else {
        this.balance = 0;
        throw new Error('Conta Demo não encontrada.');
      }
    },
    async updateHistory() {
      const { email } = this.getCredentials();
      try {
        const { data } = await axios.get('/api/user/history', { params: { email } });
        this.history = Array.isArray(data) ? data : [];
      } catch (err) {
        this.showApiError(err, 'Falha ao buscar histórico');
        this.history = [];
      }
    },

    // --- Funções Auxiliares e de UI ---
    getCredentials() {
      const email = localStorage.getItem('email');
      const password = localStorage.getItem('password');
      if (!email || !password) {
        this.showSwal({ text: 'Credenciais não encontradas. Faça login novamente.', icon: 'error' });
        this.$router.push('/auth/login');
        throw new Error('Credenciais ausentes.');
      }
      return { email, password };
    },
    async apiPost(endpoint, payload) {
      try {
        const { data } = await axios.post(endpoint, payload);
        return data;
      } catch (error) {
        this.showApiError(error, `Erro em ${endpoint}`);
        throw error;
      }
    },
    showSwal({ text, icon = 'info' }) {
      Swal.fire({
        text,
        icon,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true,
        background: 'linear-gradient(135deg, #181f23 60%, #1e9c9a 100%)',
        color: '#e0f7fa',
        customClass: {
          popup: 'swal2-eagle-popup',
          title: 'swal2-eagle-title',
          icon: 'swal2-eagle-icon',
          timerProgressBar: 'swal2-eagle-timerbar',
          htmlContainer: 'swal2-eagle-html',
        },
        showClass: {
          popup: 'swal2-animate-eagle-in'
        },
        hideClass: {
          popup: 'swal2-animate-eagle-out'
        },
        iconColor: icon === 'success' ? '#31bdbb' : icon === 'error' ? '#ff4444' : '#1e9c9a',
      });
    },
    showApiError(error, context = 'Erro de API') {
      const msg = error?.response?.data?.message || error?.message || 'Erro desconhecido.';
      console.error(`[${context}]`, msg);
      this.showSwal({ text: `${context}: ${msg}`, icon: 'error' });
    },
    saveConfigAndStart() {
      if (this.config.entryValue < 10) {
        this.showSwal({ text: 'Valor mínimo por entrada é R$ 10', icon: 'warning' });
        return;
      }
      localStorage.setItem('botConfig', JSON.stringify(this.config));
      this.closeConfigModal();
      //this.startBot();
    },
    loadConfig() {
      const savedConfig = localStorage.getItem('botConfig');
      if (savedConfig) this.config = JSON.parse(savedConfig);
    },
    // Funções de formatação e UI
    formatCurrency(value) {
      if (typeof value !== 'number') return 'R$ 0,00';
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    },
    formatDateTime(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    },
    warningConfigModal() {
      if (this.isActive) {
        this.showSwal({
          title: 'Atenção!',
          text: 'As configurações não podem ser alteradas enquanto o bot está em execução. Pare o bot primeiro para fazer alterações.',
          icon: 'warning',
          confirmButtonText: 'Entendi'
        });
      } else {
        this.openConfigModal();
      }
    },
    logout() {
      this.stopBot();
      localStorage.clear();
      this.$router.push('/auth/login');
    },
    toggleBalanceMenu() { this.showBalanceMenu = !this.showBalanceMenu; },
    openDepositModal() { this.showDepositModal = true; this.isDepositLoading = true; },
    closeDepositModal() { this.showDepositModal = false; },
    onDepositLoad() { this.isDepositLoading = false; },
    openConfigModal() { this.showConfigModal = true; },
    closeConfigModal() { this.showConfigModal = false; },
    handleOutsideClick(event) {
      const balanceCard = this.$el.querySelector('.balance-card');
      if (balanceCard && !balanceCard.contains(event.target)) {
        this.showBalanceMenu = false;
      }
    },
  },
}
</script>

<style scoped>
/* SweetAlert2 customizado para Eagle - moderno, gradiente, neon, bold, animação */
.swal2-eagle-popup {
  font-family: 'Poppins', 'Inter', Arial, sans-serif !important;
  background: linear-gradient(135deg, #181f23 60%, #1e9c9a 100%) !important;
  color: #e0f7fa !important;
  border-radius: 18px !important;
  box-shadow: 0 12px 48px 0 rgba(49, 189, 187, 0.25), 0 0 0 2px #31bdbb33 !important;
  border: 2px solid #31bdbb !important;
  padding: 1.2em 2.2em !important;
  min-width: 340px !important;
  animation: eagleFadeIn 0.5s;
}

.swal2-eagle-title {
  color: #31bdbb !important;
  font-family: 'Inter', Arial, sans-serif !important;
  font-weight: 700 !important;
  font-size: 1.18rem !important;
  letter-spacing: 0.2px;
  margin-bottom: 0.4em !important;
  text-shadow: 0 2px 12px #1e9c9a44;
}

.swal2-eagle-html {
  color: #e0f7fa !important;
  font-family: 'Inter', Arial, sans-serif !important;
  font-size: 1.01rem !important;
  font-weight: 400;
}

.swal2-eagle-icon {
  font-size: 2.6rem !important;
  margin-top: 0.2em !important;
  margin-bottom: 0.2em !important;
  filter: drop-shadow(0 0 12px #31bdbb88);
}

.swal2-eagle-icon.swal2-success {
  color: #31bdbb !important;
  border-color: #31bdbb !important;
  background: #0a2322 !important;
}

.swal2-eagle-icon.swal2-error {
  color: #ff4444 !important;
  border-color: #ff4444 !important;
  background: #2a1818 !important;
}

.swal2-eagle-icon.swal2-info {
  color: #1e9c9a !important;
  border-color: #1e9c9a !important;
  background: #181f23 !important;
}

.swal2-eagle-timerbar {
  background: linear-gradient(90deg, #31bdbb, #1e9c9a, #31bdbb) !important;
  height: 5px !important;
  border-radius: 3px !important;
  box-shadow: 0 0 12px #31bdbb99, 0 0 2px #1e9c9a;
}

@keyframes eagleFadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.swal2-animate-eagle-in {
  animation: eagleFadeIn 0.5s;
}

.swal2-animate-eagle-out {
  animation: eagleFadeIn 0.5s reverse;
}

/* Customização do SweetAlert2 para combinar com o tema */
.swal2-eagle-popup {
  font-family: 'Poppins', 'Inter', sans-serif !important;
  background: #181f23 !important;
  color: #e0f7fa !important;
  border-radius: 16px !important;
  box-shadow: 0 8px 32px rgba(49, 189, 187, 0.18) !important;
  border: 1.5px solid #31bdbb !important;
}

.swal2-eagle-title {
  color: #31bdbb !important;
  font-weight: 700 !important;
  font-size: 1.2rem !important;
  margin-bottom: 0.5em !important;
}

.swal2-eagle-icon.swal2-success {
  color: #31bdbb !important;
  border-color: #31bdbb !important;
}

.swal2-eagle-icon.swal2-error {
  color: #ff4444 !important;
  border-color: #ff4444 !important;
}

.swal2-eagle-icon.swal2-info {
  color: #1e9c9a !important;
  border-color: #1e9c9a !important;
}

.swal2-eagle-timerbar {
  background: linear-gradient(90deg, #31bdbb, #1e9c9a) !important;
  height: 4px !important;
  border-radius: 2px !important;
}

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.copy-trading-dashboard {
  min-height: 100vh;
  background:
    radial-gradient(circle at 20% 80%, rgba(49, 189, 187, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(49, 189, 187, 0.1) 0%, transparent 50%),
    linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%);
  position: relative;
  overflow-x: hidden;
}

.copy-trading-dashboard::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="%23ffffff" stroke-width="0.5" opacity="0.02"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>') repeat;
  pointer-events: none;
  z-index: 0;
}

.copy-trading-dashboard>* {
  position: relative;
  z-index: 1;
}

/* Header Section */
.dashboard-header {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(49, 189, 187, 0.1);
  padding: 20px;
  position: sticky;
  top: 0;
  z-index: 100;
  animation: slideDown 0.5s ease-out;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

/* Botão de configurações explícito no header */
.settings-button {
  margin-left: 15px;
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.1) 0%, rgba(49, 189, 187, 0.2) 100%);
  border: 1.5px solid rgba(49, 189, 187, 0.5);
  color: #31bdbb;
  padding: 12px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(49, 189, 187, 0.2);
  position: relative;
  overflow: hidden;
}

.settings-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: all 0.5s ease;
}

.settings-button:hover {
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.15) 0%, rgba(49, 189, 187, 0.3) 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2), 0 2px 8px rgba(49, 189, 187, 0.3);
}

.settings-button:hover::before {
  left: 100%;
}

.settings-button i {
  font-size: 18px;
  filter: drop-shadow(0 0 3px rgba(49, 189, 187, 0.5));
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.brand-logo {
  width: 50px;
  height: 50px;
  object-fit: contain;
  filter: drop-shadow(0 4px 12px rgba(49, 189, 187, 0.4));
}

.brand-info {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-family: 'Poppins', sans-serif;
  font-size: 26px;
  font-weight: 700;
  background: linear-gradient(135deg, #31bdbb 0%, #1e9c9a 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.brand-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #7a7a7a;
  margin-top: 2px;
}

/* Balance Card */
.balance-card {
  position: relative;
}

.balance-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.1) 0%, rgba(49, 189, 187, 0.05) 100%);
  border: 1px solid rgba(49, 189, 187, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.balance-content:hover {
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.15) 0%, rgba(49, 189, 187, 0.08) 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(49, 189, 187, 0.2);
}

.balance-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.balance-label {
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  font-weight: 500;
  color: #7a7a7a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.balance-value {
  font-family: 'Poppins', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #31bdbb;
}

.balance-content i {
  color: #7a7a7a;
  font-size: 12px;
  transition: transform 0.3s ease;
}

.balance-content i.rotated {
  transform: rotate(180deg);
}

.balance-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  min-width: 200px;
  background: linear-gradient(135deg, rgba(20, 20, 20, 0.98) 0%, rgba(15, 15, 15, 0.98) 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.6);
  z-index: 200;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: #a0a0a0;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.dropdown-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  transform: translateX(3px);
}

.dropdown-item i {
  font-size: 15px;
  color: #31bdbb;
}

.dropdown-item.logout {
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  margin-top: 8px;
  padding-top: 12px;
}

.dropdown-item.logout i {
  color: #ff4444;
}

.dropdown-item.logout:hover {
  background: rgba(255, 68, 68, 0.1);
}

/* Dropdown transition */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Status Bar */
.status-bar {
  background: linear-gradient(90deg, rgba(49, 189, 187, 0.1) 0%, rgba(49, 189, 187, 0.05) 100%);
  border-bottom: 1px solid rgba(49, 189, 187, 0.2);
  padding: 15px 20px;
  animation: slideDown 0.4s ease-out;
}

.status-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
  flex-wrap: wrap;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.status-indicator {
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-indicator.active i {
  color: #31bdbb;
  font-size: 20px;
}

.rotating {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.status-indicator .pulse {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid #31bdbb;
  border-radius: 50%;
  animation: pulseBorder 2s ease-out infinite;
}

@keyframes pulseBorder {
  0% {
    transform: scale(1);
    opacity: 1;
  }

  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.status-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-label {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #31bdbb;
}

.status-detail {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  color: #8a8a8a;
}

.status-stats {
  display: flex;
  gap: 30px;
  flex-grow: 1;
  justify-content: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  color: #7a7a7a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-family: 'Poppins', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}

.stat-value.positive {
  color: #31bdbb;
}

.stat-value.negative {
  color: #ff4444;
}

.stop-button {
  padding: 10px 24px;
  background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.stop-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(255, 68, 68, 0.3);
}

.stop-button i {
  font-size: 14px;
}

/* Main Content */
.main-content {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Strategy Section */
.strategy-section {
  margin-bottom: 40px;
  animation: fadeInUp 0.6s ease-out;
}

.strategy-hero {
  background:
    linear-gradient(135deg, rgba(49, 189, 187, 0.1) 0%, rgba(49, 189, 187, 0.05) 50%, transparent 100%),
    linear-gradient(45deg, rgba(0, 0, 0, 0.4) 0%, rgba(20, 20, 20, 0.6) 100%);
  border: 2px solid rgba(49, 189, 187, 0.25);
  border-radius: 25px;
  padding: 50px;
  margin-bottom: 40px;
  position: relative;
  overflow: hidden;
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(49, 189, 187, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.strategy-hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(49, 189, 187, 0.15), transparent);
  animation: shimmer 4s infinite;
}

.strategy-hero::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(49, 189, 187, 0.03) 0%, transparent 70%);
  animation: float 6s ease-in-out infinite;
}

@keyframes float {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  33% {
    transform: translate(30px, -30px) rotate(120deg);
  }

  66% {
    transform: translate(-20px, 20px) rotate(240deg);
  }
}

@keyframes shimmer {
  0% {
    left: -100%;
  }

  100% {
    left: 100%;
  }
}

@keyframes glow {

  0%,
  100% {
    box-shadow: 0 0 10px rgba(49, 189, 187, 0.3);
  }

  50% {
    box-shadow: 0 0 25px rgba(49, 189, 187, 0.6);
  }
}

.strategy-header {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.strategy-avatar {
  position: relative;
}

.strategy-avatar img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid rgba(49, 189, 187, 0.4);
  box-shadow:
    0 0 40px rgba(49, 189, 187, 0.3),
    0 0 80px rgba(49, 189, 187, 0.1),
    inset 0 2px 4px rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.strategy-avatar:hover img {
  transform: scale(1.05);
  box-shadow:
    0 0 60px rgba(49, 189, 187, 0.4),
    0 0 120px rgba(49, 189, 187, 0.2),
    inset 0 2px 4px rgba(255, 255, 255, 0.1);
}

.strategy-badge {
  position: absolute;
  bottom: -8px;
  right: -8px;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #31bdbb 0%, #1e9c9a 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  border: 4px solid rgba(15, 15, 15, 0.9);
  box-shadow:
    0 0 20px rgba(49, 189, 187, 0.5),
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
  animation: pulse 3s infinite;
}

@keyframes pulse {

  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.1);
  }
}

.strategy-info {
  flex-grow: 1;
}

.strategy-name {
  font-family: 'Poppins', sans-serif;
  font-size: 36px;
  font-weight: 800;
  margin-bottom: 15px;
  background: linear-gradient(135deg, #ffffff 0%, #31bdbb 50%, #1e9c9a 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 2px 10px rgba(49, 189, 187, 0.3);
  letter-spacing: -0.5px;
  position: relative;
}

.strategy-name::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #31bdbb, #1e9c9a);
  border-radius: 2px;
  opacity: 0.7;
}

.strategy-description {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #a0a0a0;
  margin-bottom: 20px;
  line-height: 1.5;
}

.strategy-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tag {
  padding: 6px 12px;
  border-radius: 20px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tag.verified {
  background: rgba(49, 189, 187, 0.2);
  color: #31bdbb;
  border: 1px solid rgba(49, 189, 187, 0.3);
}

.tag.performance {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
}

.tag.automated {
  background: rgba(108, 117, 125, 0.2);
  color: #6c757d;
  border: 1px solid rgba(108, 117, 125, 0.3);
}

.strategy-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(49, 189, 187, 0.1);
  border: 1px solid rgba(49, 189, 187, 0.3);
  border-radius: 20px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
}

.status-indicator.online {
  color: #31bdbb;
}

.status-indicator .status-dot {
  width: 10px;
  height: 10px;
  background: #31bdbb;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.strategy-cta {
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 10;
}

/* Ícone de configurações ao lado do CTA */
.settings-icon-btn {
  margin-left: 15px;
  background: rgba(16, 20, 24, 0.8);
  border: 1.5px solid rgba(49, 189, 187, 0.5);
  color: #31bdbb;
  height: 56px;
  width: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2), 0 2px 5px rgba(49, 189, 187, 0.15);
  align-self: center;
  position: relative;
  overflow: hidden;
}

.settings-icon-btn::after {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, #31bdbb, transparent, #31bdbb, transparent);
  border-radius: 50%;
  z-index: -1;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.settings-icon-btn:hover {
  transform: translateY(-3px) rotate(15deg);
  background: rgba(16, 20, 24, 0.9);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25), 0 4px 10px rgba(49, 189, 187, 0.25);
}

.settings-icon-btn:hover::after {
  opacity: 0.5;
  animation: rotate 3s linear infinite;
}

.settings-icon-btn i {
  font-size: 22px;
  filter: drop-shadow(0 0 5px rgba(49, 189, 187, 0.6));
  transition: all 0.3s ease;
}

.settings-icon-btn:hover i {
  transform: scale(1.1);
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.copy-strategy-btn,
.stop-strategy-btn {
  padding: 25px 50px;
  border: none;
  border-radius: 20px;
  font-family: 'Poppins', sans-serif;
  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 1px;
  min-width: 280px;
}

.copy-strategy-btn {
  background: linear-gradient(135deg, #31bdbb 0%, #1e9c9a 50%, #31bdbb 100%);
  color: white;
  box-shadow:
    0 15px 35px rgba(49, 189, 187, 0.4),
    0 5px 15px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(49, 189, 187, 0.3);
}

.copy-strategy-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s;
}

.copy-strategy-btn:hover::before {
  left: 100%;
}

.copy-strategy-btn:hover:not(:disabled) {
  transform: translateY(-5px) scale(1.02);
  box-shadow:
    0 20px 50px rgba(49, 189, 187, 0.5),
    0 10px 25px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.copy-strategy-btn:active:not(:disabled) {
  transform: translateY(-2px) scale(0.98);
  transition: all 0.1s;
}

.copy-strategy-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.stop-strategy-btn {
  background: linear-gradient(135deg, #ff4444 0%, #cc0000 50%, #ff4444 100%);
  color: white;
  box-shadow:
    0 15px 35px rgba(255, 68, 68, 0.4),
    0 5px 15px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 68, 68, 0.3);
}

.stop-strategy-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s;
}

.stop-strategy-btn:hover::before {
  left: 100%;
}

.stop-strategy-btn:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow:
    0 20px 50px rgba(255, 68, 68, 0.5),
    0 10px 25px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.stop-strategy-btn:active {
  transform: translateY(-2px) scale(0.98);
  transition: all 0.1s;
}

.copy-strategy-btn small,
.stop-strategy-btn small {
  font-size: 12px;
  opacity: 0.8;
  font-weight: 400;
}

/* Strategy Stats */
.strategy-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 25px;
  margin-bottom: 40px;
}

.stat-card {
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%),
    linear-gradient(135deg, rgba(49, 189, 187, 0.05) 0%, transparent 50%);
  border: 1px solid rgba(49, 189, 187, 0.15);
  border-radius: 20px;
  padding: 30px;
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
  box-shadow:
    0 8px 25px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(49, 189, 187, 0.15), transparent);
  transition: left 0.6s ease;
}

.stat-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, #31bdbb, #1e9c9a, #31bdbb);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-8px) scale(1.02);
  border-color: rgba(49, 189, 187, 0.3);
  box-shadow:
    0 15px 40px rgba(0, 0, 0, 0.4),
    0 5px 15px rgba(49, 189, 187, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

.stat-card:hover::before {
  left: 100%;
}

.stat-card:hover::after {
  opacity: 1;
}

.stat-icon {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.25) 0%, rgba(49, 189, 187, 0.15) 100%);
  border: 2px solid rgba(49, 189, 187, 0.3);
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #31bdbb;
  font-size: 24px;
  position: relative;
  box-shadow:
    0 4px 15px rgba(49, 189, 187, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover .stat-icon {
  transform: scale(1.1) rotate(5deg);
  box-shadow:
    0 6px 20px rgba(49, 189, 187, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.stat-content {
  flex-grow: 1;
}

.stat-content .stat-value {
  display: block;
  font-family: 'Poppins', sans-serif;
  font-size: 28px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  letter-spacing: -0.5px;
}

.stat-content .stat-value.success {
  color: #31bdbb;
}

.stat-content .stat-value.profit {
  color: #31bdbb;
}

.stat-content .stat-value.low-risk {
  color: #31bdbb;
}

.stat-content .stat-label {
  display: block;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #9a9a9a;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 500;
}

/* Strategy Details */
.strategy-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 35px;
}

.detail-section {
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%),
    linear-gradient(225deg, rgba(49, 189, 187, 0.03) 0%, transparent 50%);
  border: 1px solid rgba(49, 189, 187, 0.1);
  border-radius: 20px;
  padding: 35px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
  box-shadow:
    0 10px 30px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.detail-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(49, 189, 187, 0.08), transparent);
  transition: left 0.8s ease;
}

.detail-section:hover {
  transform: translateY(-5px);
  border-color: rgba(49, 189, 187, 0.2);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 5px 15px rgba(49, 189, 187, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.detail-section:hover::before {
  left: 100%;
}

.detail-title {
  font-family: 'Poppins', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: #31bdbb;
  margin-bottom: 25px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-shadow: 0 2px 4px rgba(49, 189, 187, 0.2);
  position: relative;
}

.detail-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #31bdbb, #1e9c9a);
  border-radius: 1px;
}

.detail-title i {
  font-size: 20px;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.feature-item i {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.25) 0%, rgba(49, 189, 187, 0.15) 100%);
  border: 2px solid rgba(49, 189, 187, 0.2);
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #31bdbb;
  font-size: 20px;
  flex-shrink: 0;
  transition: all 0.3s ease;
  box-shadow:
    0 4px 12px rgba(49, 189, 187, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.feature-item:hover i {
  transform: scale(1.1) rotate(5deg);
  box-shadow:
    0 6px 18px rgba(49, 189, 187, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

.feature-item strong {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
  display: block;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.feature-item p {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #b0b0b0;
  line-height: 1.6;
  margin: 0;
}

/* Performance Chart */
.performance-chart {
  margin-bottom: 20px;
}

.chart-placeholder {
  height: 140px;
  background:
    linear-gradient(135deg, rgba(49, 189, 187, 0.12) 0%, rgba(49, 189, 187, 0.06) 100%),
    linear-gradient(45deg, rgba(0, 0, 0, 0.1) 0%, transparent 50%);
  border: 1px solid rgba(49, 189, 187, 0.15);
  border-radius: 15px;
  padding: 25px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    0 4px 12px rgba(0, 0, 0, 0.15);
}

.chart-line {
  position: absolute;
  bottom: 25px;
  left: 25px;
  right: 25px;
  height: 3px;
  background: linear-gradient(90deg, #31bdbb 0%, #1e9c9a 50%, #31bdbb 100%);
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(49, 189, 187, 0.3);
  animation: chartGlow 2s ease-in-out infinite alternate;
}

@keyframes chartGlow {
  from {
    box-shadow: 0 2px 8px rgba(49, 189, 187, 0.3);
  }

  to {
    box-shadow: 0 2px 15px rgba(49, 189, 187, 0.5);
  }
}

.chart-line::before {
  content: '';
  position: absolute;
  top: -10px;
  right: 0;
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-bottom: 12px solid #31bdbb;
}

.chart-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.chart-period {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  color: #7a7a7a;
}

.chart-growth {
  font-family: 'Poppins', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #31bdbb;
  text-shadow: 0 1px 3px rgba(49, 189, 187, 0.3);
}

.performance-metrics {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.metric {
  text-align: center;
}

.metric-label {
  display: block;
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  color: #7a7a7a;
  margin-bottom: 5px;
  text-transform: uppercase;
}

.metric-value {
  display: block;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* Operations Section */
.operations-section {
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%),
    linear-gradient(225deg, rgba(49, 189, 187, 0.04) 0%, transparent 70%);
  border: 1px solid rgba(49, 189, 187, 0.12);
  border-radius: 25px;
  padding: 35px;
  animation: fadeInUp 0.7s ease-out;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
  box-shadow:
    0 15px 35px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.operations-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #31bdbb, transparent);
  opacity: 0.6;
}

.section-title-container {
  flex-grow: 1;
}

.section-title {
  font-family: 'Poppins', sans-serif;
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  letter-spacing: -0.5px;
  margin-bottom: 5px;
}

.section-title i {
  color: #31bdbb;
  font-size: 24px;
  text-shadow: 0 0 10px rgba(49, 189, 187, 0.5);
  animation: iconGlow 3s ease-in-out infinite alternate;
}

@keyframes iconGlow {
  from {
    text-shadow: 0 0 10px rgba(49, 189, 187, 0.5);
  }

  to {
    text-shadow: 0 0 20px rgba(49, 189, 187, 0.8);
  }
}

.section-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #8a8a8a;
  margin-top: 5px;
  margin-bottom: 0;
}

.live-controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.operations-stats {
  display: flex;
  gap: 15px;
}

.stat-mini {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  min-width: 60px;
}

.stat-mini-value {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 2px;
}

.stat-mini-value.positive {
  color: #31bdbb;
}

.stat-mini-value.negative {
  color: #ff4444;
}

.stat-mini-label {
  font-family: 'Inter', sans-serif;
  font-size: 10px;
  color: #7a7a7a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.live-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background:
    linear-gradient(135deg, rgba(255, 0, 0, 0.15) 0%, rgba(255, 0, 0, 0.08) 100%),
    linear-gradient(45deg, rgba(0, 0, 0, 0.2) 0%, transparent 50%);
  border: 2px solid rgba(255, 0, 0, 0.3);
  border-radius: 25px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 700;
  color: #ff4444;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow:
    0 4px 12px rgba(255, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  animation: liveGlow 2s ease-in-out infinite alternate;
}

.live-text {
  font-weight: 800;
}

@keyframes liveGlow {
  from {
    box-shadow:
      0 4px 12px rgba(255, 0, 0, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }

  to {
    box-shadow:
      0 6px 18px rgba(255, 0, 0, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.15);
  }
}

.live-dot {
  width: 10px;
  height: 10px;
  background: radial-gradient(circle, #ff6666 0%, #ff4444 70%);
  border-radius: 50%;
  box-shadow:
    0 0 8px rgba(255, 68, 68, 0.6),
    inset 0 1px 2px rgba(255, 255, 255, 0.2);
  animation: livePulse 1.5s ease-in-out infinite;
}

@keyframes livePulse {

  0%,
  100% {
    transform: scale(1);
    opacity: 1;
    box-shadow: 0 0 8px rgba(255, 68, 68, 0.6);
  }

  50% {
    transform: scale(1.3);
    opacity: 0.8;
    box-shadow: 0 0 15px rgba(255, 68, 68, 0.8);
  }
}

@keyframes pulse {

  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }

  50% {
    transform: scale(1.2);
    opacity: 0.6;
  }
}

.operations-container {
  margin-top: 25px;
}

.operations-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(49, 189, 187, 0.1);
}

.operations-filters {
  display: flex;
  gap: 8px;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: #7a7a7a;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-tab:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  border-color: rgba(49, 189, 187, 0.2);
}

.filter-tab.active {
  background: linear-gradient(135deg, rgba(49, 189, 187, 0.2) 0%, rgba(49, 189, 187, 0.1) 100%);
  border-color: rgba(49, 189, 187, 0.3);
  color: #31bdbb;
}

.operations-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #a0a0a0;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(255, 68, 68, 0.1);
  border-color: rgba(255, 68, 68, 0.3);
  color: #ff4444;
}

.operations-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 500px;
  overflow-y: auto;
  padding-right: 10px;
}

.operations-list::-webkit-scrollbar {
  width: 6px;
}

.operations-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 3px;
}

.operations-list::-webkit-scrollbar-thumb {
  background: rgba(49, 189, 187, 0.3);
  border-radius: 3px;
}

.operations-list::-webkit-scrollbar-thumb:hover {
  background: rgba(49, 189, 187, 0.5);
}

.operation-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  padding: 25px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(45deg, rgba(49, 189, 187, 0.02) 0%, transparent 50%);
  border: 1px solid rgba(49, 189, 187, 0.08);
  border-radius: 18px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(8px);
  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  margin-bottom: 12px;
}

.operation-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(49, 189, 187, 0.1), transparent);
  transition: left 0.5s ease;
}

.operation-item:hover {
  transform: translateY(-4px) scale(1.01);
  border-color: rgba(49, 189, 187, 0.2);
  box-shadow:
    0 12px 30px rgba(0, 0, 0, 0.25),
    0 4px 12px rgba(49, 189, 187, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.operation-item:hover::before {
  left: 100%;
}

.operation-item.win {
  border-left: 4px solid #31bdbb;
  background:
    linear-gradient(135deg, rgba(49, 189, 187, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(45deg, rgba(49, 189, 187, 0.03) 0%, transparent 50%);
}

.operation-item.loss {
  border-left: 4px solid #ff4444;
  background:
    linear-gradient(135deg, rgba(255, 68, 68, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(45deg, rgba(255, 68, 68, 0.03) 0%, transparent 50%);
}

.operation-item.pending {
  border-left: 4px solid #ffaa00;
  background:
    linear-gradient(135deg, rgba(255, 170, 0, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(45deg, rgba(255, 170, 0, 0.03) 0%, transparent 50%);
}

.operation-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 180px;
}

.operation-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  color: #8a8a8a;
  font-weight: 500;
}

.operation-time i {
  color: #31bdbb;
  font-size: 11px;
}

.operation-trader {
  display: flex;
  align-items: center;
  gap: 12px;
}

.trader-avatar {
  position: relative;
}

.trader-status {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 10px;
  height: 10px;
  background: #31bdbb;
  border: 2px solid rgba(15, 15, 15, 0.9);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.trader-status.online {
  background: #31bdbb;
  box-shadow: 0 0 6px rgba(49, 189, 187, 0.6);
}

.trader-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.trader-name {
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}

.trader-label {
  font-family: 'Inter', sans-serif;
  font-size: 10px;
  color: #7a7a7a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.trader-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid rgba(49, 189, 187, 0.4);
  box-shadow:
    0 3px 10px rgba(49, 189, 187, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.operation-item:hover .trader-avatar img {
  transform: scale(1.05);
  box-shadow:
    0 5px 15px rgba(49, 189, 187, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
}



.operation-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-grow: 1;
  padding: 0 20px;
}

.operation-asset {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.operation-asset i {
  color: #31bdbb;
  font-size: 14px;
}

.operation-type {
  padding: 6px 12px;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 1px solid;
}

.operation-type.buy {
  background: rgba(49, 189, 187, 0.15);
  border-color: rgba(49, 189, 187, 0.3);
  color: #31bdbb;
  box-shadow: 0 2px 6px rgba(49, 189, 187, 0.2);
}

.operation-type.sell {
  background: rgba(255, 68, 68, 0.15);
  border-color: rgba(255, 68, 68, 0.3);
  color: #ff4444;
  box-shadow: 0 2px 6px rgba(255, 68, 68, 0.2);
}

.operation-amount {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #a0a0a0;
}

.operation-amount i {
  color: #31bdbb;
  font-size: 12px;
}

.operation-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  min-width: 160px;
}

.operation-result {
  text-align: right;
}

.result {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid;
  backdrop-filter: blur(5px);
}

.result-text {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.result-text strong {
  font-size: 16px;
  font-weight: 800;
}

.result-text small {
  font-size: 10px;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.result.win {
  background: rgba(49, 189, 187, 0.15);
  border-color: rgba(49, 189, 187, 0.3);
  color: #31bdbb;
  box-shadow: 0 3px 8px rgba(49, 189, 187, 0.2);
}

.result.loss {
  background: rgba(255, 68, 68, 0.15);
  border-color: rgba(255, 68, 68, 0.3);
  color: #ff4444;
  box-shadow: 0 3px 8px rgba(255, 68, 68, 0.2);
}

.result.pending {
  background: rgba(255, 170, 0, 0.15);
  border-color: rgba(255, 170, 0, 0.3);
  color: #ffaa00;
  box-shadow: 0 3px 8px rgba(255, 170, 0, 0.2);
}

.operation-actions {
  display: flex;
  gap: 6px;
}

.operation-btn {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #7a7a7a;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.operation-btn:hover {
  background: rgba(49, 189, 187, 0.1);
  border-color: rgba(49, 189, 187, 0.3);
  color: #31bdbb;
  transform: scale(1.1);
}

.no-operations {
  padding: 60px 30px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.no-operations-content {
  text-align: center;
  position: relative;
  z-index: 2;
}

.no-operations::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 250px;
  height: 250px;
  background: radial-gradient(circle, rgba(49, 189, 187, 0.08) 0%, transparent 70%);
  border-radius: 50%;
  z-index: 1;
  animation: float 4s ease-in-out infinite;
}

.no-operations-icon {
  position: relative;
  display: inline-block;
  margin-bottom: 25px;
}

.no-operations-icon i {
  font-size: 80px;
  color: #31bdbb;
  opacity: 0.6;
  text-shadow: 0 4px 12px rgba(49, 189, 187, 0.3);
  animation: iconFloat 3s ease-in-out infinite;
}

.icon-pulse {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  border: 2px solid rgba(49, 189, 187, 0.3);
  border-radius: 50%;
  animation: iconPulse 2s ease-out infinite;
}

@keyframes iconFloat {

  0%,
  100% {
    transform: translateY(0px);
  }

  50% {
    transform: translateY(-10px);
  }
}

@keyframes iconPulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.7;
  }

  100% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0;
  }
}

.no-operations-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.no-operations-text {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #a0a0a0;
  margin-bottom: 30px;
  line-height: 1.5;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
}



.start-operations-btn {
  padding: 18px 40px;
  background: linear-gradient(135deg, #31bdbb 0%, #1e9c9a 50%, #31bdbb 100%);
  border: 2px solid rgba(49, 189, 187, 0.4);
  border-radius: 18px;
  color: white;
  font-family: 'Poppins', sans-serif;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow:
    0 10px 25px rgba(49, 189, 187, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.start-operations-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
  transition: left 0.6s;
}

.start-operations-btn:hover::before {
  left: 100%;
}

.btn-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, #31bdbb, #1e9c9a);
  border-radius: 20px;
  z-index: -1;
  opacity: 0;
  transition: opacity 0.3s;
  filter: blur(8px);
}

.start-operations-btn:hover {
  transform: translateY(-6px) scale(1.05);
  box-shadow:
    0 15px 40px rgba(49, 189, 187, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  border-color: rgba(49, 189, 187, 0.6);
}

.start-operations-btn:hover .btn-glow {
  opacity: 0.6;
}

.start-operations-btn:active {
  transform: translateY(-3px) scale(1.02);
  transition: all 0.1s;
}

/* Configuration Modal */
.config-modal {
  width: 90%;
  max-width: 600px;
  background: linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25px 30px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.modal-title {
  font-family: 'Poppins', sans-serif;
  font-size: 22px;
  font-weight: 600;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-title i {
  color: #31bdbb;
}

.close-btn {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: #8a8a8a;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 68, 68, 0.2);
  border-color: rgba(255, 68, 68, 0.4);
  color: #ff4444;
  transform: rotate(90deg);
}

.modal-body {
  padding: 30px;
  max-height: 70vh;
  overflow-y: auto;
}

.config-section {
  margin-bottom: 30px;
}

.config-title {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #31bdbb;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(49, 189, 187, 0.2);
}

.config-item {
  margin-bottom: 20px;
}

.config-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #a0a0a0;
  margin-bottom: 10px;
}

.config-label i {
  color: #31bdbb;
  font-size: 14px;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 5px 15px;
  transition: all 0.3s ease;
}

.input-group:focus-within {
  border-color: rgba(49, 189, 187, 0.4);
  background: rgba(255, 255, 255, 0.08);
}

.currency {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #31bdbb;
}

.config-input {
  flex: 1;
  background: transparent;
  border: none;
  color: #fff;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 500;
  outline: none;
  padding: 10px 0;
}

.config-hint {
  display: block;
  margin-top: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  color: #5a5a5a;
  font-style: italic;
}

.toggle-group {
  display: flex;
  align-items: center;
  gap: 15px;
}

.toggle {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 34px;
  transition: all 0.3s ease;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 4px;
  bottom: 4px;
  background: #666;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.toggle input:checked+.toggle-slider {
  background: rgba(49, 189, 187, 0.3);
}

.toggle input:checked+.toggle-slider:before {
  transform: translateX(24px);
  background: #31bdbb;
}

.toggle-label {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #a0a0a0;
}

.select-wrapper {
  position: relative;
}

.select-wrapper::after {
  content: '\f078';
  font-family: 'Font Awesome 5 Free';
  font-weight: 900;
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #31bdbb;
  pointer-events: none;
  font-size: 12px;
  transition: all 0.3s ease;
}

.select-wrapper:hover::after {
  transform: translateY(-50%) rotate(-90deg);
}

.config-select {
  width: 100%;
  padding: 10px 15px;
  background: rgba(15, 15, 15, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  outline: none;
  cursor: pointer;
  transition: all 0.3s ease;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.config-select:hover {
  border-color: rgba(49, 189, 187, 0.3);
  background: rgba(20, 20, 20, 0.8);
}

.config-select:focus {
  border-color: rgba(49, 189, 187, 0.5);
  background: rgba(25, 25, 25, 0.9);
  box-shadow: 0 0 0 3px rgba(49, 189, 187, 0.15);
}

.config-select option {
  background: #1a1a1a;
  padding: 10px;
  font-size: 14px;
}

.modal-footer {
  padding: 20px 30px;
  background: rgba(255, 255, 255, 0.03);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.save-btn,
.cancel-btn {
  padding: 12px 24px;
  border-radius: 10px;
  border: none;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.save-btn {
  background: linear-gradient(135deg, #31bdbb 0%, #1e9c9a 100%);
  color: white;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(49, 189, 187, 0.3);
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #a0a0a0;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

/* Deposit Modal */
.deposit-modal {
  width: 90%;
  max-width: 1200px;
  background: linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
}

.deposit-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  color: #fff;
  z-index: 5;
}

.deposit-loading .loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top-color: #31bdbb;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.deposit-loading span {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  color: #a0a0a0;
}

.deposit-iframe {
  display: block;
  width: 100%;
  height: 700px;
  border: none;
  background: #000;
}

/* Animations */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Operation List Transitions */
.operation-list-enter-active,
.operation-list-leave-active {
  transition: all 0.3s ease;
}

.operation-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.operation-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.operation-list-move {
  transition: transform 0.3s ease;
}

/* Modal Transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

.modal-fade-enter-from {
  opacity: 0;
}

.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .config-modal,
.modal-fade-leave-to .config-modal,
.modal-fade-enter-from .deposit-modal,
.modal-fade-leave-to .deposit-modal {
  transform: scale(0.9);
}

/* Responsividade */
@media (max-width: 1200px) {
  .strategy-details {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .copy-trading-dashboard {
    padding: 0;
  }

  .dashboard-header {
    padding: 12px 15px;
  }

  .header-content {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
  }

  .brand-section {
    flex: 1;
    min-width: 0;
  }

  .brand-title {
    font-size: 18px;
  }

  .brand-subtitle {
    font-size: 11px;
    display: none;
  }

  .header-actions {
    flex-shrink: 0;
  }

  .balance-card {
    transform: scale(0.85);
    transform-origin: right center;
  }

  .balance-content {
    padding: 8px 12px;
    gap: 8px;
  }

  .balance-label {
    font-size: 9px;
  }

  .balance-value {
    font-size: 16px;
  }

  .balance-content i {
    font-size: 10px;
  }

  .balance-dropdown {
    min-width: 160px;
    right: 0;
  }

  .status-container {
    flex-direction: column;
    gap: 15px;
  }

  .status-stats {
    width: 100%;
    justify-content: space-around;
  }

  .strategy-header {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }

  .strategy-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .strategy-details {
    grid-template-columns: 1fr;
  }

  /* Operations Section Mobile */
  .operations-section {
    padding: 25px 20px;
  }

  .section-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .live-controls {
    width: 100%;
    justify-content: space-between;
  }

  .operations-stats {
    gap: 10px;
  }

  .stat-mini {
    min-width: 50px;
    padding: 6px 8px;
  }

  .stat-mini-value {
    font-size: 14px;
  }

  .operations-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .operations-filters {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 5px;
    gap: 6px;
  }

  .filter-tab {
    white-space: nowrap;
    padding: 6px 12px;
    font-size: 11px;
  }

  .operations-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .operation-item {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
    padding: 20px;
  }

  .operation-left {
    min-width: auto;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
  }

  .operation-trader {
    gap: 8px;
  }

  .trader-avatar img {
    width: 35px;
    height: 35px;
  }

  .trader-name {
    font-size: 12px;
  }

  .operation-center {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0;
    gap: 15px;
  }

  .operation-asset {
    font-size: 14px;
  }

  .operation-type {
    padding: 4px 8px;
    font-size: 10px;
  }

  .operation-amount {
    font-size: 12px;
  }

  .operation-right {
    min-width: auto;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
  }

  .result {
    padding: 6px 10px;
    font-size: 12px;
  }

  .result-text strong {
    font-size: 14px;
  }

  .result-text small {
    font-size: 9px;
  }

  .operation-btn {
    width: 28px;
    height: 28px;
    font-size: 11px;
  }

  .config-modal,
  .deposit-modal {
    width: 95%;
    margin: 10px;
  }

  .modal-header {
    padding: 20px;
  }

  .modal-body {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .brand-section {
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }

  .brand-logo {
    width: 35px;
    height: 35px;
  }

  .brand-subtitle {
    display: none !important;
  }

  .balance-card {
    transform: scale(0.75);
  }

  .balance-content {
    padding: 6px 10px;
  }

  .balance-label {
    font-size: 8px;
  }

  .balance-value {
    font-size: 14px;
  }

  .balance-dropdown {
    min-width: 140px;
  }

  .dropdown-item {
    padding: 8px 12px;
    font-size: 12px;
  }

  .strategy-avatar img {
    width: 80px;
    height: 80px;
  }

  .strategy-hero {
    padding: 25px;
  }

  .strategy-stats {
    grid-template-columns: 1fr;
  }

  .strategy-name {
    font-size: 24px;
  }

  .copy-strategy-btn,
  .stop-strategy-btn {
    padding: 15px 30px;
    font-size: 16px;
    min-width: 240px;
  }

  /* Operations Section 480px */
  .operations-section {
    padding: 20px 15px;
  }

  .section-title {
    font-size: 20px;
  }

  .section-title i {
    font-size: 18px;
  }

  .section-subtitle {
    font-size: 12px;
  }

  .live-indicator {
    padding: 6px 12px;
    font-size: 10px;
  }

  .live-dot {
    width: 8px;
    height: 8px;
  }

  .operations-stats {
    flex-direction: column;
    gap: 8px;
  }

  .stat-mini {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
    padding: 8px 12px;
  }

  .operation-item {
    padding: 15px;
    gap: 12px;
  }

  .operation-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .operation-time {
    font-size: 11px;
  }

  .trader-name {
    font-size: 11px;
  }

  .trader-label {
    font-size: 9px;
  }

  .operation-center {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .operation-asset {
    font-size: 13px;
  }

  .operation-type {
    padding: 3px 6px;
    font-size: 9px;
  }

  .operation-amount {
    font-size: 11px;
  }

  .operation-right {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .result {
    padding: 4px 8px;
    font-size: 11px;
  }

  .result-text strong {
    font-size: 12px;
  }

  .result-text small {
    font-size: 8px;
  }

  .no-operations {
    padding: 40px 20px;
    min-height: 200px;
  }

  .no-operations-icon i {
    font-size: 60px;
  }

  .no-operations-title {
    font-size: 20px;
  }

  .no-operations-text {
    font-size: 14px;
  }

  .start-operations-btn {
    padding: 14px 28px;
    font-size: 16px;
    gap: 8px;
  }

  .stat-item {
    padding: 10px 5px;
  }

  .stat-label {
    font-size: 10px;
  }

  .stat-value {
    font-size: 14px;
  }

  .stop-button {
    padding: 8px 16px;
    font-size: 12px;
  }

  .deposit-iframe {
    height: 550px;
  }
}

/* Estilo para botões desabilitados */
.disabled {
  opacity: 0.5;
  cursor: not-allowed !important;
  pointer-events: none;
}

.settings-icon-btn.disabled {
  background: rgba(255, 255, 255, 0.05) !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
  box-shadow: none !important;
}

.dropdown-item.disabled {
  color: rgba(255, 255, 255, 0.4) !important;
  background: transparent !important;
}
</style>