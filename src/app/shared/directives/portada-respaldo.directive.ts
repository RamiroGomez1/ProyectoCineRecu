import { Directive, ElementRef, HostListener, inject, Renderer2 } from '@angular/core';

// si la imagen de la portada no carga (link roto, url mal cargada por el admin)
// se pone la imagen de "sin portada" en vez de mostrar el icono de imagen rota
// uso: <img [src]="peli.portada_url" appPortadaRespaldo>
@Directive({
  selector: 'img[appPortadaRespaldo]'
})
export class PortadaRespaldoDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  private respaldo = 'icons/sin-portada.svg';

  // 'error' lo dispara el img cuando no puede cargar el src
  @HostListener('error') onError() {
    // si ya tiene la de respaldo no la vuelvo a poner, para no quedar en un loop
    if (this.el.nativeElement.src.endsWith(this.respaldo)) return;
    this.renderer.setAttribute(this.el.nativeElement, 'src', this.respaldo);
  }
}
