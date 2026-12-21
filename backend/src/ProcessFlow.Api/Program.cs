using Microsoft.EntityFrameworkCore;
using ProcessFlow.Api.Endpoints;
using ProcessFlow.Application;
using ProcessFlow.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ProcessDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("ProcessDb") ?? "Data Source=processflow.db"));
builder.Services.AddScoped<IProcessRepository, EfProcessRepository>();
builder.Services.AddScoped<IProcessUserRepository, EfProcessUserRepository>();
builder.Services.AddScoped<ProcessCommands>();
builder.Services.AddScoped<UserManagement>();
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:5173"];
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddOpenApi();

var app = builder.Build();
app.UseCors();
if (app.Environment.IsDevelopment()) app.MapOpenApi();
app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "process-flow-api" }));
app.MapProcessEndpoints();

using (var scope = app.Services.CreateScope())
    await scope.ServiceProvider.GetRequiredService<ProcessDbContext>().Database.EnsureCreatedAsync();

app.Run();
