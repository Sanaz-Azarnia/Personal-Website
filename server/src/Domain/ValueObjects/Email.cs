using System.Net.Mail;
using Domain.Exceptions;

namespace Domain.ValueObjects;

public sealed class Email : IEquatable<Email>
{
    public string Value {get;}

    private Email(string value)
    {
        Value = value;
    }

    public static Email Create(string value)
    {
        if(string.IsNullOrWhiteSpace(value))
          throw new DomainException("Email can not be empty.");
        
        value = value.Trim().ToLowerInvariant();

        try 
        {
            var emailAddress = new MailAddress(value);
            if(emailAddress.Address != value)
               throw new DomainException("Email format is invalid.");

        }
        catch(FormatException) 
        {
            throw new DomainException("Email format is invalid.");

        }
        return new Email(value);

    }

    public bool Equals(Email? other) => other is not null && Value == other.Value;
    public override bool Equals(object? obj) => Equals(obj as Email);
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value; 
}