import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { ReportService } from '../../core/services/api.services';
import { DailySales, MonthlySales } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule, CurrencyPipe, DatePipe, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatTabsModule, MatProgressSpinnerModule, MatTableModule
  ],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {
  dailySales: DailySales[] = [];
  monthlySales: MonthlySales[] = [];
  isLoadingDaily = false;
  isLoadingMonthly = false;

  // Daily filter
  dailyFrom = this.formatDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  dailyTo = this.formatDate(new Date());

  // Monthly filter
  selectedYear = new Date().getFullYear();
  years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  dailyColumns = ['date', 'invoiceCount', 'totalSales', 'totalTax'];
  monthlyColumns = ['month', 'invoiceCount', 'totalSales', 'totalTax'];

  constructor(private reportService: ReportService) {}

  ngOnInit(): void {
    this.loadDailySales();
    this.loadMonthlySales();
  }

  loadDailySales(): void {
    this.isLoadingDaily = true;
    this.reportService.getDailySales(this.dailyFrom, this.dailyTo).subscribe({
      next: res => { this.dailySales = res.data; this.isLoadingDaily = false; },
      error: () => this.isLoadingDaily = false
    });
  }

  loadMonthlySales(): void {
    this.isLoadingMonthly = true;
    this.reportService.getMonthlySales(this.selectedYear).subscribe({
      next: res => { this.monthlySales = res.data; this.isLoadingMonthly = false; },
      error: () => this.isLoadingMonthly = false
    });
  }

  get dailyTotal(): number { return this.dailySales.reduce((s, d) => s + d.totalSales, 0); }
  get dailyInvoices(): number { return this.dailySales.reduce((s, d) => s + d.invoiceCount, 0); }
  get monthlyTotal(): number { return this.monthlySales.reduce((s, m) => s + m.totalSales, 0); }
  get monthlyInvoices(): number { return this.monthlySales.reduce((s, m) => s + m.invoiceCount, 0); }

  maxMonthly(): number { return Math.max(...this.monthlySales.map(m => m.totalSales), 1); }
  barWidth(value: number): number { return (value / this.maxMonthly()) * 100; }

  private formatDate(d: Date): string { return d.toISOString().split('T')[0]; }
}
