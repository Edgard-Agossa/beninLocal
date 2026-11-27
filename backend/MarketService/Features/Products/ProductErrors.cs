using MarketService.Commons;

namespace MarketService.Features.Products;

public static class ProductErrors
{
    public static readonly Error NameRequired = CommonErrors.Validation("Le nom est obligatoire.");
    public static readonly Error NameTooLong = CommonErrors.Validation("Le nom ne doit pas dépasser 100 caractères");
}