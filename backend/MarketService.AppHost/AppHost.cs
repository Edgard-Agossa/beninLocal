var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithImageTag("16-alpine");
var marketDb = postgres.AddDatabase("marketdb");

builder.AddProject<Projects.MarketService>("marketservice")
    .WithReference(marketDb)
    .WaitFor(marketDb);

builder.Build().Run();