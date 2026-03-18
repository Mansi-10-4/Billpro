import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomerService, ProductService, InvoiceService } from '../../core/services/api.services';
import { Customer, Product } from '../../core/models';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [
    CommonModule, CurrencyPipe, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatDividerModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatAutocompleteModule, MatTableModule, MatTooltipModule
  ],
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.scss']
})
export class BillingComponent implements OnInit {
  invoiceForm!: FormGroup;
  customers: Customer[] = [];
  products: Product[] = [];
  filteredProducts: Product[] = [];
  selectedCustomer: Customer | null = null;
  isSaving = false;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private productService: ProductService,
    private invoiceService: InvoiceService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadDropdowns();
  }

  buildForm(): void {
    this.invoiceForm = this.fb.group({
      customerId: ['', Validators.required],
      taxRate: [18, [Validators.required, Validators.min(0)]],
      discountAmount: [0, [Validators.min(0)]],
      status: ['Paid', Validators.required],
      notes: [''],
      items: this.fb.array([])
    });

    this.invoiceForm.get('customerId')!.valueChanges.subscribe(id => {
      this.selectedCustomer = this.customers.find(c => c.id === id) || null;
    });

    this.invoiceForm.get('taxRate')!.valueChanges.subscribe(() => this.recalculate());
    this.invoiceForm.get('discountAmount')!.valueChanges.subscribe(() => this.recalculate());

    this.addItem();
  }

  loadDropdowns(): void {
    this.customerService.getAllActive().subscribe(res => this.customers = res.data);
    this.productService.getAllActive().subscribe(res => {
      this.products = res.data;
      this.filteredProducts = res.data;
    });
  }

  get items(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  addItem(): void {
    const group = this.fb.group({
      productId: ['', Validators.required],
      productName: [''],
      unitPrice: [{ value: 0, disabled: true }],
      stock: [{ value: 0, disabled: true }],
      quantity: [1, [Validators.required, Validators.min(1)]],
      subtotal: [{ value: 0, disabled: true }]
    });

    group.get('productId')!.valueChanges.subscribe(id => {
      const product = this.products.find(p => p.id === id);
      if (product) {
        group.patchValue({
          productName: product.name,
          unitPrice: product.price,
          stock: product.stock
        });
        group.get('quantity')!.setValidators([
          Validators.required, Validators.min(1), Validators.max(product.stock)
        ]);
        group.get('quantity')!.updateValueAndValidity();
        this.recalculate();
      }
    });

    group.get('quantity')!.valueChanges.subscribe(() => this.recalculate());
    this.items.push(group);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
    this.recalculate();
  }

  recalculate(): void {
    let subtotal = 0;
    this.items.controls.forEach(ctrl => {
      const price = ctrl.get('unitPrice')!.value || 0;
      const qty = ctrl.get('quantity')!.value || 0;
      const lineSubtotal = price * qty;
      ctrl.get('subtotal')!.setValue(lineSubtotal, { emitEvent: false });
      subtotal += lineSubtotal;
    });
    this._subtotal = subtotal;
    const taxRate = this.invoiceForm.get('taxRate')!.value || 0;
    const discount = this.invoiceForm.get('discountAmount')!.value || 0;
    this._tax = subtotal * (taxRate / 100);
    this._total = subtotal + this._tax - discount;
  }

  _subtotal = 0;
  _tax = 0;
  _total = 0;

  filterProducts(event: Event): void {
    const term = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredProducts = this.products.filter(p =>
      p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
    );
  }

  isProductUsed(productId: string, currentIndex: number): boolean {
    return this.items.controls.some((c, i) => i !== currentIndex && c.get('productId')?.value === productId);
  }

  submit(): void {
    if (this.invoiceForm.invalid) {
      this.invoiceForm.markAllAsTouched();
      return;
    }
    this.isSaving = true;
    const raw = this.invoiceForm.getRawValue();
    const payload = {
      customerId: raw.customerId,
      taxRate: raw.taxRate,
      discountAmount: raw.discountAmount,
      status: raw.status,
      notes: raw.notes,
      items: raw.items.map((i: any) => ({ productId: i.productId, quantity: i.quantity }))
    };

    this.invoiceService.create(payload).subscribe({
      next: res => {
        this.snackBar.open(`Invoice ${res.data.invoiceNumber} created!`, 'View', { duration: 5000 })
          .onAction().subscribe(() => this.router.navigate(['/invoices']));
        this.router.navigate(['/invoices']);
      },
      error: err => {
        this.isSaving = false;
        this.snackBar.open(err.error?.message || 'Failed to create invoice', 'Close', { duration: 4000 });
      }
    });
  }

  reset(): void {
    while (this.items.length) this.items.removeAt(0);
    this.invoiceForm.reset({ taxRate: 18, discountAmount: 0, status: 'Paid' });
    this.addItem();
    this._subtotal = 0; this._tax = 0; this._total = 0;
  }
}
