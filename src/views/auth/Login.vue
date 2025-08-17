<template>
  <div class="login-page">
    <!-- Sistema de Notificações -->
    <transition name="notification-slide">
      <div v-if="notification.show" 
           :class="['notification', `notification-${notification.type}`]">
        <div class="notification-content">
          <div class="notification-icon">
            <i v-if="notification.type === 'success'" class="fas fa-check-circle"></i>
            <i v-else-if="notification.type === 'error'" class="fas fa-exclamation-circle"></i>
            <i v-else-if="notification.type === 'warning'" class="fas fa-exclamation-triangle"></i>
            <i v-else class="fas fa-info-circle"></i>
      </div>
          <div class="notification-body">
            <h4 class="notification-title">{{ notification.title }}</h4>
            <p class="notification-message">{{ notification.message }}</p>
          </div>
          <button @click="closeNotification" class="notification-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="notification-progress" v-if="notification.autoClose">
          <div class="notification-progress-bar" 
               :style="{ animationDuration: notification.duration + 'ms' }"></div>
        </div>
      </div>
    </transition>
    
    <div class="login-form-section">
      <div class="form-container">
        <div class="logo-container">
          <img src="@/assets/logo.png" alt="Logo" class="form-logo" />
        </div>

        <div class="form-header">
          <h1 class="form-title">
            Que bom ter você de volta!
            <span class="title-emoji">👋</span>
          </h1>
          <p class="form-subtitle">Entre com suas credenciais da Atriun para continuar</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-field">
            <div class="field-label">
              <i class="fas fa-at"></i>
              <span>Endereço de E-mail</span>
            </div>
            <div class="field-input-wrapper">
            <input 
              type="email" 
              v-model="email" 
                placeholder="Digite seu e-mail"
              required
              :disabled="isLoading"
                class="field-input"
                @focus="activeField = 'email'"
                @blur="activeField = null"
                :class="{ 'active': activeField === 'email' }"
            />
              <div class="field-underline" :class="{ 'active': activeField === 'email' }"></div>
          </div>
        </div>

          <div class="form-field">
            <div class="field-label">
              <i class="fas fa-key"></i>
              <span>Senha de Acesso</span>
            </div>
            <div class="field-input-wrapper">
            <input 
              :type="showPassword ? 'text' : 'password'" 
              v-model="password"
                placeholder="Digite sua senha"
              required
              :disabled="isLoading"
                class="field-input with-toggle"
                @focus="activeField = 'password'"
                @blur="activeField = null"
                :class="{ 'active': activeField === 'password' }"
            />
              <button 
                type="button"
                class="toggle-password"
              @click="showPassword = !showPassword"
                :disabled="isLoading"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
              <div class="field-underline" :class="{ 'active': activeField === 'password' }"></div>
          </div>
        </div>



          <button type="submit" class="submit-button" :disabled="isLoading">
            <span v-if="!isLoading" class="button-content">
              <span>Acessar Plataforma</span>
              <i class="fas fa-arrow-right"></i>
            </span>
            <span v-else class="button-loading">
              <span class="spinner"></span>
              <span>Conectando...</span>
          </span>
        </button>
      </form>






        <div class="form-footer">
          <p>Ainda não tem uma conta?</p>
          <div class="footer-links">
            <a href="#" @click="goToRegister">Criar conta</a>
          </div>
        </div>
          
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    return {
      email: '',
      password: '',
      showPassword: false,
      isLoading: false,
      activeField: null,
      rememberMe: false,
      notification: {
        show: false,
        type: 'info', // success, error, warning, info
        title: '',
        message: '',
        autoClose: true,
        duration: 5000
      },
      notificationTimer: null
    }
  },
  mounted() {
    // Tentar preencher os campos com dados salvos
    const ssid = localStorage.getItem('ssid');
    
    if (ssid) {
      this.ssid = ssid;
    }
  },
  methods: {
    async handleLogin() {
      try {
        this.isLoading = true;
        
        const response = await fetch('https://router-atriun.eaglecopy.com.br/api/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            identifier: this.email,
            password: this.password 
          })
        });
        
        const data = await response.json();
        console.log(data);
        
        if (response.ok) {
          // Salvar credenciais no localStorage se rememberMe estiver marcado
          localStorage.setItem('ssid', data.ssid);
          localStorage.setItem('email', this.email);
          localStorage.setItem('password', this.password);

          // Mostrar notificação de sucesso
          this.showNotification(
            'success',
            'Login realizado com sucesso!',
            `Bem-vindo de volta${data.user?.first_name ? ', ' + data.user.first_name : ''}!`,
            3000
          );

          // Aguardar um pouco antes de redirecionar
          setTimeout(() => {
            this.$router.push('/home');
          }, 2000);
          
          this.isLoading = false;

        } else {
          // Extrair mensagem de erro específica
          let errorMessage = 'Erro ao fazer login';
          
          if (data.message) {
            errorMessage = data.message;
          } else if (data.error) {
            if (typeof data.error === 'string') {
              errorMessage = data.error;
            } else if (data.error.message) {
              errorMessage = data.error.message;
            } else if (data.error.error) {
              errorMessage = data.error.error;
            }
          } else if (data.errors) {
            // Se houver múltiplos erros, pegar o primeiro
            const firstError = Object.values(data.errors)[0];
            if (Array.isArray(firstError)) {
              errorMessage = firstError[0];
            } else {
              errorMessage = firstError;
            }
          }

          // Traduzir mensagens comuns de erro
          const errorTranslations = {
            'Invalid credentials': 'E-mail ou senha incorretos',
            'User not found': 'Usuário não encontrado',
            'Invalid password': 'Senha incorreta',
            'Account locked': 'Conta bloqueada temporariamente',
            'Too many attempts': 'Muitas tentativas. Tente novamente mais tarde',
            'Invalid email': 'E-mail inválido',
            'Network error': 'Erro de conexão. Verifique sua internet'
          };

          // Verificar se há tradução disponível
          for (const [key, value] of Object.entries(errorTranslations)) {
            if (errorMessage.toLowerCase().includes(key.toLowerCase())) {
              errorMessage = value;
              break;
            }
          }

          // Mostrar notificação de erro
          this.showNotification(
            'error',
            'Falha no Login',
            errorMessage,
            6000
          );
          
          this.isLoading = false;
        }
      } catch (error) {
        console.error('Erro na requisição:', error);
        
        let errorMessage = 'Erro ao conectar com o servidor';
        
        // Verificar tipo de erro
        if (error.message === 'Failed to fetch') {
          errorMessage = 'Erro de conexão. Verifique se o servidor está rodando';
        } else if (error.message.includes('NetworkError')) {
          errorMessage = 'Erro de rede. Verifique sua conexão com a internet';
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        this.showNotification(
          'error',
          'Erro de Conexão',
          errorMessage,
          6000
        );
        
        this.isLoading = false;
      }
    },
    goToRegister() {
      if (!this.isLoading) {
        this.$router.push('/auth/register');
      }
    },
    openHelp() {
      if (!this.isLoading) {
        window.open('https://trade.atriunbroker.finance/support', '_blank');
      }
    },
    showNotification(type, title, message, duration = 5000) {
      // Limpar timer anterior se existir
      if (this.notificationTimer) {
        clearTimeout(this.notificationTimer);
      }
      
      // Configurar nova notificação
      this.notification = {
        show: true,
        type,
        title,
        message,
        autoClose: duration > 0,
        duration
      };
      
      // Auto fechar após o tempo especificado
      if (duration > 0) {
        this.notificationTimer = setTimeout(() => {
          this.closeNotification();
        }, duration);
      }
    },
    closeNotification() {
      this.notification.show = false;
      if (this.notificationTimer) {
        clearTimeout(this.notificationTimer);
        this.notificationTimer = null;
      }
    }
  },
  head: {
    link: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Roboto:wght@400;500&display=swap' }
    ]
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.login-page {
        display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
  overflow: hidden;
        align-items: center;
        justify-content: center;
}

