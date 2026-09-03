using System.ComponentModel.DataAnnotations;

namespace AiHub.Api.Services;

/// <summary>
/// Input validation service (IDEA §63).
/// </summary>
public interface IValidationService
{
    ValidationResult Validate<T>(T model);
    bool TryValidate<T>(T model, out List<ValidationResult> errors);
}

public class ValidationService : IValidationService
{
    public ValidationResult Validate<T>(T model)
    {
        var context = new ValidationContext(model);
        var results = new List<ValidationResult>();
        
        if (!Validator.TryValidateObject(model, context, results, validateAllProperties: true))
        {
            return results.First();
        }
        
        return ValidationResult.Success;
    }

    public bool TryValidate<T>(T model, out List<ValidationResult> errors)
    {
        var context = new ValidationContext(model);
        errors = new List<ValidationResult>();
        return Validator.TryValidateObject(model, context, errors, validateAllProperties: true);
    }
}
