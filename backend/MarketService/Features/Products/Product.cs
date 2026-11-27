using MarketService.Commons;

namespace MarketService.Features.Products;

public sealed class Product
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public ProductCategory Category { get; private set; }
    public string? ImageUrl { get; private set; }
    public bool IsArchived { get; private set; }

    // EF Core
    private Product() {}

    private Product(string name, string description, ProductCategory category, string? imageUrl)
    {
        Id = Guid.NewGuid();
        Name = name;
        Description = description;
        Category = category;
        ImageUrl = imageUrl;
    }

    public static Result<Product> Create(string name, string description, ProductCategory category, string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return Result.Failure<Product>(ProductErrors.NameRequired);
        }

        if (name.Length > 100)
        {
            return Result.Failure<Product>(ProductErrors.NameTooLong);
        }
        return Result.Success(new Product(name, description, category, imageUrl));
    }

    public void Archive()
    {
        IsArchived = true;
    }
}