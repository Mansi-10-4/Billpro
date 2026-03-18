using BillingSystem.API.DTOs;
using BillingSystem.API.Models;
using BillingSystem.API.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace BillingSystem.API.Services;

// ---- Auth Service ----
public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepo;
    private readonly IConfiguration _config;

    public AuthService(IUserRepository userRepo, IConfiguration config)
    {
        _userRepo = userRepo;
        _config = config;
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _userRepo.GetByEmailAsync(request.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var jwt = _config.GetSection("JwtSettings");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["SecretKey"]!));
        var expiryMinutes = int.Parse(jwt["ExpiryInMinutes"]!);
        var expiry = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Role, user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: jwt["Issuer"],
            audience: jwt["Audience"],
            claims: claims,
            expires: expiry,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new AuthResponse
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            UserId = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role,
            ExpiresAt = expiry
        };
    }
}

// ---- Customer Service ----
public interface ICustomerService
{
    Task<PagedResult<CustomerDto>> GetAllAsync(int page, int pageSize, string? search);
    Task<List<CustomerDto>> GetAllActiveAsync();
    Task<CustomerDto?> GetByIdAsync(string id);
    Task<CustomerDto> CreateAsync(CreateCustomerRequest request);
    Task<CustomerDto?> UpdateAsync(string id, UpdateCustomerRequest request);
    Task<bool> DeleteAsync(string id);
}

public class CustomerService : ICustomerService
{
    private readonly ICustomerRepository _repo;
    public CustomerService(ICustomerRepository repo) => _repo = repo;

    public async Task<PagedResult<CustomerDto>> GetAllAsync(int page, int pageSize, string? search)
    {
        var (items, total) = await _repo.GetAllAsync(page, pageSize, search);
        return new PagedResult<CustomerDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<List<CustomerDto>> GetAllActiveAsync()
    {
        var items = await _repo.GetAllActiveAsync();
        return items.Select(MapToDto).ToList();
    }

    public async Task<CustomerDto?> GetByIdAsync(string id)
    {
        var c = await _repo.GetByIdAsync(id);
        return c == null ? null : MapToDto(c);
    }

    public async Task<CustomerDto> CreateAsync(CreateCustomerRequest request)
    {
        if (await _repo.EmailExistsAsync(request.Email))
            throw new InvalidOperationException("Email already exists.");

        var customer = new Customer
        {
            Name = request.Name,
            Email = request.Email,
            Phone = request.Phone,
            Address = request.Address
        };
        await _repo.CreateAsync(customer);
        return MapToDto(customer);
    }

    public async Task<CustomerDto?> UpdateAsync(string id, UpdateCustomerRequest request)
    {
        var existing = await _repo.GetByIdAsync(id);
        if (existing == null) return null;

        if (await _repo.EmailExistsAsync(request.Email, id))
            throw new InvalidOperationException("Email already used by another customer.");

        existing.Name = request.Name;
        existing.Email = request.Email;
        existing.Phone = request.Phone;
        existing.Address = request.Address;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repo.UpdateAsync(id, existing);
        return MapToDto(existing);
    }

    public async Task<bool> DeleteAsync(string id) => await _repo.DeleteAsync(id);

    private static CustomerDto MapToDto(Customer c) => new()
    {
        Id = c.Id, Name = c.Name, Email = c.Email,
        Phone = c.Phone, Address = c.Address, CreatedAt = c.CreatedAt
    };
}

// ---- Product Service ----
public interface IProductService
{
    Task<PagedResult<ProductDto>> GetAllAsync(int page, int pageSize, string? search, string? category);
    Task<List<ProductDto>> GetAllActiveAsync();
    Task<ProductDto?> GetByIdAsync(string id);
    Task<ProductDto> CreateAsync(CreateProductRequest request);
    Task<ProductDto?> UpdateAsync(string id, UpdateProductRequest request);
    Task<bool> DeleteAsync(string id);
    Task<List<string>> GetCategoriesAsync();
}

public class ProductService : IProductService
{
    private readonly IProductRepository _repo;
    public ProductService(IProductRepository repo) => _repo = repo;

