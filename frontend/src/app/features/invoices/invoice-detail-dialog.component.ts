import { Component, Inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { Invoice } from '../../core/models';

@Component({
  selector: 'app-invoice-detail-dialog',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, MatDialogModule,
    MatButtonModule, MatIconModule, MatDividerModule, MatTableModule],
  template: `
    <div class="invoice-dialog">
      <div class="dialog-toolbar">
        <h2>Invoice Details</h2>
        <div class="toolbar-actions">
          <button mat-stroked-button (click)="printInvoice()">
            <mat-icon>print</mat-icon> Print
          </button>
          <button mat-raised-button color="primary" (click)="downloadPdf()">
            <mat-icon>picture_as_pdf</mat-icon> Download PDF
          </button>
          <button mat-icon-button mat-dialog-close>
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <div class="invoice-content" id="invoicePrintArea">
        <!-- Header -->
        <div class="invoice-header">
          <div class="company-info">
            <div class="company-logo">
              <mat-icon>receipt</mat-icon>
              <span>BillPro</span>
            </div>
            <p>Invoice Management System</p>
          </div>
          <div class="invoice-meta">
            <h1 class="invoice-title">INVOICE</h1>
            <div class="meta-grid">
              <span>Invoice #:</span><strong>{{ data.invoiceNumber }}</strong>
              <span>Date:</span><strong>{{ data.invoiceDate | date:'dd MMM yyyy' }}</strong>
              <span>Status:</span>
              <span class="status-badge" [class]="'status-' + data.status.toLowerCase()">{{ data.status }}</span>
            </div>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Bill To -->
        <div class="bill-to-section">
          <div class="bill-to">
            <h3>Bill To:</h3>
            <strong>{{ data.customerName }}</strong>
            <p>{{ data.customerEmail }}</p>
            <p>{{ data.customerAddress }}</p>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Items Table -->
        <table class="items-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of data.items; let i = index">
              <td>{{ i + 1 }}</td>
              <td>{{ item.productName }}</td>
              <td>{{ item.unitPrice | currency:'INR':'symbol':'1.2-2' }}</td>
              <td>{{ item.quantity }}</td>
              <td><strong>{{ item.subtotal | currency:'INR':'symbol':'1.2-2' }}</strong></td>
            </tr>
          </tbody>
        </table>

        <!-- Totals -->
        <div class="totals-section">
          <div class="totals-grid">
            <div class="total-row"><span>Subtotal:</span><span>{{ data.subtotal | currency:'INR':'symbol':'1.2-2' }}</span></div>
            <div class="total-row"><span>Tax ({{ data.taxRate }}%):</span><span>{{ data.taxAmount | currency:'INR':'symbol':'1.2-2' }}</span></div>
            <div class="total-row" *ngIf="data.discountAmount > 0">
              <span>Discount:</span><span class="discount">- {{ data.discountAmount | currency:'INR':'symbol':'1.2-2' }}</span>
            </div>
            <mat-divider></mat-divider>
            <div class="total-row grand-total"><span>Total:</span><span>{{ data.total | currency:'INR':'symbol':'1.2-2' }}</span></div>
          </div>
        </div>

        <div *ngIf="data.notes" class="notes-section">
          <h4>Notes:</h4>
          <p>{{ data.notes }}</p>
        </div>

        <div class="invoice-footer">
          <p>Thank you for your business!</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .invoice-dialog { min-width: 700px; }
    .dialog-toolbar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px 24px; border-bottom: 1px solid #e2e8f0;
      h2 { margin: 0; font-size: 18px; font-weight: 700; }
      .toolbar-actions { display: flex; gap: 8px; align-items: center; }
    }
    .invoice-content { padding: 32px; }
    .invoice-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 24px;
    }
    .company-logo {
      display: flex; align-items: center; gap: 8px;
      mat-icon { font-size: 28px; width: 28px; height: 28px; color: #667eea; }
      span { font-size: 22px; font-weight: 800; color: #1e293b; }
    }
    .invoice-title { font-size: 32px; font-weight: 900; color: #667eea; margin: 0 0 12px; letter-spacing: 3px; }
    .meta-grid { display: grid; grid-template-columns: auto auto; gap: 4px 16px; font-size: 14px; }
    .bill-to-section { padding: 20px 0; }
    .bill-to h3 { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin: 0 0 8px; }
    .bill-to strong { font-size: 16px; }
    .bill-to p { margin: 2px 0; color: #64748b; font-size: 14px; }
    .items-table {
      width: 100%; border-collapse: collapse; margin: 20px 0;
      th { background: #f8fafc; padding: 12px 16px; text-align: left; font-size: 12px;
           text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; border-bottom: 2px solid #e2e8f0; }
      td { padding: 12px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
      tr:last-child td { border-bottom: none; }
    }
    .totals-section { display: flex; justify-content: flex-end; }
    .totals-grid { width: 300px; }
    .total-row {
      display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; color: #475569;
      &.grand-total { font-size: 18px; font-weight: 800; color: #1e293b; padding-top: 12px; }
      .discount { color: #10b981; }
    }
    .notes-section { margin-top: 24px; padding: 16px; background: #f8fafc; border-radius: 8px;
      h4 { margin: 0 0 8px; font-size: 13px; text-transform: uppercase; color: #94a3b8; }
      p { margin: 0; color: #475569; font-size: 14px; }
    }
    .invoice-footer { text-align: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid #e2e8f0;
      p { color: #94a3b8; font-size: 14px; } }
    .status-badge { padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;
      &.status-paid { background: #d1fae5; color: #065f46; }
      &.status-pending { background: #fef3c7; color: #92400e; }
      &.status-cancelled { background: #fee2e2; color: #991b1b; } }
  `]
})
export class InvoiceDetailDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<InvoiceDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Invoice
  ) {}

  printInvoice(): void {
    const content = document.getElementById('invoicePrintArea')!.innerHTML;
    const win = window.open('', '_blank', 'width=800,height=900');
    win!.document.write(`
      <html><head><title>Invoice ${this.data.invoiceNumber}</title>
      <style>
        body { font-family: sans-serif; padding: 32px; color: #1e293b; }
        .invoice-header { display: flex; justify-content: space-between; margin-bottom: 24px; }
        .invoice-title { font-size: 32px; font-weight: 900; color: #667eea; letter-spacing: 3px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #f8fafc; padding: 10px 14px; text-align: left; font-size: 12px; border-bottom: 2px solid #e2e8f0; }
        td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; }
        .totals-section { display: flex; justify-content: flex-end; }
        .totals-grid { width: 280px; }
        .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
        .grand-total { font-size: 18px; font-weight: 800; border-top: 2px solid #e2e8f0; padding-top: 10px; }
        .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 12px; }
        .status-paid { background: #d1fae5; color: #065f46; }
        hr { border: none; border-top: 1px solid #e2e8f0; margin: 20px 0; }
      </style></head><body>${content}</body></html>
    `);
    win!.document.close();
    win!.print();
  }

  downloadPdf(): void {
    // PDF generation via browser print to PDF
    this.printInvoice();
  }
}
