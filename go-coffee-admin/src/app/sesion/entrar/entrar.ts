import { Component, ElementRef, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Aviso } from '../../compartido/aviso';
import { aErrorApi } from '../../nucleo/errores';
import { Sesion } from '../sesion';

function destinoSeguro(volver: string | undefined): string {
  if (!volver || !volver.startsWith('/') || volver.startsWith('//') || volver.startsWith('/entrar')) {
    return '/tablero';
  }
  return volver;
}

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule, Aviso],
  templateUrl: './entrar.html',
})
export class Entrar {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly sesion = inject(Sesion);

  /** Pantalla a la que iba el usuario (query param ?volver=). */
  readonly volver = input<string>();

  protected readonly enviando = signal(false);
  protected readonly intentoEnviar = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected mostrarError(campo: 'email' | 'password'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || this.intentoEnviar());
  }

  protected entrar(): void {
    this.intentoEnviar.set(true);
    this.error.set(null);
    if (this.formulario.invalid) {
      this.elemento.nativeElement.querySelector<HTMLInputElement>('input.ng-invalid')?.focus();
      return;
    }

    this.enviando.set(true);
    const { email, password } = this.formulario.getRawValue();
    this.sesion.iniciarSesion(email.trim(), password).subscribe({
      next: () => void this.router.navigateByUrl(destinoSeguro(this.volver())),
      error: (err: unknown) => {
        this.enviando.set(false);
        this.error.set(aErrorApi(err).message);
      },
    });
  }
}