    public async Task<PagedResult<ProductDto>> GetAllAsync(int page, int pageSize, string? search, string? category)
    {
        var (items, total) = await _repo.GetAllAsync(page, pageSize, search, category);
        return new PagedResult<ProductDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<List<ProductDto>> GetAllActiveAsync()
    {
        var items = await _repo.GetAllActiveAsync();
        return items.Select(MapToDto).ToList();
    }

    public async Task<ProductDto?> GetByIdAsync(string id)
    {
        var p = await _repo.GetByIdAsync(id);
        return p == null ? null : MapToDto(p);
    }

    public async Task<ProductDto> CreateAsync(CreateProductRequest request)
    {
        var product = new Product
        {
            Name = request.Name,
            Category = request.Category,
            Price = request.Price,
            Stock = request.Stock,
            Description = request.Description,
            SKU = request.SKU
        };
        await _repo.CreateAsync(product);
        return MapToDto(product);
    }

    public async Task<ProductDto?> UpdateAsync(string id, UpdateProductRequest request)
    {
        var existing = await _repo.GetByIdAsync(id);
        if (existing == null) return null;

        existing.Name = request.Name;
        existing.Category = request.Category;
        existing.Price = request.Price;
        existing.Stock = request.Stock;
        existing.Description = request.Description;
        existing.SKU = request.SKU;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repo.UpdateAsync(id, existing);
        return MapToDto(existing);
    }

    public async Task<bool> DeleteAsync(string id) => await _repo.DeleteAsync(id);

    public async Task<List<string>> GetCategoriesAsync() => await _repo.GetCategoriesAsync();

    private static ProductDto MapToDto(Product p) => new()
    {
        Id = p.Id, Name = p.Name, Category = p.Category,
        Price = p.Price, Stock = p.Stock, Description = p.Description,
        SKU = p.SKU, CreatedAt = p.CreatedAt
    };
}

// ---- Invoice Service ----
public interface IInvoiceService
{
    Task<PagedResult<InvoiceDto>> GetAllAsync(int page, int pageSize, string? search, string? status, DateTime? from, DateTime? to);
    Task<InvoiceDto?> GetByIdAsync(string id);
    Task<InvoiceDto> CreateAsync(CreateInvoiceRequest request, string userId);
    Task<bool> UpdateStatusAsync(string id, string status);
}

public class InvoiceService : IInvoiceService
{
    private readonly IInvoiceRepository _invoiceRepo;
    private readonly ICustomerRepository _customerRepo;
    private readonly IProductRepository _productRepo;

    public InvoiceService(IInvoiceRepository invoiceRepo, ICustomerRepository customerRepo, IProductRepository productRepo)
    {
        _invoiceRepo = invoiceRepo;
        _customerRepo = customerRepo;
        _productRepo = productRepo;
    }

    public async Task<PagedResult<InvoiceDto>> GetAllAsync(int page, int pageSize, string? search, string? status, DateTime? from, DateTime? to)
    {
        var (items, total) = await _invoiceRepo.GetAllAsync(page, pageSize, search, status, from, to);
        return new PagedResult<InvoiceDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = (int)total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<InvoiceDto?> GetByIdAsync(string id)
    {
        var invoice = await _invoiceRepo.GetByIdAsync(id);
        return invoice == null ? null : MapToDto(invoice);
    }

    public async Task<InvoiceDto> CreateAsync(CreateInvoiceRequest request, string userId)
    {
        var customer = await _customerRepo.GetByIdAsync(request.CustomerId)
            ?? throw new InvalidOperationException("Customer not found.");

        var productIds = request.Items.Select(i => i.ProductId).ToList();
        var products = await _productRepo.GetByIdsAsync(productIds);
        var productMap = products.ToDictionary(p => p.Id);

        var items = new List<InvoiceItem>();
        decimal subtotal = 0;

        foreach (var item in request.Items)
        {
            if (!productMap.TryGetValue(item.ProductId, out var product))
                throw new InvalidOperationException($"Product {item.ProductId} not found.");
            if (product.Stock < item.Quantity)
                throw new InvalidOperationException($"Insufficient stock for {product.Name}.");

            var lineSubtotal = product.Price * item.Quantity;
            subtotal += lineSubtotal;
            items.Add(new InvoiceItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Quantity = item.Quantity,
                UnitPrice = product.Price,
                Subtotal = lineSubtotal
            });
        }

        var taxAmount = subtotal * (request.TaxRate / 100);
        var total = subtotal + taxAmount - request.DiscountAmount;

        var invoice = new Invoice
        {
            InvoiceNumber = await _invoiceRepo.GenerateInvoiceNumberAsync(),
            CustomerId = customer.Id,
            CustomerName = customer.Name,
            CustomerEmail = customer.Email,
            CustomerAddress = customer.Address,
            Items = items,
            Subtotal = subtotal,
            TaxRate = request.TaxRate,
            TaxAmount = taxAmount,
            DiscountAmount = request.DiscountAmount,
            Total = total,
            Status = request.Status,
            Notes = request.Notes,
            CreatedBy = userId
        };

        await _invoiceRepo.CreateAsync(invoice);

        // Deduct stock
        foreach (var item in request.Items)
            await _productRepo.UpdateStockAsync(item.ProductId, item.Quantity);

        return MapToDto(invoice);
    }

