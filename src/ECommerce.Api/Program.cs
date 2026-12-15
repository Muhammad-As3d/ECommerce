using ECommerce.Api;
using ECommerce.Api.Hubs;
using ECommerce.Application.Interfaces.Services;
using ECommerce.Infrastructure.Persistence;
using FluentValidation;
using HealthChecks.UI.Client;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDependencies(builder.Configuration);

builder.Host.UseSerilog((context, configuration) =>
    configuration.ReadFrom.Configuration(context.Configuration));

var app = builder.Build();

var localizer = app.Services.GetRequiredService<IStringLocalizer>();

ValidatorOptions.Global.DisplayNameResolver = (type, member, expression) =>
{
    if (member is null) return null;
    var field = localizer[$"Fields.{member.Name}"];
    return field.ResourceNotFound ? null : field.Value;
};

await using (var scope = app.Services.CreateAsyncScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

    if (builder.Configuration.GetValue<bool>("Database:ApplyMigrations"))
        await dbContext.Database.MigrateAsync();

    await PermissionSeeder.SeedAdminPermissionsAsync(dbContext);
}

app.UseSerilogRequestLogging(options =>
{
    options.GetLevel = (httpContext, elapsed, ex) => ex is ValidationException
        ? LogEventLevel.Verbose
        : httpContext.Response.StatusCode >= 500
            ? LogEventLevel.Error
            : LogEventLevel.Information;

    options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
    {
        diagnosticContext.Set("ResponseTraceId", Activity.Current?.Id ?? httpContext.TraceIdentifier);
    };
});

app.UseRequestLocalization();
app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();

    app.MapPost("api/v1/notifications/test", async (IHubContext<NotificationHub> hub, ICurrentUser currentUser) =>
    {
        await hub.Clients.User(currentUser.Id)
            .SendAsync("ReceiveNotification", new
            {
                title = "Test 🔔",
                message = "Hello from SignalR!",
                createdOn = DateTime.UtcNow
            });

        return Results.Accepted();
    })
    .RequireAuthorization();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapHub<NotificationHub>("/hubs/notifications");

app.MapHealthChecks("health", new HealthCheckOptions
{
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});

app.Run();