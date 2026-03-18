using BillingSystem.API.DTOs;
using BillingSystem.API.Models;
using BillingSystem.API.Repositories;
using System.Net;
using System.Text.Json;

namespace BillingSystem.API.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred.");
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = exception switch
        {
            InvalidOperationException => (int)HttpStatusCode.BadRequest,
            UnauthorizedAccessException => (int)HttpStatusCode.Unauthorized,
            _ => (int)HttpStatusCode.InternalServerError
        };

        var response = ApiResponse<string>.Fail(exception.Message);
        await context.Response.WriteAsync(JsonSerializer.Serialize(response));
    }
}

public static class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var userRepo = scope.ServiceProvider.GetRequiredService<IUserRepository>();

        const string adminEmail = "admin@billing.com";
        if (!await userRepo.ExistsAsync(adminEmail))
        {
            var adminUser = new User
            {
                Name = "System Admin",
                Email = adminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "Admin"
            };
            await userRepo.CreateAsync(adminUser);
            Console.WriteLine("✅ Admin user seeded: admin@billing.com / Admin@123");
        }
    }
}
