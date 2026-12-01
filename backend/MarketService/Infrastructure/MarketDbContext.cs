using MarketService.Features.Products;
using Microsoft.EntityFrameworkCore;

namespace MarketService.Infrastructure;

public sealed class MarketDbContext : DbContext
{
    public MarketDbContext(DbContextOptions<MarketDbContext> options) : base(options) { }

    // Sans cette ligne, EF Core ne sait pas que des produits existent. Il ne créerait aucune table.Pour que Product soit reconnu
    public DbSet<Product> Products => Set<Product>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MarketDbContext).Assembly);
    }
}