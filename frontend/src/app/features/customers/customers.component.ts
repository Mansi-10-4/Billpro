import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, Subject } from 'rxjs';
import { CustomerService } from '../../core/services/api.services';
import { Customer } from '../../core/models';
import { CustomerDialogComponent } from './customer-dialog.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatCardModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatDialogModule, MatSnackBarModule,
    MatProgressSpinnerModule, MatTooltipModule
  ],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  displayedColumns = ['name', 'email', 'phone', 'address', 'actions'];
  dataSource = new MatTableDataSource<Customer>();
  totalCount = 0;
  page = 1;
  pageSize = 10;
  isLoading = false;
  searchSubject = new Subject<string>();

  constructor(
    private customerService: CustomerService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
    this.searchSubject.pipe(debounceTime(400)).subscribe(term => {
      this.page = 1;
      this.loadCustomers(term);
    });
  }

  loadCustomers(search?: string): void {
    this.isLoading = true;
    this.customerService.getAll(this.page, this.pageSize, search).subscribe({
      next: res => {
        this.dataSource.data = res.data.items;
        this.totalCount = res.data.totalCount;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  onSearch(event: Event): void {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadCustomers();
  }

  openDialog(customer?: Customer): void {
    const ref = this.dialog.open(CustomerDialogComponent, {
      width: '520px',
      data: customer
    });
    ref.afterClosed().subscribe(result => {
      if (result) this.loadCustomers();
    });
  }

  delete(customer: Customer): void {
    if (!confirm(`Delete customer "${customer.name}"?`)) return;
    this.customerService.delete(customer.id).subscribe({
      next: () => {
        this.snackBar.open('Customer deleted successfully', 'Close', { duration: 3000 });
        this.loadCustomers();
      },
      error: () => this.snackBar.open('Failed to delete customer', 'Close', { duration: 3000 })
    });
  }
}
