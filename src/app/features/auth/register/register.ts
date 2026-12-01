import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SupabaseService } from '../../../core/services/supabase.service';

// la fecha de nacimiento no puede ser de hoy en adelante
export function fechaNoFutura(control: AbstractControl) {
  const hoy = new Date().toLocaleDateString('en-CA');
  return control.value && control.value >= hoy ? { fechaFutura: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);

  registerForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellido: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    fechaNacimiento: ['', [Validators.required, fechaNoFutura]],
    tipoSangre: ['', Validators.required],
    colorOjos: ['', Validators.required],
    diasVacaciones: [0, [Validators.required, Validators.min(0), Validators.max(365)]]
  });

  fechaMaxima = new Date().toLocaleDateString('en-CA');
  tiposSangre = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-'];

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  async onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { nombre, apellido, email, password, fechaNacimiento, tipoSangre, colorOjos, diasVacaciones } = this.registerForm.value;

    try {
      const { data, error } = await this.authService.signUp(email!, password!, nombre!, apellido!, {
        fecha_nacimiento: fechaNacimiento,
        tipo_sangre: tipoSangre,
        color_ojos: colorOjos,
        dias_vacaciones: Number(diasVacaciones)
      });

      if (error) throw error;

      // si el mail ya existe supabase no tira error, devuelve el usuario sin identities
      if (!data.user || data.user.identities?.length === 0) {
        this.errorMessage.set('Ya existe una cuenta con ese email.');
        return;
      }

      // si supabase no devolvio sesion (confirmacion de mail activada) intentamos loguear igual
      if (!data.session) {
        const { error: errorLogin } = await this.authService.signIn(email!, password!);
        if (errorLogin) {
          console.error('Error al loguear despues del registro:', errorLogin.message);
          // si no es por el mail sin confirmar mostramos el error y no lo mandamos al login
          if (!errorLogin.message.includes('Email not confirmed')) {
            this.errorMessage.set(this.authService.traducirError(errorLogin.message));
            return;
          }
          this.successMessage.set('¡Registro exitoso! Revisá tu mail para confirmar la cuenta y después iniciá sesión.');
          this.registerForm.reset();
          setTimeout(() => this.router.navigate(['/login']), 2000);
          return;
        }
      }

      // la fila de usuarios la crea el trigger de supabase con los datos de arriba.
      // igual la guardamos completa desde aca (upsert por si el trigger no la creo)
      const { error: errorUsuario } = await this.supabaseService.client
        .from('usuarios')
        .upsert({
          id: data.user.id,
          email: email!,
          nombre: nombre!,
          apellido: apellido!,
          fecha_nacimiento: fechaNacimiento,
          tipo_sangre: tipoSangre,
          color_ojos: colorOjos,
          dias_vacaciones: Number(diasVacaciones),
          puntos_fidelidad: 0,
          saldo_favor: 0,
          rol: 'cliente'
        });

      if (errorUsuario) {
        console.error('Error al guardar en la tabla usuarios:', errorUsuario.message);
      }
      await this.authService.cargarDatosUsuario(data.user.id);

      // queda logueado y entra directo a la app
      this.registerForm.reset();
      this.router.navigate(['/home']);

    } catch (error: any) {
        console.error('Error al registrar:', error.message);
        this.errorMessage.set(this.authService.traducirError(error.message || ''));
    } finally {
      this.isLoading.set(false);
    }
  }
}
