import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { debounceTime, Subject } from 'rxjs';
import { InvoiceService } from '../../core/services/api.services';
import { Invoice } from '../../core/models';
import { InvoiceDetailDialogComponent } from './invoice-detail-dialog.component';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [
    CommonModule, CurrencyPipe, DatePipe, MatTableModule, MatPaginatorModule,
    MatCardModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule, MatDatepickerModule, MatNativeDateModule
  ],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesComponent implements OnInit {
  displayedColumns = ['invoiceNumber', 'customerName', 'items', 'subtotal', 'tax', 'total', 'status', 'date', 'actions'];
  dataSource = new MatTableDataSource<Invoice>();
  totalCount = 0;
  page = 1;
  pageSize = 10;
  isLoading = false;
  selectedStatus = '';
  searchSubject = new Subject<string>();
  currentSearch = '';

  constructor(
    private invoiceService: InvoiceService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
    this.searchSubject.pipe(debounceTime(400)).subscribe(term => {
      this.currentSearch = term;
      this.page = 1;
      this.loadInvoices();
    });
  }

  loadInvoices(): void {
    this.isLoading = true;
    this.invoiceService.getAll(this.page, this.pageSize, this.currentSearch, this.selectedStatus).subscribe({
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

  onStatusChange(): void {
    this.page = 1;
    this.loadInvoices();
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadInvoices();
  }

  viewInvoice(invoice: Invoice): void {
    this.dialog.open(InvoiceDetailDialogComponent, {
      width: '780px',
      maxHeight: '90vh',
      data: invoice
    });
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase();
  }
}
