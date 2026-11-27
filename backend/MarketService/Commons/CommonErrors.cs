namespace MarketService.Commons;

public static class CommonErrors 
{
    public const string NotFoundName = "NotFound";
    public const string ConflictName = "Conflict";
    public const string ValidationName = "Validation";

    public static Error NotFound(string entity, object id) => new(NotFoundName, $"{entity} '{id}' was not found.");
    public static Error Conflict(string message) => new(ConflictName, message);
    public static Error Validation(string message) => new (ValidationName, message);
} 