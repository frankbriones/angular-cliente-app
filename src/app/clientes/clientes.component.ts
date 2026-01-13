// import { Component } from '@angular/core';

// @Component({
//   selector: 'app-clientes',
//   templateUrl: './clientes.component.html',
//   styleUrls: ['./clientes.component.css']
// })
// export class ClientesComponent {

// }

declare var bootstrap: any;


import { Component, OnInit } from '@angular/core';
import { Cliente, ClienteService } from '../services/cliente.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-clientes',
  templateUrl: './clientes.component.html',
  imports: [CommonModule, ReactiveFormsModule],
  styleUrls: ['./clientes.component.css']
})
export class ClientesComponent implements OnInit {

  clientes: Cliente[] = [];
  clienteForm: FormGroup;
  editMode = false;
  selectedClienteId: number | undefined;

  constructor(
    private clienteService: ClienteService,
    private fb: FormBuilder
  ) {
    this.clienteForm = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes() {
    console.log('ENTRÓ A cargarClientes');

    this.clienteService.getClientes().subscribe({
      next: data => {
        console.log('RESPUESTA API:', data);
        this.clientes = data;
      },
      error: err => {
        console.error('ERROR API:', err);
      }
    });
  }
  

  abrirNuevo(): void {
    this.editMode = false;
    this.selectedClienteId = undefined;
    this.clienteForm.reset();

    const modal = new bootstrap.Modal(
      document.getElementById('clienteModal')
    );
    modal.show();
  }

  editarCliente(cliente: Cliente): void {
    this.editMode = true;
    this.selectedClienteId = cliente.id;

    this.clienteForm.patchValue({
      nombre: cliente.nombre,
      email: cliente.email
    });

    const modal = new bootstrap.Modal(
      document.getElementById('clienteModal')
    );
    modal.show();
  }

  guardar(): void {
    if (this.clienteForm.invalid) return;

    const datos = this.clienteForm.value;

    if (this.editMode && this.selectedClienteId !== undefined) {
      // PUT
      this.clienteService.updateCliente({
        id: this.selectedClienteId,
        ...datos
      }).subscribe(() => {
        this.cerrarModal();
        this.cargarClientes();
      });

    } else {
      // POST
      this.clienteService.addCliente(datos).subscribe(() => {
        this.cerrarModal();
        this.cargarClientes();
      });
    }
  }

  eliminarCliente(cliente: Cliente): void {
    if (!cliente.id) return; // seguridad: asegurarnos que tiene id

    // Confirmación antes de eliminar
    if (confirm(`¿Estás seguro que deseas eliminar a ${cliente.nombre}?`)) {
      this.clienteService.deleteCliente(cliente.id)
        .subscribe({
          next: () => {
            // Recargar la lista después de eliminar
            this.cargarClientes();
          },
          error: err => console.error('Error al eliminar cliente:', err)
        });
    }
  }

  cerrarModal(): void {
    const modalEl = document.getElementById('clienteModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
  }


}
