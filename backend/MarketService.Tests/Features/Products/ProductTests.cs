using FluentAssertions;
using MarketService.Commons;
using MarketService.Features.Products;

namespace MarketService.Tests.Features.Products;

public sealed class ProductTests
{
    [Fact]
    public void Should_CreateProduct_When_NameIsValid()
    {
        Result<Product> result = Product.Create("Gari blanc", "Gari d'adja", ProductCategory.Gari, null);

        result.IsSuccess.Should().BeTrue();
        result.Value.Name.Should().Be("Gari blanc");
        result.Value.IsArchived.Should().BeFalse();
    }

    [Fact]
    public void Should_Fail_When_NameIsEmpty()
    {
        Result<Product> result = Product.Create("","Gari d'adja", ProductCategory.Gari, null);

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(ProductErrors.NameRequired);
    }

    [Fact]
    public void Should_Fail_When_NameIsTooLong()
    {
        Result<Product> result = Product.Create(new string('a', 101), "Gari d'adja", ProductCategory.Gari, null);

        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(ProductErrors.NameTooLong);
    }

    [Fact]
    public void Should_Archive_When_ArchiveIsCalled()
    {
        Product product = Product.Create("Gari blanc", "Gari d'adja", ProductCategory.Gari, null).Value;
Console.WriteLine(product);
        product.Archive();


        product.IsArchived.Should().BeTrue();
    }
}