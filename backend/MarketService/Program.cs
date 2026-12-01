using MarketService.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.AddServiceDefaults();

builder.AddNpgsqlDbContext<MarketDbContext>("marketdb");

var app = builder.Build();

app.MapGet("/", () => "Hello World!");
app.MapDefaultEndpoints();

app.Run();