/* Seção do Formulário Centralizada */
.login-form-section {
  width: 100%;
        display: flex;
        align-items: center;
  justify-content: center;
  padding: 40px;
}

.form-container {
  width: 100%;
  max-width: 460px;
  animation: fadeInUp 0.8s ease-out;
  /* background: rgba(15, 15, 15, 0.8); */
  padding: 40px;
  border-radius: 20px;
  /* box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(49, 189, 187, 0.1); */
  /* border: 1px solid rgba(49, 189, 187, 0.2); */
}

@keyframes fadeInUp {
  from {
        opacity: 0;
        transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Logo do Formulário */
.logo-container {
        display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 40px;
  animation: fadeInUp 0.6s ease-out;
}

.form-logo {
  width: 180px;
  height: auto;
  filter: drop-shadow(0 8px 20px rgba(49, 189, 187, 0.4));
  transition: transform 0.3s ease;
}

.form-logo:hover {
  transform: scale(1.05);
}

/* Indicador de Progresso */
.progress-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.02);
        border-radius: 12px;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.step-number {
  width: 36px;
  height: 36px;
  border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
}

.progress-step.active .step-number {
  background: rgba(49, 189, 187, 0.1);
  border-color: #31bdbb;
  color: #31bdbb;
  box-shadow: 0 0 20px rgba(49, 189, 187, 0.3);
}

.step-label {
  font-size: 12px;
  color: #666;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
}

.progress-step.active .step-label {
  color: #31bdbb;
}

.progress-line {
  flex: 1;
  height: 2px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0 15px;
  margin-bottom: 20px;
}

/* Cabeçalho do Formulário */
.form-header {
        text-align: center;
  margin-bottom: 35px;
}

.form-title {
  font-family: 'Poppins', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.title-emoji {
  font-size: 28px;
  animation: wave 1.5s infinite;
  transform-origin: 70% 70%;
}

@keyframes wave {
  0% { transform: rotate(0deg); }
  10% { transform: rotate(14deg); }
  20% { transform: rotate(-8deg); }
  30% { transform: rotate(14deg); }
  40% { transform: rotate(-4deg); }
  50% { transform: rotate(10deg); }
  60% { transform: rotate(0deg); }
  100% { transform: rotate(0deg); }
}

.form-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  color: #8a8a8a;
  line-height: 1.6;
}

/* Campos do Formulário */
.login-form {
        margin-bottom: 25px;
}

.form-field {
  margin-bottom: 25px;
}

.field-label {
              display: flex;
              align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: #b0b0b0;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
}

.field-label i {
  color: #31bdbb;
  font-size: 14px;
}

.field-input-wrapper {
  position: relative;
}

.field-input {
              width: 100%;
  padding: 16px 18px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: #ffffff;
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  transition: all 0.3s ease;
  outline: none;
}

.field-input.with-toggle {
  padding-right: 50px;
}

.field-input:focus {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(49, 189, 187, 0.5);
  box-shadow: 0 0 0 3px rgba(49, 189, 187, 0.1);
}

.field-input.active {
  border-color: #31bdbb;
}

.field-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.field-input::placeholder {
  color: #5a5a5a;
}

.field-underline {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%) scaleX(0);
        width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #31bdbb, transparent);
  transition: transform 0.3s ease;
  border-radius: 2px;
}

