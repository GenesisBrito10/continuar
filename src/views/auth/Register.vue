<template>
  <div class="register-page">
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
    
    <div class="register-form-section">
      <div class="form-container">
        <div class="logo-container">
          <img src="@/assets/logo.png" alt="Logo" class="form-logo" />
        </div>
        
        <div class="form-header">
          <h1 class="form-title">
            Criar sua conta
            <span class="title-emoji">🚀</span>
          </h1>
          <p class="form-subtitle">Preencha os dados abaixo para começar</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="register-form">
          <!-- Campo Nome -->
          <div class="form-field">
            <div class="field-label">
              <i class="fas fa-user"></i>
              <span>Nome Completo</span>
            </div>
            <div class="field-input-wrapper">
              <input 
                type="text"
                v-model="fullName"
                placeholder="Digite seu nome completo"
                required
                :disabled="isLoading"
                class="field-input"
                @focus="activeField = 'name'"
                @blur="activeField = null"
                :class="{ 'active': activeField === 'name' }"
              />
              <div class="field-underline" :class="{ 'active': activeField === 'name' }"></div>
            </div>
            <span class="field-hint">Como aparece no seu documento</span>
          </div>

          <!-- Campo E-mail -->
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
            <span class="field-hint">Será usado para fazer login</span>
          </div>

          <!-- Campo Telefone -->
          <div class="form-field">
            <div class="field-label">
              <i class="fas fa-phone"></i>
              <span>Telefone</span>
            </div>
            <div class="field-input-wrapper">
              <input 
                type="tel"
                v-model="phone"
                placeholder="(00) 00000-0000"
                @input="formatPhone($event.target)"
                required
                :disabled="isLoading"
                class="field-input"
                @focus="activeField = 'phone'"
                @blur="activeField = null"
                :class="{ 'active': activeField === 'phone' }"
              />
              <div class="field-underline" :class="{ 'active': activeField === 'phone' }"></div>
            </div>
            <span class="field-hint">WhatsApp de preferência</span>
          </div>

          <!-- Campo Senha -->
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
            <span class="field-hint">Mínimo de 8 caracteres</span>
          </div>

          <!-- Checkbox de Termos -->
          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="termsAccepted" required />
              <span class="checkbox-custom"></span>
              <span>Concordo com os <a href="#" class="terms-link">Termos de Uso</a> e <a href="#" class="terms-link">Política de Privacidade</a></span>
            </label>
          </div>

          <!-- Botão de Submit -->
          <button type="submit" class="submit-button" :disabled="isLoading || !termsAccepted">
            <span v-if="!isLoading" class="button-content">
              <span>Criar Conta</span>
              <i class="fas fa-user-plus"></i>
            </span>
            <span v-else class="button-loading">
              <span class="spinner"></span>
              <span>Criando conta...</span>
            </span>
          </button>
        </form>

        <!-- Divisor -->
        <div class="divider">
          <span>já tem uma conta?</span>
        </div>

        <!-- Botão de Login -->
        <div class="alternative-actions">
          <button class="alt-button login-button" @click="goToLogin" :disabled="isLoading">
            <i class="fas fa-arrow-left"></i>
            <span>Voltar para o Login</span>
          </button>
        </div>

        <!-- Footer -->
        <div class="form-footer">
          <p>Seus dados estão seguros conosco</p>
          <div class="footer-links">
            <a href="#">Central de Ajuda</a>
            <span>•</span>
            <a href="#">Suporte</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Register',
  data() {
    return {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      showPassword: false,
      termsAccepted: false,
      isLoading: false,
      activeField: null,
      notification: {
        show: false,
        type: 'info',
        title: '',
        message: '',
        autoClose: true,
        duration: 5000
      },
      notificationTimer: null,
      cpf: '',
      birthDate: ''
    }
  },
  methods: {
    async handleSubmit() {
      if (!this.termsAccepted) {
        this.showNotification('warning', 'Atenção', 'Você precisa aceitar os termos de uso', 3000);
        return;
      }

      try {
        this.isLoading = true;
        
        // Preparar dados para envio
        const [firstName, ...lastNameParts] = this.fullName.trim().split(' ');
        const lastName = lastNameParts.join(' ') || firstName;
        
        // Importar função de cookies
        const { getAffiliateCookies } = await import('@/utils/cookies');
        
        const response = await fetch('https://router-atriun.eaglecopy.com.br/api/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Cookie': getAffiliateCookies()
          },
          body: JSON.stringify({
            identifier: this.email,
            password: this.password,
            first_name: firstName,
            last_name: lastName,
            country_id: 30, // Brasil
            timezone: 'America/Sao_Paulo'
          })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          this.showNotification(
            'success',
            'Conta criada com sucesso!',
            'Redirecionando para o login...',
            3000
          );
          
          setTimeout(() => {
            this.$router.push('/login');
          }, 2000);
        } else {
          let errorMessage = 'Erro ao criar conta';
          
          if (data.message) {
            errorMessage = data.message;
          } else if (data.error) {
            errorMessage = typeof data.error === 'string' ? data.error : data.error.message || 'Erro ao criar conta';
          }
          
          this.showNotification('error', 'Erro no Cadastro', errorMessage, 6000);
        }
      } catch (error) {
        console.error('Erro:', error);
        this.showNotification(
          'error',
          'Erro de Conexão',
          'Erro ao conectar com o servidor. Tente novamente.',
          6000
        );
      } finally {
        this.isLoading = false;
      }
    },
    
    formatPhone(input) {
      let value = input.value.replace(/\D/g, '');
      if (value.length <= 11) {
        value = value.replace(/^(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      }
      input.value = value;
      this.phone = value;
    },
    
    formatCPF(input) {
      let value = input.value.replace(/\D/g, '');
      if (value.length <= 11) {
        value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
      }
      input.value = value;
      this.cpf = value;
    },
    
    goToLogin() {
      this.$router.push('/auth/login');
    },
    
    showNotification(type, title, message, duration = 5000) {
      if (this.notificationTimer) {
        clearTimeout(this.notificationTimer);
      }
      
      this.notification = {
        show: true,
        type,
        title,
        message,
        autoClose: duration > 0,
        duration
      };
      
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

.register-page {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
  overflow: hidden;
  align-items: center;
  justify-content: center;
}

/* Seção do Formulário Centralizada */
.register-form-section {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.form-container {
  width: 100%;
  max-width: 520px;
  animation: fadeInUp 0.8s ease-out;
  padding: 40px;
  border-radius: 20px;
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

/* Cabeçalho do Formulário */
.form-header {
  text-align: center;
  margin-bottom: 35px;
}

.form-title {
  font-family: 'Poppins', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.title-emoji {
  font-size: 26px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.form-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  color: #8a8a8a;
  line-height: 1.6;
}

/* Formulário */
.register-form {
  margin-bottom: 25px;
}

/* Campos do Formulário */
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

/* Opções do Formulário (Checkbox de Termos) */
.form-options {
  display: flex;
  justify-content: flex-start;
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
  flex-shrink: 0;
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

.terms-link {
  color: #31bdbb;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.terms-link:hover {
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
  background: transparent;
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

  .alternative-actions {
    flex-direction: column;
  }
  
  .notification {
    top: 10px;
    left: 10px;
    right: 10px;
    min-width: unset;
    max-width: unset;
  }
}

@media (max-width: 480px) {
  .register-form-section {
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

  .form-title {
    font-size: 20px;
    flex-direction: column;
  }
  
  .title-emoji {
    font-size: 22px;
  }
}
</style> 