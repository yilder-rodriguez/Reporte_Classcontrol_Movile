import { Capacitor } from '@capacitor/core';
import { AccessControl, BiometryType, NativeBiometric } from '@capgo/capacitor-native-biometric';

(() => {
  if (!Capacitor.isNativePlatform()) return;

  const server = 'com.classcontrol.reportes';
  const $ = (selector) => document.querySelector(selector);
  let pendingCredentials = null;
  let saveTimeout = null;

  function message(text, type = 'info') {
    const box = $('#auth-msg');
    if (!box) return;
    box.className = `alert alert-${type}`;
    box.textContent = text;
  }

  function installLoginControls() {
    const form = $('#form-login');
    const submit = form?.querySelector('button[type="submit"]');
    const password = $('#login-pass');
    if (!form || !submit || !password || $('#mobile-biometric-controls')) return;

    const controls = document.createElement('div');
    controls.id = 'mobile-biometric-controls';
    controls.innerHTML = `
      <label class="form-check d-flex align-items-start gap-2 mt-3 mb-3">
        <input id="remember-biometric" class="form-check-input mt-1" type="checkbox">
        <span class="form-check-label">Guardar acceso seguro y habilitar huella en este dispositivo</span>
      </label>
      <button id="login-biometric" class="btn btn-outline-primary btn-lg w-100 d-none" type="button">
        <i class="bi bi-shield-lock me-2" aria-hidden="true"></i><span id="login-biometric-label">Entrar con biometría</span>
      </button>
      <button id="forget-biometric" class="btn btn-link btn-sm w-100 d-none" type="button">Quitar acceso guardado</button>`;
    submit.insertAdjacentElement('afterend', controls);

    const formStyle = document.createElement('style');
    formStyle.textContent = `#mobile-biometric-controls .form-check-input{width:1.1em;height:1.1em}#login-biometric{border-width:2px}`;
    document.head.append(formStyle);

    form.addEventListener('submit', () => {
      const remember = $('#remember-biometric')?.checked;
      const email = $('#login-email')?.value.trim();
      const secret = password.value;
      pendingCredentials = remember && email && secret ? { username: email, password: secret } : null;
      clearTimeout(saveTimeout);
      if (pendingCredentials) {
        saveTimeout = setTimeout(() => { pendingCredentials = null; }, 30000);
      }
    }, true);

    $('#login-biometric').addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const credentials = await NativeBiometric.getSecureCredentials({
          server,
          reason: 'Confirma tu identidad para entrar a ClassControl',
          title: 'Entrar a ClassControl',
          subtitle: 'Acceso protegido',
          negativeButtonText: 'Cancelar'
        });
        $('#login-email').value = credentials.username;
        password.value = credentials.password;
        $('#remember-biometric').checked = false;
        form.requestSubmit();
      } catch (error) {
        if (![16, 15, 17].includes(Number(error?.code))) {
          message('No se pudo validar la huella. Puedes entrar con tu correo y contraseña.', 'warning');
        }
      } finally {
        button.disabled = false;
      }
    });

    $('#forget-biometric').addEventListener('click', async () => {
      try {
        await NativeBiometric.deleteCredentials({ server });
        $('#login-biometric').classList.add('d-none');
        $('#forget-biometric').classList.add('d-none');
        $('#remember-biometric').checked = false;
        message('Se quitó el acceso guardado de este dispositivo.', 'success');
      } catch {
        message('No se pudo quitar el acceso guardado. Intenta de nuevo.', 'danger');
      }
    });

    Promise.all([
      NativeBiometric.isCredentialsSaved({ server }),
      NativeBiometric.isAvailable({ useFallback: false })
    ]).then(([{ isSaved }, availability]) => {
      const biometricButton = $('#login-biometric');
      const forgetButton = $('#forget-biometric');
      const rememberOption = $('#remember-biometric')?.closest('label');
      const label = $('#login-biometric-label');
      const icon = biometricButton?.querySelector('i');
      const isFaceId = availability.biometryType === BiometryType.FACE_ID;
      const isTouchId = availability.biometryType === BiometryType.TOUCH_ID;
      const isFingerprint = availability.biometryType === BiometryType.FINGERPRINT;
      const isAndroidFace = availability.biometryType === BiometryType.FACE_AUTHENTICATION;
      if (label) label.textContent = isFaceId ? 'Entrar con Face ID' : isTouchId ? 'Entrar con Touch ID' : isFingerprint ? 'Entrar con huella' : isAndroidFace ? 'Entrar con reconocimiento facial' : 'Entrar con biometría';
      if (icon) icon.className = `bi ${isFingerprint || isTouchId ? 'bi-fingerprint' : 'bi-person-bounding-box'} me-2`;
      biometricButton?.classList.toggle('d-none', !isSaved || !availability.isAvailable);
      forgetButton?.classList.toggle('d-none', !isSaved);
      if (rememberOption) rememberOption.classList.toggle('d-none', !availability.isAvailable);
    }).catch(() => {});

    const appView = $('#app-view');
    if (appView) {
      new MutationObserver(async () => {
        if (!appView.classList.contains('d-none') && pendingCredentials) {
          const credentials = pendingCredentials;
          pendingCredentials = null;
          clearTimeout(saveTimeout);
          try {
            await NativeBiometric.setCredentials({
              ...credentials,
              server,
              accessControl: AccessControl.BIOMETRY_ANY,
              title: 'Proteger acceso a ClassControl',
              negativeButtonText: 'Cancelar'
            });
            $('#login-biometric')?.classList.remove('d-none');
            $('#forget-biometric')?.classList.remove('d-none');
            $('#remember-biometric').checked = false;
            password.value = '';
            message('Acceso guardado de forma segura. La próxima vez podrás entrar con huella.', 'success');
          } catch {
            message('Entraste correctamente, pero no se pudo guardar el acceso. Verifica que tengas una huella configurada en el teléfono.', 'warning');
          }
        }
      }).observe(appView, { attributes: true, attributeFilter: ['class'] });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installLoginControls, { once: true });
  else installLoginControls();
})();