.field-underline.active {
  transform: translateX(-50%) scaleX(1);
}

.toggle-password {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
        border: none;
  color: #6a6a6a;
  cursor: pointer;
  padding: 5px;
  transition: color 0.3s ease;
}

.toggle-password:hover {
  color: #31bdbb;
}

.toggle-password:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.field-hint {
        display: block;
  margin-top: 6px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  color: #5a5a5a;
}

/* Opções do Formulário */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  color: #b0b0b0;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  user-select: none;
}

.remember-me input[type="checkbox"] {
  display: none;
}

.checkbox-custom {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  position: relative;
  transition: all 0.3s ease;
}

.remember-me input[type="checkbox"]:checked + .checkbox-custom {
  background: #31bdbb;
  border-color: #31bdbb;
}

.remember-me input[type="checkbox"]:checked + .checkbox-custom::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.forgot-password {
  color: #31bdbb;
  text-decoration: none;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  transition: opacity 0.3s ease;
}

.forgot-password:hover {
  opacity: 0.8;
  text-decoration: underline;
}

/* Botão de Submit */
.submit-button {
  width: 100%;
  padding: 18px;
  background: linear-gradient(135deg, #31bdbb 0%, #31bdbb 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.submit-button::before {
  content: '';
        position: absolute;
        top: 0;
  left: -100%;
        width: 100%;
        height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.submit-button:hover::before {
  left: 100%;
}

.submit-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(49, 189, 187, 0.3);
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.button-content {
        display: flex;
  align-items: center;
        justify-content: center;
  gap: 10px;
}

.button-loading {
  display: flex;
        align-items: center;
  justify-content: center;
  gap: 10px;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

          @keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Sistema de Notificações */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 350px;
  max-width: 500px;
  background: linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 100%);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 0, 0, 0.3);
  z-index: 9999;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.notification-content {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  gap: 15px;
}

.notification-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 20px;
}

