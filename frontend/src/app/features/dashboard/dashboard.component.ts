import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { ReportService } from '../../core/services/api.services';
import { DashboardStats } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule,
    MatChipsModule, MatTableModule, RouterLink, CurrencyPipe, DatePipe
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  isLoading = true;
  displayedColumns = ['invoiceNumber', 'customerName', 'total', 'status', 'date'];

  statCards = [
    { key: 'totalRevenue', label: 'Total Revenue', icon: 'attach_money', color: '#667eea', isCurrency: true },
    { key: 'monthlyRevenue', label: 'Monthly Revenue', icon: 'trending_up', color: '#10b981', isCurrency: true },
    { key: 'totalCustomers', label: 'Total Customers', icon: 'people', color: '#f59e0b', isCurrency: false },
    { key: 'totalInvoices', label: 'Total Invoices', icon: 'receipt_long', color: '#ef4444', isCurrency: false },
  ];

  constructor(private reportService: ReportService) {}

  ngOnInit(): void {
    this.reportService.getDashboard().subscribe({
      next: res => {
        this.stats = res.data;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  getStatValue(key: string): number {
    return (this.stats as any)?.[key] ?? 0;
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = { Paid: 'accent', Pending: 'warn', Cancelled: '' };
    return map[status] ?? '';
  }
}
