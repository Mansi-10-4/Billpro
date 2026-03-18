using BillingSystem.API.Configuration;
using BillingSystem.API.Models;
using MongoDB.Bson;
using MongoDB.Driver;

namespace BillingSystem.API.Repositories;

// ---- User Repository ----
public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(string id);
    Task CreateAsync(User user);
    Task<bool> ExistsAsync(string email);
}

public class UserRepository : IUserRepository
{
    private readonly IMongoDbContext _context;
    public UserRepository(IMongoDbContext context) => _context = context;

    public async Task<User?> GetByEmailAsync(string email) =>
        await _context.Users.Find(u => u.Email == email && u.IsActive).FirstOrDefaultAsync();

    public async Task<User?> GetByIdAsync(string id) =>
        await _context.Users.Find(u => u.Id == id).FirstOrDefaultAsync();

    public async Task CreateAsync(User user) =>
        await _context.Users.InsertOneAsync(user);

    public async Task<bool> ExistsAsync(string email) =>
        await _context.Users.Find(u => u.Email == email).AnyAsync();
}

// ---- Customer Repository ----
public interface ICustomerRepository
{
    Task<(List<Customer> items, long total)> GetAllAsync(int page, int pageSize, string? search);
    Task<List<Customer>> GetAllActiveAsync();
    Task<Customer?> GetByIdAsync(string id);
    Task CreateAsync(Customer customer);
    Task<bool> UpdateAsync(string id, Customer customer);
    Task<bool> DeleteAsync(string id);
    Task<bool> EmailExistsAsync(string email, string? excludeId = null);
}

public class CustomerRepository : ICustomerRepository
{
    private readonly IMongoDbContext _context;
    public CustomerRepository(IMongoDbContext context) => _context = context;

    public async Task<(List<Customer> items, long total)> GetAllAsync(int page, int pageSize, string? search)
    {
        var filter = Builders<Customer>.Filter.Eq(c => c.IsActive, true);
        if (!string.IsNullOrEmpty(search))
        {
            var searchFilter = Builders<Customer>.Filter.Or(
                Builders<Customer>.Filter.Regex(c => c.Name, new BsonRegularExpression(search, "i")),
                Builders<Customer>.Filter.Regex(c => c.Email, new BsonRegularExpression(search, "i")),
                Builders<Customer>.Filter.Regex(c => c.Phone, new BsonRegularExpression(search, "i"))
            );
            filter = Builders<Customer>.Filter.And(filter, searchFilter);
        }

        var total = await _context.Customers.CountDocumentsAsync(filter);
        var items = await _context.Customers.Find(filter)
            .SortByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return (items, total);
    }

    public async Task<List<Customer>> GetAllActiveAsync() =>
        await _context.Customers.Find(c => c.IsActive).SortBy(c => c.Name).ToListAsync();

    public async Task<Customer?> GetByIdAsync(string id) =>
        await _context.Customers.Find(c => c.Id == id && c.IsActive).FirstOrDefaultAsync();

    public async Task CreateAsync(Customer customer) =>
        await _context.Customers.InsertOneAsync(customer);

