import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, Subject } from 'rxjs';
import { ProductService } from '../../core/services/api.services';
import { Product } from '../../core/models';
import { ProductDialogComponent } from './product-dialog.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatCardModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatSelectModule, MatDialogModule, MatSnackBarModule,
    MatProgressSpinnerModule, MatTooltipModule, CurrencyPipe
  ],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  displayedColumns = ['name', 'category', 'price', 'stock', 'sku', 'actions'];
  dataSource = new MatTableDataSource<Product>();
  totalCount = 0;
  page = 1;
  pageSize = 10;
  isLoading = false;
  categories: string[] = [];
  selectedCategory = '';
  searchSubject = new Subject<string>();
  currentSearch = '';

  constructor(
    private productService: ProductService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.searchSubject.pipe(debounceTime(400)).subscribe(term => {
      this.currentSearch = term;
      this.page = 1;
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getAll(this.page, this.pageSize, this.currentSearch, this.selectedCategory).subscribe({
      next: res => {
        this.dataSource.data = res.data.items;
        this.totalCount = res.data.totalCount;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe(res => this.categories = res.data);
  }

  onSearch(event: Event): void {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  onCategoryChange(): void {
    this.page = 1;
    this.loadProducts();
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  openDialog(product?: Product): void {
    const ref = this.dialog.open(ProductDialogComponent, {
      width: '560px',
      data: product
    });
    ref.afterClosed().subscribe(result => {
      if (result) { this.loadProducts(); this.loadCategories(); }
    });
  }

  delete(product: Product): void {
    if (!confirm(`Delete product "${product.name}"?`)) return;
    this.productService.delete(product.id).subscribe({
      next: () => {
        this.snackBar.open('Product deleted', 'Close', { duration: 3000 });
        this.loadProducts();
      },
      error: () => this.snackBar.open('Failed to delete product', 'Close', { duration: 3000 })
    });
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'out-of-stock';
    if (stock < 10) return 'low-stock';
    return 'in-stock';
  }

  getStockLabel(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return `Low (${stock})`;
    return `${stock}`;
  }
}
