using FluentAssertions;
using MarketService.Commons;

namespace MarketService.Tests.Commons;

public sealed class ResultTests
{
    //hould_<ce qui doit arriver>_When_<la situation>
    [Fact]
    public void Should_ExposeValue_When_ResultIsSuccess()
    {
        //1. Préparer   → je crée ce dont j'ai besoin
        //2. Agir       → j'appelle ce que je veux tester
        Result<int> result = Result.Success(42);
Console.WriteLine("resultat", result.Value);
        // Vérifier 
        result.IsSuccess.Should().BeTrue();
        result.Value.Should().Be(42);
    }

    [Fact]
    public void Should_Throw_When_ReadingValueOfFailure()
    {
        Result<int> result = Result.Failure<int>(CommonErrors.NotFound("Product", 1));
        result.IsFailure.Should().BeTrue();
        Action read = () => _= result.Value;
        read.Should().Throw<InvalidOperationException>();

    }
}