using BillingSystem.API.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace BillingSystem.API.Configuration;

public interface IMongoDbContext
{
    IMongoCollection<User> Users { get; }
    IMongoCollection<Customer> Customers { get; }
    IMongoCollection<Product> Products { get; }
    IMongoCollection<Invoice> Invoices { get; }
}

public class MongoDbContext : IMongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IOptions<MongoDbSettings> settings)
    {
        var client = new MongoClient(settings.Value.ConnectionString);
        _database = client.GetDatabase(settings.Value.DatabaseName);
        CreateIndexes();
    }

    public IMongoCollection<User> Users => _database.GetCollection<User>("users");
    public IMongoCollection<Customer> Customers => _database.GetCollection<Customer>("customers");
    public IMongoCollection<Product> Products => _database.GetCollection<Product>("products");
    public IMongoCollection<Invoice> Invoices => _database.GetCollection<Invoice>("invoices");

    private void CreateIndexes()
    {
        var userIndex = Builders<User>.IndexKeys.Ascending(u => u.Email);
        Users.Indexes.CreateOne(new CreateIndexModel<User>(userIndex, new CreateIndexOptions { Unique = true }));

        var customerEmailIndex = Builders<Customer>.IndexKeys.Ascending(c => c.Email);
        Customers.Indexes.CreateOne(new CreateIndexModel<Customer>(customerEmailIndex));

        var invoiceDateIndex = Builders<Invoice>.IndexKeys.Descending(i => i.InvoiceDate);
        Invoices.Indexes.CreateOne(new CreateIndexModel<Invoice>(invoiceDateIndex));
    }
}