    public async Task<bool> UpdateAsync(string id, Customer customer)
    {
        var result = await _context.Customers.ReplaceOneAsync(c => c.Id == id, customer);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Customer>.Update.Set(c => c.IsActive, false);
        var result = await _context.Customers.UpdateOneAsync(c => c.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> EmailExistsAsync(string email, string? excludeId = null)
    {
        var filter = Builders<Customer>.Filter.And(
            Builders<Customer>.Filter.Eq(c => c.Email, email),
            Builders<Customer>.Filter.Eq(c => c.IsActive, true)
        );
        if (excludeId != null)
            filter = Builders<Customer>.Filter.And(filter,
                Builders<Customer>.Filter.Ne(c => c.Id, excludeId));

        return await _context.Customers.Find(filter).AnyAsync();
    }
}

// ---- Product Repository ----
public interface IProductRepository
{
    Task<(List<Product> items, long total)> GetAllAsync(int page, int pageSize, string? search, string? category);
    Task<List<Product>> GetAllActiveAsync();
    Task<Product?> GetByIdAsync(string id);
    Task<List<Product>> GetByIdsAsync(List<string> ids);
    Task CreateAsync(Product product);
    Task<bool> UpdateAsync(string id, Product product);
    Task<bool> DeleteAsync(string id);
    Task<bool> UpdateStockAsync(string id, int quantity);
    Task<List<string>> GetCategoriesAsync();
}

public class ProductRepository : IProductRepository
{
    private readonly IMongoDbContext _context;
    public ProductRepository(IMongoDbContext context) => _context = context;

    public async Task<(List<Product> items, long total)> GetAllAsync(int page, int pageSize, string? search, string? category)
    {
        var filter = Builders<Product>.Filter.Eq(p => p.IsActive, true);
        if (!string.IsNullOrEmpty(search))
        {
            var searchFilter = Builders<Product>.Filter.Or(
                Builders<Product>.Filter.Regex(p => p.Name, new BsonRegularExpression(search, "i")),
                Builders<Product>.Filter.Regex(p => p.Category, new BsonRegularExpression(search, "i")),
                Builders<Product>.Filter.Regex(p => p.SKU, new BsonRegularExpression(search, "i"))
            );
            filter = Builders<Product>.Filter.And(filter, searchFilter);
        }
        if (!string.IsNullOrEmpty(category))
            filter = Builders<Product>.Filter.And(filter, Builders<Product>.Filter.Eq(p => p.Category, category));

        var total = await _context.Products.CountDocumentsAsync(filter);
        var items = await _context.Products.Find(filter)
            .SortBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return (items, total);
    }

    public async Task<List<Product>> GetAllActiveAsync() =>
        await _context.Products.Find(p => p.IsActive).SortBy(p => p.Name).ToListAsync();

    public async Task<Product?> GetByIdAsync(string id) =>
        await _context.Products.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();

    public async Task<List<Product>> GetByIdsAsync(List<string> ids) =>
        await _context.Products.Find(p => ids.Contains(p.Id) && p.IsActive).ToListAsync();

    public async Task CreateAsync(Product product) =>
        await _context.Products.InsertOneAsync(product);

    public async Task<bool> UpdateAsync(string id, Product product)
    {
        var result = await _context.Products.ReplaceOneAsync(p => p.Id == id, product);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Product>.Update.Set(p => p.IsActive, false);
        var result = await _context.Products.UpdateOneAsync(p => p.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> UpdateStockAsync(string id, int quantity)
    {
        var update = Builders<Product>.Update.Inc(p => p.Stock, -quantity);
        var result = await _context.Products.UpdateOneAsync(p => p.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<List<string>> GetCategoriesAsync() =>
        await _context.Products.Distinct<string>("category",
            Builders<Product>.Filter.Eq(p => p.IsActive, true)).ToListAsync();
}

// ---- Invoice Repository ----
public interface IInvoiceRepository
{
    Task<(List<Invoice> items, long total)> GetAllAsync(int page, int pageSize, string? search, string? status, DateTime? from, DateTime? to);
    Task<Invoice?> GetByIdAsync(string id);
    Task<Invoice?> GetByNumberAsync(string invoiceNumber);
    Task CreateAsync(Invoice invoice);
    Task<bool> UpdateStatusAsync(string id, string status);
    Task<List<Invoice>> GetByDateRangeAsync(DateTime from, DateTime to);
    Task<string> GenerateInvoiceNumberAsync();
}

public class InvoiceRepository : IInvoiceRepository
{
    private readonly IMongoDbContext _context;
    public InvoiceRepository(IMongoDbContext context) => _context = context;

    public async Task<(List<Invoice> items, long total)> GetAllAsync(int page, int pageSize, string? search, string? status, DateTime? from, DateTime? to)
    {
        var filter = Builders<Invoice>.Filter.Empty;

        if (!string.IsNullOrEmpty(search))
        {
            filter = Builders<Invoice>.Filter.Or(
                Builders<Invoice>.Filter.Regex(i => i.InvoiceNumber, new BsonRegularExpression(search, "i")),
                Builders<Invoice>.Filter.Regex(i => i.CustomerName, new BsonRegularExpression(search, "i"))
            );
        }
        if (!string.IsNullOrEmpty(status))
            filter = Builders<Invoice>.Filter.And(filter, Builders<Invoice>.Filter.Eq(i => i.Status, status));
        if (from.HasValue)
            filter = Builders<Invoice>.Filter.And(filter, Builders<Invoice>.Filter.Gte(i => i.InvoiceDate, from.Value));
        if (to.HasValue)
            filter = Builders<Invoice>.Filter.And(filter, Builders<Invoice>.Filter.Lte(i => i.InvoiceDate, to.Value.AddDays(1)));

        var total = await _context.Invoices.CountDocumentsAsync(filter);
        var items = await _context.Invoices.Find(filter)
            .SortByDescending(i => i.InvoiceDate)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return (items, total);
    }

    public async Task<Invoice?> GetByIdAsync(string id) =>
        await _context.Invoices.Find(i => i.Id == id).FirstOrDefaultAsync();

    public async Task<Invoice?> GetByNumberAsync(string invoiceNumber) =>
        await _context.Invoices.Find(i => i.InvoiceNumber == invoiceNumber).FirstOrDefaultAsync();

    public async Task CreateAsync(Invoice invoice) =>
        await _context.Invoices.InsertOneAsync(invoice);

    public async Task<bool> UpdateStatusAsync(string id, string status)
    {
        var update = Builders<Invoice>.Update.Set(i => i.Status, status);
        var result = await _context.Invoices.UpdateOneAsync(i => i.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<List<Invoice>> GetByDateRangeAsync(DateTime from, DateTime to) =>
        await _context.Invoices.Find(i => i.InvoiceDate >= from && i.InvoiceDate <= to)
            .SortByDescending(i => i.InvoiceDate).ToListAsync();

    public async Task<string> GenerateInvoiceNumberAsync()
    {
        var today = DateTime.UtcNow;
        var prefix = $"INV-{today:yyyyMM}-";
        var count = await _context.Invoices.CountDocumentsAsync(
            Builders<Invoice>.Filter.Regex(i => i.InvoiceNumber, new BsonRegularExpression($"^{prefix}")));
        return $"{prefix}{(count + 1):D4}";
    }
}
