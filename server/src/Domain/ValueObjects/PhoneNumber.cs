using PhoneNumbers;
using LibPhoneNumber = PhoneNumbers.PhoneNumber;
using Domain.Exceptions;

namespace Domain.ValueObjects;

public sealed class PhoneNumber : IEquatable<PhoneNumber>
{
    public string Value { get; }

    private PhoneNumber(string value)
    {
        Value = value;
    }

    public static PhoneNumber Create(string value, string defaultRegion = "ZZ")
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new DomainException("Phone Number cannot be empty.");

        var cleanValue = value.Trim();

         
        if (!cleanValue.StartsWith("+"))
        {
            cleanValue = "+" + cleanValue;
        }

        var util = PhoneNumberUtil.GetInstance();
        LibPhoneNumber parsed;

        try
        {
            parsed = util.Parse(cleanValue, defaultRegion);
        }
        catch (NumberParseException)
        {
            throw new DomainException("Phone number format is invalid. Please select the correct country code and enter a valid phone number.");
        }

        if (!util.IsValidNumber(parsed))
            throw new DomainException("Phone number is not valid for the selected country.");

        var formatted = util.Format(parsed, PhoneNumberFormat.E164);
        return new PhoneNumber(formatted);
    }

    public bool Equals(PhoneNumber? other) => other is not null && Value == other.Value;
    public override bool Equals(object? obj) => Equals(obj as PhoneNumber);
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}