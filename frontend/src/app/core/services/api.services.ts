import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Customer, PagedResult, Product, Invoice, DashboardStats, DailySales, MonthlySales } from '../models';
import { environment } from '../../../environments/environment';

// ---- Customer Service ----
@Injectable({ providedIn: 'root' })
export class CustomerService {
  private api = `${environment.apiUrl}/customers`;
  constructor(private http: HttpClient) {}

  getAll(page = 1, pageSize = 10, search?: string): Observable<ApiResponse<PagedResult<Customer>>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) params = params.set('search', search);
    return this.http.get<ApiResponse<PagedResult<Customer>>>(this.api, { params });
  }

  getAllActive(): Observable<ApiResponse<Customer[]>> {
    return this.http.get<ApiResponse<Customer[]>>(`${this.api}/all`);
  }

  getById(id: string): Observable<ApiResponse<Customer>> {
    return this.http.get<ApiResponse<Customer>>(`${this.api}/${id}`);
  }

  create(data: Partial<Customer>): Observable<ApiResponse<Customer>> {
    return this.http.post<ApiResponse<Customer>>(this.api, data);
  }

  update(id: string, data: Partial<Customer>): Observable<ApiResponse<Customer>> {
    return this.http.put<ApiResponse<Customer>>(`${this.api}/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.api}/${id}`);
  }
}

// ---- Product Service ----
@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = `${environment.apiUrl}/products`;
  constructor(private http: HttpClient) {}

  getAll(page = 1, pageSize = 10, search?: string, category?: string): Observable<ApiResponse<PagedResult<Product>>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) params = params.set('search', search);
    if (category) params = params.set('category', category);
    return this.http.get<ApiResponse<PagedResult<Product>>>(this.api, { params });
  }

  getAllActive(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.api}/all`);
  }

  getCategories(): Observable<ApiResponse<string[]>> {
    return this.http.get<ApiResponse<string[]>>(`${this.api}/categories`);
  }

  getById(id: string): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.api}/${id}`);
  }

  create(data: Partial<Product>): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(this.api, data);
  }

  update(id: string, data: Partial<Product>): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.api}/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.api}/${id}`);
  }
}

// ---- Invoice Service ----
@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private api = `${environment.apiUrl}/invoices`;
  constructor(private http: HttpClient) {}

  getAll(page = 1, pageSize = 10, search?: string, status?: string, from?: string, to?: string): Observable<ApiResponse<PagedResult<Invoice>>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<ApiResponse<PagedResult<Invoice>>>(this.api, { params });
  }

  getById(id: string): Observable<ApiResponse<Invoice>> {
    return this.http.get<ApiResponse<Invoice>>(`${this.api}/${id}`);
  }

  create(data: any): Observable<ApiResponse<Invoice>> {
    return this.http.post<ApiResponse<Invoice>>(this.api, data);
  }

  updateStatus(id: string, status: string): Observable<ApiResponse<string>> {
    return this.http.patch<ApiResponse<string>>(`${this.api}/${id}/status`, JSON.stringify(status), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// ---- Report Service ----
@Injectable({ providedIn: 'root' })
export class ReportService {
  private api = `${environment.apiUrl}/reports`;
  constructor(private http: HttpClient) {}

  getDashboard(): Observable<ApiResponse<DashboardStats>> {
    return this.http.get<ApiResponse<DashboardStats>>(`${this.api}/dashboard`);
  }

  getDailySales(from?: string, to?: string): Observable<ApiResponse<DailySales[]>> {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<ApiResponse<DailySales[]>>(`${this.api}/daily`, { params });
  }

  getMonthlySales(year?: number): Observable<ApiResponse<MonthlySales[]>> {
    let params = new HttpParams();
    if (year) params = params.set('year', year);
    return this.http.get<ApiResponse<MonthlySales[]>>(`${this.api}/monthly`, { params });
  }
}
