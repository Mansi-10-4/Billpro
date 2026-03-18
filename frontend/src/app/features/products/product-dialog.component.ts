import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from '../../core/services/api.services';
import { Product } from '../../core/models';

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit' : 'Add' }} Product</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <div class="row-2">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Product Name</mat-label>
            <input matInput formControlName="name">
            <mat-error *ngIf="form.get('name')?.hasError('required')">Required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Category</mat-label>
            <input matInput formControlName="category" placeholder="e.g. Electronics">
            <mat-error *ngIf="form.get('category')?.hasError('required')">Required</mat-error>
          </mat-form-field>
        </div>
        <div class="row-2">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Price (₹)</mat-label>
            <input matInput formControlName="price" type="number" min="0.01">
            <mat-error *ngIf="form.get('price')?.hasError('required')">Required</mat-error>
            <mat-error *ngIf="form.get('price')?.hasError('min')">Must be greater than 0</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Stock Quantity</mat-label>
            <input matInput formControlName="stock" type="number" min="0">
            <mat-error *ngIf="form.get('stock')?.hasError('required')">Required</mat-error>
          </mat-form-field>
        </div>
        <div class="row-2">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>SKU (optional)</mat-label>
            <input matInput formControlName="sku">
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description (optional)</mat-label>
            <input matInput formControlName="description">
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="isSaving || form.invalid">
        <mat-spinner *ngIf="isSaving" diameter="18"></mat-spinner>
        {{ isEdit ? 'Update' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; min-width: 480px; }
    .full-width { width: 100%; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    mat-dialog-actions { padding: 16px 0 8px; }
  `]
})
export class ProductDialogComponent implements OnInit {
  form!: FormGroup;
  isSaving = false;
  isEdit: boolean;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProductDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Product | null
  ) {
    this.isEdit = !!data;
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: [this.data?.name || '', [Validators.required, Validators.minLength(2)]],
      category: [this.data?.category || '', Validators.required],
      price: [this.data?.price || '', [Validators.required, Validators.min(0.01)]],
      stock: [this.data?.stock ?? 0, [Validators.required, Validators.min(0)]],
      sku: [this.data?.sku || ''],
      description: [this.data?.description || '']
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.isSaving = true;
    const request = this.isEdit
      ? this.productService.update(this.data!.id, this.form.value)
      : this.productService.create(this.form.value);

    request.subscribe({
      next: () => {
        this.snackBar.open(`Product ${this.isEdit ? 'updated' : 'created'} successfully!`, 'Close', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isSaving = false;
        this.snackBar.open(err.error?.message || 'Operation failed', 'Close', { duration: 4000 });
      }
    });
  }
}
