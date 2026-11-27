var builder = DistributedApplication.CreateBuilder(args);
builder.AddProject<Projects.MarketService>("marketservice");

builder.Build().Run();