    public async Task<bool> UpdateStatusAsync(string id, string status) =>
        await _invoiceRepo.UpdateStatusAsync(id, status);

    private static InvoiceDto MapToDto(Invoice i) => new()
    {
        Id = i.Id, InvoiceNumber = i.InvoiceNumber,
        CustomerId = i.CustomerId, CustomerName = i.CustomerName,
        CustomerEmail = i.CustomerEmail, CustomerAddress = i.CustomerAddress,
        Items = i.Items.Select(item => new InvoiceItemDto
        {
            ProductId = item.ProductId, ProductName = item.ProductName,
            Quantity = item.Quantity, UnitPrice = item.UnitPrice, Subtotal = item.Subtotal
        }).ToList(),
        Subtotal = i.Subtotal, TaxRate = i.TaxRate, TaxAmount = i.TaxAmount,
        DiscountAmount = i.DiscountAmount, Total = i.Total, Status = i.Status,
        Notes = i.Notes, InvoiceDate = i.InvoiceDate
    };
}

// ---- Report Service ----
public interface IReportService
{
    Task<DashboardStatsDto> GetDashboardStatsAsync();
    Task<List<DailySalesDto>> GetDailySalesAsync(DateTime from, DateTime to);
    Task<List<MonthlySalesDto>> GetMonthlySalesAsync(int year);
}

public class ReportService : IReportService
{
    private readonly IInvoiceRepository _invoiceRepo;
    private readonly ICustomerRepository _customerRepo;
    private readonly IProductRepository _productRepo;

    public ReportService(IInvoiceRepository invoiceRepo, ICustomerRepository customerRepo, IProductRepository productRepo)
    {
        _invoiceRepo = invoiceRepo;
        _customerRepo = customerRepo;
        _productRepo = productRepo;
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);
        var dayStart = now.Date;

        var allInvoices = await _invoiceRepo.GetByDateRangeAsync(DateTime.MinValue, now);
        var monthInvoices = allInvoices.Where(i => i.InvoiceDate >= monthStart);
        var dayInvoices = allInvoices.Where(i => i.InvoiceDate >= dayStart);
        var (_, customerCount) = await _customerRepo.GetAllAsync(1, 1, null);
        var (products, productCount) = await _productRepo.GetAllAsync(1, 1000, null, null);

        return new DashboardStatsDto
        {
            TotalCustomers = (int)customerCount,
            TotalProducts = (int)productCount,
            TotalInvoices = allInvoices.Count,
            TotalRevenue = allInvoices.Sum(i => i.Total),
            MonthlyRevenue = monthInvoices.Sum(i => i.Total),
            DailyRevenue = dayInvoices.Sum(i => i.Total),
            LowStockProducts = products.Count(p => p.Stock < 10),
            RecentInvoices = allInvoices.Take(5).Select(i => new RecentInvoiceDto
            {
                Id = i.Id, InvoiceNumber = i.InvoiceNumber, CustomerName = i.CustomerName,
                Total = i.Total, Status = i.Status, InvoiceDate = i.InvoiceDate
            }).ToList()
        };
    }

    public async Task<List<DailySalesDto>> GetDailySalesAsync(DateTime from, DateTime to)
    {
        var invoices = await _invoiceRepo.GetByDateRangeAsync(from, to);
        return invoices.GroupBy(i => i.InvoiceDate.Date)
            .Select(g => new DailySalesDto
            {
                Date = g.Key,
                InvoiceCount = g.Count(),
                TotalSales = g.Sum(i => i.Total),
                TotalTax = g.Sum(i => i.TaxAmount)
            })
            .OrderBy(d => d.Date)
            .ToList();
    }

    public async Task<List<MonthlySalesDto>> GetMonthlySalesAsync(int year)
    {
        var from = new DateTime(year, 1, 1);
        var to = new DateTime(year, 12, 31, 23, 59, 59);
        var invoices = await _invoiceRepo.GetByDateRangeAsync(from, to);

        return invoices.GroupBy(i => i.InvoiceDate.Month)
            .Select(g => new MonthlySalesDto
            {
                Year = year,
                Month = g.Key,
                MonthName = new DateTime(year, g.Key, 1).ToString("MMMM"),
                InvoiceCount = g.Count(),
                TotalSales = g.Sum(i => i.Total),
                TotalTax = g.Sum(i => i.TaxAmount)
            })
            .OrderBy(m => m.Month)
            .ToList();
    }
}
