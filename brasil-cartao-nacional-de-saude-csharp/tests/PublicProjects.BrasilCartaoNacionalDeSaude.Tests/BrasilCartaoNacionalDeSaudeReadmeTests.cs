// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class BrasilCartaoNacionalDeSaudeReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "700 0000 0000 0005";
        if (BrasilCartaoNacionalDeSaude.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(BrasilCartaoNacionalDeSaude.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(BrasilCartaoNacionalDeSaudeError error) => error switch
        {
                BrasilCartaoNacionalDeSaudeError.Characters => "This number contains characters that are not allowed.",
                BrasilCartaoNacionalDeSaudeError.Length => "This number has the wrong number of characters.",
                BrasilCartaoNacionalDeSaudeError.Checksum => "This number looks mistyped: its check digit does not match.",
                BrasilCartaoNacionalDeSaudeError.Date => "The date of birth in this number is not a real date.",
                BrasilCartaoNacionalDeSaudeError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = BrasilCartaoNacionalDeSaude.Validate("\u00a700 0000 0000 0005");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(BrasilCartaoNacionalDeSaude id) => $"stored {id.Value.Length} characters";

        var id = BrasilCartaoNacionalDeSaude.Parse("700 0000 0000 0005");
        Assert.Equal("700000000000005", id.Value);
        Assert.Equal("stored 15 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("700000000000005", BrasilCartaoNacionalDeSaude.Compact("700 0000 0000 0005"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["700 0000 0000 0005", "\u00a700 0000 0000 0005", ""];
        var accepted = inputs.Where(BrasilCartaoNacionalDeSaude.IsValid).ToArray();
        Assert.Equal(new[] { "700 0000 0000 0005" }, accepted);

        var problems = inputs.Select(BrasilCartaoNacionalDeSaude.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<BrasilCartaoNacionalDeSaudeException>(() => BrasilCartaoNacionalDeSaude.Parse("\u00a700 0000 0000 0005"));
        Assert.Equal(BrasilCartaoNacionalDeSaudeError.Characters, thrown.Error);
        Assert.False(BrasilCartaoNacionalDeSaude.TryParse("\u00a700 0000 0000 0005", out _));
    }
}