.notification-success .notification-icon {
  background: rgba(49, 189, 187, 0.15);
  color: #31bdbb;
}

.notification-error .notification-icon {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.notification-warning .notification-icon {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}

.notification-info .notification-icon {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.notification-body {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 4px 0;
  line-height: 1.4;
}

.notification-message {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
  line-height: 1.5;
  word-wrap: break-word;
}

.notification-close {
  flex-shrink: 0;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.notification-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.notification-progress {
  height: 3px;
  background: rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

.notification-progress-bar {
  height: 100%;
  background: currentColor;
  animation: progress-countdown linear forwards;
  transform-origin: left;
}

.notification-success .notification-progress-bar {
  background: #31bdbb;
}

.notification-error .notification-progress-bar {
  background: #ef4444;
}

.notification-warning .notification-progress-bar {
  background: #fbbf24;
}

.notification-info .notification-progress-bar {
  background: #3b82f6;
}

@keyframes progress-countdown {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

/* Animações de entrada e saída */
.notification-slide-enter-active,
.notification-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.notification-slide-enter-from {
  transform: translateX(120%);
  opacity: 0;
}

.notification-slide-leave-to {
  transform: translateX(120%);
  opacity: 0;
}

/* Responsividade para notificações */
@media (max-width: 640px) {
  .notification {
    top: 10px;
    left: 10px;
    right: 10px;
    min-width: unset;
    max-width: unset;
  }
}

/* Animações para SweetAlert2 (mantidas por compatibilidade) */
@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10% {
    transform: translateX(-10px);
  }
  20% {
    transform: translateX(10px);
  }
  30% {
    transform: translateX(-10px);
  }
  40% {
    transform: translateX(10px);
  }
  50% {
    transform: translateX(-5px);
  }
  60% {
    transform: translateX(5px);
  }
  70% {
    transform: translateX(-2px);
  }
  80% {
    transform: translateX(2px);
  }
  90% {
    transform: translateX(0);
  }
}

.animated {
  animation-duration: 0.5s;
  animation-fill-mode: both;
}

.animated.fadeInDown {
  animation-name: fadeInDown;
}

.animated.shake {
  animation-name: shake;
  animation-duration: 0.8s;
}

/* Divisor */
.divider {
  text-align: center;
  margin: 30px 0;
  position: relative;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
}

.divider span {
  position: relative;
  background: #0d0d0d;
  padding: 0 20px;
  color: #5a5a5a;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
}

/* Botões Alternativos */
.alternative-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
}

.alt-button {
  flex: 1;
  padding: 14px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #b0b0b0;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.alt-button:hover {
  border-color: rgba(49, 189, 187, 0.5);
  color: #31bdbb;
  background: rgba(49, 189, 187, 0.05);
}

.alt-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.alt-button i {
  font-size: 16px;
}

/* Footer */
.form-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.form-footer p {
  color: #5a5a5a;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  margin-bottom: 8px;
}

.footer-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.footer-links a {
  color: #8a8a8a;
  text-decoration: none;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: #31bdbb;
}

.footer-links span {
  color: #3a3a3a;
}

/* Responsividade */
@media (max-width: 768px) {
  .form-container {
    padding: 30px;
    max-width: 100%;
    margin: 0 20px;
  }

  .form-title {
    font-size: 24px;
  }

  .form-logo {
    width: 150px;
  }

  .logo-container {
    margin-bottom: 30px;
  }

  .progress-indicator {
  padding: 15px;
  }

  .step-label {
    font-size: 11px;
  }

  .alternative-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .login-form-section {
    padding: 20px;
  }

  .form-container {
    padding: 25px;
    border-radius: 15px;
  }

  .form-logo {
    width: 120px;
  }

  .logo-container {
    margin-bottom: 25px;
  }

  .form-options {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .form-title {
    font-size: 20px;
    flex-direction: column;
  }

  .progress-indicator {
    display: none; /* Esconde o indicador de progresso em telas muito pequenas */
  }
}
</style>
